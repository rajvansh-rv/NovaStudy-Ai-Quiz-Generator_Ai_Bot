# NovaStudy – AI Quiz Generator & Study Planner

NovaStudy is an AI-powered study companion that helps students synthesize learning material, practice testing, and organize their study plans dynamically.

## Features

- **Notes Generation:** Automatically summarizes long documents and study materials into key bullet points.
- **Quiz Generation:** Creates customized practice quizzes based on your study content.
- **Study Planning:** Dynamically organizes a 3-to-5 day calendar matching your revision goals.
- **PDF Upload:** Directly upload textbook pages or notes in PDF format.
- **Quiz Accuracy Analysis:** Grades your answers instantly and tracks your performance.
- **Performance Dashboard:** Visualizes past quiz scores and metrics to monitor improvement over time.
- **Weak Topic Detection:** Pinpoints topics you struggled with in quizzes and provides actionable advice.

---

## Tech Stack

### Frontend
- **HTML5 & CSS3** (Vanilla Glassmorphism UI)
- **JavaScript** (ES6+ Vanilla Client)

### Backend
- **FastAPI** (Python web framework)
- **Google Gemini API** (`gemini-1.5-flash` model via `google-generativeai`)

---

## Setup & Run Instructions

### 1. Environment Setup

Create a `.env` file inside the `backend/` directory:

```env
GEMINI_API_KEY=your_api_key_here
```

### 2. Running the Frontend

You can open the user interface directly:
- Open `frontend/index.html` in any modern web browser.

Alternatively, the FastAPI backend will serve the frontend automatically at `http://localhost:8000` when running.

### 3. Running the Backend

First, ensure you have Python 3.10+ installed. Then run:

```bash
# Navigate to the backend directory
cd backend

# Install dependencies
pip install -r requirements.txt

# Start the local development server
uvicorn main:app --reload
```

The server will be available at `http://localhost:8000`.

---

## Screenshots

*(Screenshots coming soon)*

![NovaStudy Home Page Placeholder](https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1200&auto=format&fit=crop)
