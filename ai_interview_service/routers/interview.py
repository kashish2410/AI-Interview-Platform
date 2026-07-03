from fastapi import APIRouter, HTTPException, status

from models.interview import InterviewStatusEnum
from request_model.AnswerRequest import AnswerRequest
from response_model.AnswerResponse import AnswerResponse
from services.interview_service import create_session, get_session, save_answer

router = APIRouter(
    prefix="/interview",
    tags = ["Interview"]
)

@router.get("/start")
async def start_interview():
    questions = [
        "What is your name?",
        "What is your age?",
        "What is your favorite programming language?",
        "What is your experience with AI?", 
        "What is JavaScript?",
        "What is Inheritance?"
    ]

    session = create_session()
    session.questions = questions

    return {
        "introText": "Welcome to the AI Interview Platform! Lets get started with your interview.",
        "session_id": session.session_id,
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
async def get_report(session_id: str):
    
    try:
        session = get_session(session_id)
    except ValueError:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Invalid session ID.")

    if session.status != InterviewStatusEnum.COMPLETED:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Interview session not completed yet.")

    return {
        "result" : "Your interview report"
    }