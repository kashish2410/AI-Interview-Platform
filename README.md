# AI Interview Platform

A full-stack AI-powered mock interview platform that generates tailored interview questions from a candidate's resume and job description, conducts a live voice-based interview, and produces a scored feedback report.

**Live Demo:** https://ai-interview-platform-1-5olp.onrender.com/

> Note: the backend is hosted on Render's free tier, which spins down after periods of inactivity. The first request after idle time may take 30–60 seconds to respond while the server wakes up.

---

## Features

- **Resume-aware question generation** — upload a resume (PDF) along with a job title and job description; the backend extracts the resume text and uses an LLM (LLaMA 3.3 via Groq) to generate tailored interview questions.
- **Resume content validation** — before generating questions, the uploaded PDF's extracted text is checked by the LLM to confirm it's actually a resume, rejecting invalid uploads early.
- **Voice-based interview flow** — questions are read aloud via text-to-speech; candidate answers are captured via the Web Speech API (speech-to-text), with automatic submission after a period of silence.
- **Live captions** — both the AI's question and the candidate's in-progress answer are shown as live text captions during the interview, not just after the fact.
- **Webcam preview** — optional camera toggle using the MediaDevices API for a more natural interview experience.
- **Skip / end controls** — candidates can skip a question or end the interview early at any point.
- **Scored feedback report** — once the interview ends, an AI-generated report summarizes overall score and specific areas for improvement.
- **Rate limiting** — per-IP request limits on the LLM-calling endpoints to protect against abuse in production.

---

## Tech Stack

**Frontend**
- React (Create React App)
- Web Speech API (speech-to-text)
- MediaDevices API (webcam preview)
- Plain CSS (custom dark theme)

**Backend**
- FastAPI (Python)
- Groq API — GPT-OSS 120B for question generation, resume validation, and report generation
- PyPDF2 — resume text extraction
- slowapi — per-IP rate limiting

**Deployment**
- Frontend: Render (Static Site)
- Backend: Render (Web Service)

---

## Project Structure

```
ai_project_interview/
├── ai_interview_frontend/
│   └── src/
│       ├── components/
│       │   ├── StartInterview.jsx   # Resume/job upload form
│       │   ├── interview.jsx        # Live interview screen (AI + candidate panels)
│       │   └── Report.jsx           # Final scored report
│       ├── pages/
│       │   └── InterviewPage.jsx    # Top-level state machine for the interview flow
│       ├── hooks/
│       │   └── useSpeechToText.js   # Web Speech API wrapper
│       ├── services/
│       │   └── interview.js         # API calls to the backend
│       ├── util/
│       │   ├── audio.js             # Text-to-speech playback
│       │   └── constant.js          # Interview status constants
│       └── assets/
│           ├── css/                 # Per-component styling
│           └── gifs/                # Speaking-state animations
│
└── ai_interview_service/
    ├── main.py                      # FastAPI app entrypoint, CORS, rate limiter setup
    ├── rate_limiter.py              # Shared slowapi limiter instance
    ├── routers/
    │   └── interview.py             # API routes
    ├── services/
    │   ├── ai_service.py            # Groq/LLM calls (questions, validation, report)
    │   └── interview_service.py     # Session and answer handling
    ├── store/
    │   └── session_store.py         # In-memory session store
    ├── util/
    │   └── file_util.py             # Resume file validation + text extraction
    ├── models/                      # Data models
    ├── request_model/                # Request schemas
    └── response_model/               # Response schemas
```

---

## How It Works

1. **Start** — candidate submits a job title, job description, and resume (PDF, max 5MB).
2. **Validation** — backend checks the file type/size, extracts text from the PDF, then uses the LLM to confirm the text is actually a resume before proceeding.
3. **Question generation** — the LLM generates an intro message and a set of tailored questions based on the resume, job title, and job description.
4. **Interview loop** — each question is read aloud (text-to-speech); the candidate's spoken answer is transcribed live (speech-to-text) and auto-submitted after a pause. The candidate can also skip a question or end the interview at any time.
5. **Report** — once the interview ends, the backend generates a scored report (overall score, correct-answer count, and detailed feedback) using the LLM.

Interview state moves through: `IDLE → INTRO → ASKING → LISTENING → COMPLETED`

---

## Running Locally

### Backend

```bash
cd ai_interview_service
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

Create a `.env` file in `ai_interview_service/`:
```
GROQ_API_KEY=your_groq_api_key_here
```

Run the server:
```bash
uvicorn main:app --reload
```
Backend runs at `http://127.0.0.1:8000`. Interactive API docs available at `http://127.0.0.1:8000/docs`.

### Frontend

```bash
cd ai_interview_frontend
npm install
npm start
```
Frontend runs at `http://localhost:3000`.

By default the frontend points to `http://127.0.0.1:8000`. To point it at a different backend (e.g. a deployed one), set:
```
REACT_APP_API_URL=https://your-backend-url.com
```
in a `.env` file inside `ai_interview_frontend/`.

> **Browser support:** speech-to-text relies on `webkitSpeechRecognition`, which works reliably in Chrome/Edge. Firefox does not fully support it.

---

## Deployment Notes

- Session data is currently stored **in memory** on the backend — this means the backend must run as a single instance/process (no horizontal scaling), and all active sessions are lost on restart or redeploy.
- `getUserMedia` (webcam preview) requires HTTPS in production — this is satisfied automatically on Render.
- CORS on the backend is locked to the deployed frontend's origin.

---

