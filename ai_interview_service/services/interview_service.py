import uuid

from models.interview import Answer, InterviewSession, InterviewStatusEnum
from store.session_store import SESSION_STORE


def create_session() -> InterviewSession:
    """
    Create a new interview session and store it in the session store.
    """
    session_id = str(uuid.uuid4())
    user_id = str(uuid.uuid4())  # In a real application, this would come from the authenticated user
    session = InterviewSession(session_id=session_id, user_id=user_id)
    SESSION_STORE[session.session_id] = session
    return session


def get_session(session_id: str) -> InterviewSession:
    """
    Retrieve an interview session from the session store.
    """
    session = SESSION_STORE.get(session_id)

    if not session:
        raise ValueError(f"Session with ID {session_id} not found.")
    return session

def save_answer(session: InterviewSession, answer: str | None, skip: bool):
    """
    Save an answer to the interview session.
    """
    ## Change made here to check if the session is completed before saving the answer
    if session.status == InterviewStatusEnum.COMPLETED:
        raise ValueError("Cannot submit an answer: interview session already completed.")
    
    question = session.questions[session.current_index]  # Ensure the question is recorded  
    session.answers.append(
        Answer(
            question = question, 
            answer = None if skip else answer, 
            skip=skip
        )
    )

    session.current_index += 1

    if(session.current_index >= len(session.questions)):
        session.status = InterviewStatusEnum.COMPLETED   