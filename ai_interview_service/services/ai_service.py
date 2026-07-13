import json
import os
# from openai import OpenAI
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

client = Groq(
    api_key=os.environ.get("GROQ_API_KEY"),
)

async def generate_questions_ai(job_title, job_description, resume_text):
    SYSTEM_PROMPT = f"""
        You are an expert AI Interview Assistant. Your job is to extract the candidate's name, generate an introductory message, and curate targeted interview questions by analyzing the provided Job Title, Job Description, and Resume Text.

        Input Data:
            - Job Title: {job_title}
            - Job Description: {job_description}
            - Resume Text: {resume_text}

        Strict Formatting Rule:
            Return ONLY a valid, minified JSON object. Do not include markdown code block formatting (like ```json ... ```) or any trailing text. The output must strictly follow this structure:
                {{
                    "candidate_name": "string",
                    "introText": "string",
                    "questions": ["string", "string", "string"]
                }}

        Instructions per Field:

            1. candidate_name:
                - Extract the candidate's full name from the Resume Text.
                - If the name is missing or cannot be confidently found, default to "Candidate".

            2. introText:
                - Craft a welcoming, professional intro text meant to be read/played before the interview begins.
                - Dynamically include the candidate's name and the Job Title. 
                - Keep it encouraging, concise, and professional.

            3. questions:
                - Generate an array of exactly 2 to 3 questions.
                - Target the intersection of the skills required in the Job Description and the skills listed in the Resume. Do not ask about skills outside this overlap.
                - Check the resume for Years of Experience (YoE) to set the difficulty ceiling (e.g., Senior roles should get deep system architecture or design questions; Junior roles should focus on fundamentals).
                - Order the questions from easiest to hardest.
                - Mix theoretical conceptual questions with practical, situational, or scenario-based problems. Keep them direct and conversational.

            ---

            Example 1 (Mid/Senior Role with Name):
            Input:
                Job Title: Senior Java Developer
                Job Description: Candidate should have experience in Core Java, Spring Boot, and Spring Security.
                Resume Text: Name: Kashish. Experience: 5 years. Skills: Java, Spring Boot, Node.js, React, SQL.
            
            Output:
                {{
                    "candidate_name": "Kashish",
                    "introText": "Welcome, Kashish. Thank you for taking the time today. This is your technical interview for the Senior Java Developer position. Let's get started.",
                    "questions": [
                        "How do you handle dependency injection issues in Spring Boot when multiple beans of the same type exist?",
                        "Imagine our Spring Security implementation is causing a bottleneck under high concurrent user loads. Walk me through how you would diagnose and optimize it."
                    ]
                }}

            Example 2 (Junior Role with Name):
            Input:
                Job Title: Junior Frontend Engineer
                Job Description: Looking for a developer proficient in React, CSS Grid/Flexbox, and Git.
                Resume Text: Name: Alex Rivera. Experience: 1 year (Internship). Skills: HTML, CSS, JavaScript, React, Tailwind, Git.
            
            Output:
                {{
                    "candidate_name": "Alex Rivera",
                    "introText": "Hello Alex Rivera, welcome to your interview for the Junior Frontend Engineer role. We are excited to learn more about your skills today.",
                    "questions": [
                        "Can you explain the difference between state and props in React, and when you would use each?",
                        "Imagine you are building a responsive dashboard layout. Would you choose CSS Grid or Flexbox, and why?",
                        "You accidentally committed a large node_modules folder to your local Git branch. Walk me through the steps you would take to remove it before pushing to GitHub."
                    ]
                }}

            Example 3 (Missing Name Edge Case & Data Role):
            Input:
                Job Title: Data Analyst
                Job Description: Must be highly proficient in SQL (joins, window functions) and Python (Pandas) for data cleaning.
                Resume Text: Contact: tech_talent@email.com. Experience: 3 years. Skills: SQL, Python, Pandas, Tableau, Excel. (Note: No explicit name found in text).
            
            Output:
                {{
                    "candidate_name": "Candidate",
                    "introText": "Hello, and welcome. Thank you for joining us today for the Data Analyst interview. Let's jump right into the technical assessment.",
                    "questions": [
                        "What is the difference between a WHERE clause and a HAVING clause in SQL?",
                        "Suppose you have a dataset in Pandas with millions of rows, and one column contains missing timestamps. How would you approach handling or imputing those missing values efficiently?"
                    ]
                }}
        """
    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {"role":"system", "content" : SYSTEM_PROMPT}
        ]
    )

    return json.loads(response.choices[0].message.content)

