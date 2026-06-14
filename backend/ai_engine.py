import os
import json
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

# Read the Gemini API key
api_key = os.getenv("GEMINI_API_KEY")
if api_key:
    genai.configure(api_key=api_key)

def generate_study_material(text: str) -> dict:
    if not api_key:
        return {
            "notes": "<p><strong>Error:</strong> API Key not configured. Please add GEMINI_API_KEY to your <code>.env</code> file.</p>",
            "quiz": [],
            "plan": "<p><strong>Error:</strong> API Key not configured. Please add GEMINI_API_KEY to your <code>.env</code> file.</p>"
        }

    try:
        model = genai.GenerativeModel('gemini-1.5-flash')
        
        prompt = f"""You are an AI study assistant.
From the following content generate:
1. Short notes (bullet points)
2. 5 quiz questions with answers
3. A 3-5 day study plan

Content:
{text}

Return JSON format EXACTLY like this (with double quotes):
{{
  "notes": "<HTML string formatting notes using <ul>, <li>, <strong>, etc for readability>",
  "quiz": [
    {{
      "question": "Question text here?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "answer": "Option B",
      "topic": "Topic Name (e.g., Recursion)"
    }}
  ],
  "plan": "<HTML string formatting a 3-5 day study plan with daily tasks>"
}}
Make sure to escape quotes inside the HTML strings correctly to maintain valid JSON!"""
        
        response = model.generate_content(
            prompt,
            generation_config=genai.types.GenerationConfig(
                response_mime_type="application/json"
            )
        )
        
        response_text = response.text
        
        # Parse output as JSON
        try:
            result = json.loads(response_text)
            # Basic validation
            if "notes" not in result or "quiz" not in result or "plan" not in result:
                raise ValueError("Missing keys in JSON")
            return result
        except json.JSONDecodeError:
            return {
                "notes": "<p>Error parsing AI response.</p>",
                "quiz": [],
                "plan": "<p>Error parsing AI response.</p>"
            }
            
    except Exception as e:
        print(f"AI Generation Error: {e}")
        return {
            "notes": f"<p>Failed to generate notes. Error: {e}</p>",
            "quiz": [],
            "plan": f"<p>Failed to generate study plan. Error: {e}</p>"
        }

def analyze_weak_topics(topics: list[str]) -> dict:
    if not api_key:
        return {
            "weakness": "<p><strong>Error:</strong> API Key not configured.</p>",
            "suggestion": "<p>Please add GEMINI_API_KEY to your <code>.env</code> file.</p>"
        }

    try:
        model = genai.GenerativeModel('gemini-1.5-flash')
        
        prompt = f"""User is weak in these topics: {topics}.
Explain why these are important and how to improve.

Return JSON format EXACTLY like this:
{{
  "weakness": "<HTML string formatting a summary of weakness>",
  "suggestion": "<HTML string formatting suggestions to improve>"
}}"""
        
        response = model.generate_content(
            prompt,
            generation_config=genai.types.GenerationConfig(
                response_mime_type="application/json"
            )
        )
        
        result = json.loads(response.text)
        return result
            
    except Exception as e:
        print(f"AI Weak Topics Analysis Error: {e}")
        return {
            "weakness": f"<p>Failed to analyze weakness. Error: {e}</p>",
            "suggestion": "<p>Could not generate suggestions.</p>"
        }
