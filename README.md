# Assignment Integrity Analyzer

A full-stack assignment review tool that compares submissions and surfaces similar submissions for a teacher to review. The analysis combines **sentence embeddings, TF-IDF, and n-gram similarity** to produce a pairwise similarity matrix and flag pairs worth inspecting.

**Stack:** React · TypeScript · Vite · FastAPI · MongoDB · SentenceTransformers · Tesseract

[Hosted UI](https://analyzer-101.vercel.app/) · [Quick start](#quick-start) · [API reference](#api-reference) · [Deployment](#deployment)

> The hosted UI is available. Use the local setup to exercise the full workflow, including submission and analysis.

## What you can do

| Role | Workflow |
| --- | --- |
| Student | Submit a TXT, DOCX, or PDF assignment and view results in the student portal. |
| Teacher | Compare submissions for an assignment, inspect the similarity matrix and flagged pairs, and send optional notifications. |
| Admin | Review teacher access requests and manage users and assignment data. |

Similarity is a signal for review. Shared prompts, common terminology, and legitimate collaboration can produce high scores, so a flagged pair calls for human judgment.

## Architecture

```mermaid
flowchart LR
    UI["React portals"] --> API["FastAPI"]
    API --> Extract["Text extraction"]
    Extract --> Analysis["Pairwise scoring"]
    API --> DB["MongoDB"]
    Analysis --> DB
    API --> Mail["SendGrid"]
```

1. **Extract text.** Read TXT and DOCX directly. For PDFs, try embedded text first and fall back to Tesseract OCR for scanned pages.
2. **Compare submissions.** Encode extracted text with `all-MiniLM-L6-v2` and combine semantic and lexical scores.
3. **Review results.** Store the similarity matrix and flagged pairs in MongoDB. Teachers can review the results before sending notifications.

## Quick start

**Requirements:** Python 3.11, Node.js 20, npm, and a running MongoDB instance. Tesseract is needed for scanned PDFs. The embedding model downloads on the first backend startup if it is absent from the local cache.

### 1. Clone and configure the backend

```bash
git clone --branch upgrade-v2 https://github.com/bobbydevarapu/Analyzer-101.git
cd Analyzer-101
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

On Windows PowerShell, activate the virtual environment with `.\.venv\Scripts\Activate.ps1`.

Create `.env` in the repository root. Use `mongodb://localhost:27017` for local MongoDB, or supply your MongoDB Atlas connection URI. Replace the example admin values before starting the app.

```dotenv
MONGODB_URL=mongodb://localhost:27017
ADMIN_USER=admin
ADMIN_PASS=replace-with-a-local-password
ADMIN_TOKEN=replace-with-a-long-random-token
```

Run the backend from the repository root:

```bash
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

Open the [local Swagger UI](http://127.0.0.1:8000/docs) once startup finishes.

### 2. Start the frontend

In a second terminal, from the repository root:

```bash
cd frontend
npm install
```

Create `frontend/.env.local`:

```dotenv
VITE_BACKEND_URL=http://127.0.0.1:8000
```

```bash
npm run dev -- --port 5173 --strictPort
```

Open [http://localhost:5173](http://localhost:5173). For a local walkthrough, use two small TXT files with different student roll numbers under the same assignment ID. Run analysis from the teacher portal, then open the resulting matrix. Use sample data for development.

### Optional configuration

| Setting | Where | Purpose |
| --- | --- | --- |
| `CORS_ORIGINS` | Backend | Comma-separated frontend origins for deployments with a separate frontend and backend. The local quick-start origin is already allowed. |
| `SENDGRID_API_KEY`, `FROM_EMAIL` | Backend | Required for outbound notifications. Use a sender verified in SendGrid. |
| Tesseract executable | Backend host | Needed for OCR. Check the executable path in [file_utils.py](backend/utils/file_utils.py) if scanned PDFs fail on your machine. |

## API reference

Explore request and response schemas with [Swagger UI](http://127.0.0.1:8000/docs) or [ReDoc](http://127.0.0.1:8000/redoc) after starting the backend.

| Method | Route | Purpose |
| --- | --- | --- |
| POST | `/submit` | Upload an assignment submission. |
| POST | `/teacher/analyze` | Compare submissions in an assignment. |
| GET | `/teacher/reports` | List teacher reports. |
| GET | `/teacher/report/{assignment_id}` | Retrieve an assignment report. |
| POST | `/teacher/send/{assignment_id}` | Send notifications for flagged results when email is configured. |

## Deployment

- **Frontend:** Build the `frontend` directory as a Vite app using `npm run build` and publish `dist`. Set `VITE_BACKEND_URL` to the deployed FastAPI origin **before building**. Configure your host to serve `index.html` for client-side routes.
- **Backend:** The root [Dockerfile](Dockerfile) installs Tesseract, builds the frontend, and runs FastAPI on `PORT` (default `8000`). The repository includes a [Render blueprint](render.yaml) for a Docker web service. Supply the MongoDB URI and admin credentials through the host's secret settings. If the frontend is hosted separately, add its exact origin to `CORS_ORIGINS`.
- **Combined container:** If you serve the Docker-built frontend from FastAPI, provide `VITE_BACKEND_URL` for its public API origin during the frontend build stage. Setting a Vite variable only at container runtime leaves the bundled value unchanged.

Keep backend credentials in environment variables or host secrets. Treat `VITE_` values as public because they are included in the frontend bundle.

## Repository map

| Path | Contents |
| --- | --- |
| [`backend/main.py`](backend/main.py) | FastAPI entry point, submission handling, and admin routes |
| [`backend/routers/`](backend/routers/) | Teacher, student, and analysis routes |
| [`backend/core/`](backend/core/) | Similarity scoring and classification |
| [`backend/utils/`](backend/utils/) | File extraction and email helpers |
| [`frontend/`](frontend/) | React portals, API client, and frontend tests |
| [`scripts/`](scripts/) | Development utilities for inspecting results and testing email |

From `frontend/`, run `npm test` for the frontend test suite or `npm run build` to check the production bundle.