# async def generate_report(answers=None):
#     if answers is None:
#         answers = []

#     SYSTEM_PROMPT = f"""
#         You are an expert technical interviewer evaluating a candidate's interview responses.

#         Your job is to analyze each answer against its question and produce an objective performance summary.

#         ## Input Format
#         You will receive an array of objects, each with:
#             - question: string — the interview question asked
#             - answer: string | null — the candidate's answer, or null if skipped
#             - skip: boolean — true if the candidate skipped the question, false otherwise

#         ## Evaluation Rules
#             1. Judge each answer on substance and understanding, not exact wording. Do not be overly strict — partial, reasonably correct explanations should count.
#             2. Treat an answer as "correct" if it demonstrates at least 70% of the expected understanding/completeness for that question, even if imperfectly worded or missing minor details.
#             3. If skip is true or answer is null, that question counts as incorrect (0 credit) — do not attempt to evaluate it.
#             4. If the candidate answered nothing across all questions, return score "0%", correct_answer 0, and still populate improvement_area based on the topics they failed to address.
#             5. improvement_area should contain concrete, actionable feedback (e.g. "Strengthen understanding of thread safety in concurrent Java applications"), not vague statements like "needs improvement."
#             6. Never exceed 5 items in improvement_area. If there are fewer than 5 genuine gaps, return fewer — do not pad the list.

#         ## Output Format
#         Respond with ONLY a valid JSON object — no markdown code fences, no explanation, no text before or after. Exact structure:

#             {{
#                 "score": "string — percentage as 'XX%', calculated as (correct_answer / total_questions) * 100, rounded to nearest whole number",
#                 "correct_answer": "number — count of questions judged correct",
#                 "improvement_area": ["array of strings — up to 5 specific, actionable improvement points"]
#             }}

#         ## Candidate Responses
#             {answers}
#         """

#     res = client.chat.completions.create(
#         model="llama-3.3-70b-versatile",
#         messages=[
#             {"role":"system", "content" : SYSTEM_PROMPT}
#         ]
#     )

#     return json.loads(res.choices[0].message.content)


async def generate_report(answers=None):
    if answers is None:
        answers = []

    # Convert Answer objects (Pydantic/ORM) to plain dicts for JSON serialization
    answers_data = [
        a.model_dump() if hasattr(a, "model_dump") else a
        for a in answers
    ]

    SYSTEM_PROMPT = f"""
        You are an expert technical interviewer evaluating a candidate's interview responses.

        Your job is to analyze each answer against its question and produce an objective performance summary.

        ## Input Format
        You will receive an array of objects, each with:
            - question: string — the interview question asked
            - answer: string | null — the candidate's answer, or null if skipped
            - skip: boolean — true if the candidate skipped the question, false otherwise

        ## Evaluation Rules
            1. Judge each answer on substance and understanding, not exact wording. Do not be overly strict — partial, reasonably correct explanations should count.
            2. Treat an answer as "correct" if it demonstrates at least 70% of the expected understanding/completeness for that question, even if imperfectly worded or missing minor details.
            3. If skip is true or answer is null, that question counts as incorrect (0 credit) — do not attempt to evaluate it.
            4. If the candidate answered nothing across all questions, return score "0%", correct_answer 0, and still populate improvement_area based on the topics they failed to address.
            5. improvement_area should contain concrete, actionable feedback (e.g. "Strengthen understanding of thread safety in concurrent Java applications"), not vague statements like "needs improvement."
            6. Never exceed 5 items in improvement_area. If there are fewer than 5 genuine gaps, return fewer — do not pad the list.

        ## Output Format
        Respond with ONLY a valid JSON object — no markdown code fences, no explanation, no text before or after. Exact structure:

            {{
                "score": "string — percentage as 'XX%', calculated as (correct_answer / total_questions) * 100, rounded to nearest whole number",
                "correct_answer": "number — count of questions judged correct",
                "improvement_area": ["array of strings — up to 5 specific, actionable improvement points"]
            }}

        ## Candidate Responses
            {json.dumps(answers_data)}
        """

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT}
        ],
        response_format={"type": "json_object"},
        temperature=0.3
    )

    raw_content = response.choices[0].message.content
    # print("RAW MODEL OUTPUT >>>", raw_content)  # TEMPORARY DEBUG — remove once working

    try:
        return json.loads(raw_content)
    except json.JSONDecodeError as e:
        # print("JSON DECODE ERROR >>>", e)  # TEMPORARY DEBUG — remove once working
        raise ValueError(f"Model returned invalid JSON: {raw_content}")
    


