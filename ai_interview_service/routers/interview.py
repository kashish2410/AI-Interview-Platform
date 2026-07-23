from fastapi import APIRouter, File, Form, HTTPException, UploadFile, status, Request

from services.ai_service import generate_questions_ai, generate_report, validate_resume_content
from util.file_util import extract_text, validate_file
from models.interview import InterviewStatusEnum
from request_model.AnswerRequest import AnswerRequest
from response_model.AnswerResponse import AnswerResponse
from services.interview_service import create_session, get_session, save_answer
from rate_limiter import limiter

router = APIRouter(
    prefix="/interview",
    tags = ["Interview"]
)

@router.post("/generate-question")
@limiter.limit("5/minute")      
async def generate_questions(
    request: Request, 
    job_title : str = Form(...),
    job_description : str = Form(...),
    resume : UploadFile = File(...)
):
    #Validate resume file
    await validate_file(resume)

    #extract text from resume
    resume_text = await extract_text(resume)

    validation = await validate_resume_content(resume_text)
    
    if not validation.get("is_resume"):
        raise HTTPException(status_code=400, detail=validation.get("reason", "..."))

    #generate intro and question from title , description and resume content
    resp = await generate_questions_ai(job_title=job_title, job_description=job_description, resume_text = resume_text)

    session = create_session()
    session.questions = resp.get("questions")
    session.introText = resp.get("introText")

    return {"session_id" : session.session_id}


@router.get("/start/{session_id}")
async def start_interview(session_id : str):
     #check valid session id
    try :
        session = get_session(session_id)

    except ValueError:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Invalid session ID.")

    if session.status == InterviewStatusEnum.COMPLETED:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Session ID Completed.")

    return {
        "introText": session.introText,
        "firstQuestion": session.questions[0]
    }

@router.post("/submit",response_model=AnswerResponse)
async def submit_answer(answerReq: AnswerRequest ):
    #check valid session id
    try :
        session = get_session(answerReq.session_id)

    except ValueError:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Invalid session ID.")

    if session.status == InterviewStatusEnum.COMPLETED:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Session ID Completed.")

    #save answer to session
    save_answer(session, answerReq.answer, answerReq.skip)

    #return

    if session.status == InterviewStatusEnum.COMPLETED:
        return{
            "interviewEnded": True,
        }

    return {
        "interviewEnded": False,
        "nextQuestion": session.questions[session.current_index]
    }

@router.put("/end/{session_id}") ## add response model
async def end_interview(session_id: str):

    try:
        session = get_session(session_id)
    except ValueError:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Invalid session ID.")

    if session.status == InterviewStatusEnum.COMPLETED:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Session ID Completed.")

    session.status = InterviewStatusEnum.COMPLETED

    return{
            "interviewEnded": True,
        }

@router.get("/report/{session_id}")
@limiter.limit("10/minute")
async def get_report(request: Request, session_id: str):
    
    try:
        session = get_session(session_id)
    except ValueError:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Invalid session ID.")

    if session.status != InterviewStatusEnum.COMPLETED:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Interview session not completed yet.")

    try:
        resp = await generate_report(session.answers)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail="Failed to generate report. Please try again.")
    
    return {"result": resp}