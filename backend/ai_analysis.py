
import os

from dotenv import load_dotenv
from groq import Groq

load_dotenv()


def generate_ai_explanation(
    website_name,
    website_url,
    status,
    response_time,
    status_code=None
):
    """
    Generate a structured AI explanation of a website's
    current monitoring condition using Groq.
    """

    api_key = os.getenv("GROQ_API_KEY")

    if not api_key:
        raise ValueError(
            "GROQ_API_KEY is missing from the .env file"
        )

    model = os.getenv(
        "GROQ_MODEL",
        "openai/gpt-oss-120b"
    )

    client = Groq(api_key=api_key)

    prompt = f"""
You are analyzing a website monitoring result.

WEBSITE DETAILS:
Website Name: {website_name}
Website URL: {website_url}
Current Status: {status}
Response Time: {response_time} ms
HTTP Status Code: {status_code}

Generate a concise and professional website health report.

Use EXACTLY the following four sections:

WHAT HAPPENED?
Explain the current website condition in 2-3 simple sentences.
Mention the response time and HTTP status code when available.

POSSIBLE CAUSES:
Provide 2-3 realistic possible causes.
Only mention causes relevant to the monitoring result.
Do not present possible causes as confirmed facts.
Do not invent SSL errors, DNS failures, or server errors.

RECOMMENDED ACTIONS:
Provide 2-3 practical actions the website administrator
can take to investigate or resolve the issue.

OVERALL ASSESSMENT:
Give one short sentence summarizing the website's condition
and its urgency.

IMPORTANT RULES:
- Use simple, professional language.
- Keep the entire response below 150 words.
- Do not use Markdown formatting.
- Do not use asterisks, hashtags, tables, or code blocks.
- Use short paragraphs and numbered lists where appropriate.
- If status is UP, explain that the website is responding normally.
- If status is SLOW, explain the performance concern.
- If status is DOWN, explain that the monitoring request failed
  or returned an unsuccessful HTTP response.
- Clearly distinguish measured facts from possible causes.
- Never claim a cause is confirmed without supporting evidence.
"""

    completion = client.chat.completions.create(
        model=model,
        messages=[
            {
                "role": "system",
                "content": (
                    "You are SitePulse AI, an intelligent website "
                    "reliability analyst. Your job is to explain "
                    "website monitoring results accurately and "
                    "provide practical troubleshooting guidance. "
                    "Never invent technical problems."
                )
            },
            {
                "role": "user",
                "content": prompt
            }
        ],
        max_completion_tokens=500,
        temperature=0.3
    )

    explanation = completion.choices[0].message.content

    return explanation.strip()
