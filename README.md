<h1 align="center">Assignment Integrity Analyzer</h1>

<p align="center">A submission similarity workspace for students and teachers.</p>

<p align="center"><a href="https://analyzer-101.vercel.app/"><strong>Open hosted UI ↗</strong></a> &nbsp;·&nbsp; <a href="#developer-guide">Run locally</a></p>

[![Assignment Integrity Analyzer landing page with its Academic Integrity headline and Get Started button](docs/images/analyzer-preview.webp)](https://analyzer-101.vercel.app/)

## From upload to review

| Stage | What the app does |
| --- | --- |
| **Extract** | Reads TXT, DOCX, and PDF submissions. Scanned PDFs fall back to Tesseract OCR. |
| **Compare** | Scores submission pairs using MiniLM sentence embeddings, TF-IDF, and n-gram overlap. |
| **Review** | Shows teachers a similarity matrix and flagged pairs. Teachers decide what to investigate or notify. |

**Built with** React, TypeScript, FastAPI, and MongoDB.

## Developer guide

<details>
<summary><strong>Local setup, API documentation, and deployment</strong></summary>

**Prerequisites** · Python 3.11, Node.js 20, npm, and a running MongoDB instance. Install Tesseract for scanned PDFs. The first backend startup may download the embedding model.

### Start the backend

```bash
git clone --branch upgrade-v2 https://github.com/bobbydevarapu/Analyzer-101.git
cd Analyzer-101
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

On Windows PowerShell, activate with `.\.venv\Scripts\Activate.ps1`.

Create `.env` in the repository root. Use your own password and random token.

```dotenv
MONGODB_URL=mongodb://localhost:27017
ADMIN_USER=admin
ADMIN_PASS=replace-with-a-local-password
ADMIN_TOKEN=replace-with-a-long-random-token
```

```bash
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

### Start the frontend

In a second terminal, create `frontend/.env.local` with `VITE_BACKEND_URL=http://127.0.0.1:8000`. Then run from the repository root:

```bash
cd frontend
npm install
npm run dev -- --port 5173 --strictPort
```

- **App** · [localhost:5173](http://localhost:5173)
- **API** · [Swagger UI](http://127.0.0.1:8000/docs) · [ReDoc](http://127.0.0.1:8000/redoc)
- **Checks** · Run `npm test` and `npm run build` from `frontend/`.

### Deployment

For Vercel, set the Root Directory to `frontend`, build with `npm run build`, and publish `dist`. The included `vercel.json` handles direct visits to sign-in, sign-up, and dashboard pages. The public `analyzer-101.vercel.app` deployment forwards `/aia-api/` to the Railway backend via `frontend/vercel.json`. If its Railway hostname changes, update the rewrite destination before redeploying Vercel. For other standalone deployments, set `VITE_BACKEND_URL` to the HTTPS API origin at build time.

The backend includes a [Dockerfile](Dockerfile) and [Render blueprint](render.yaml). FastAPI binds to the host's `PORT` and defaults to `8000`. Configure `MONGODB_URL` and the admin secrets on the host. For a separate Vercel frontend, add `https://analyzer-101.vercel.app` to the backend's `CORS_ORIGINS`. Check `/health` on the backend before testing sign-in. Set `SENDGRID_API_KEY` and a verified `FROM_EMAIL` to enable email.

The Docker image serves the built frontend and API together, so that deployment can use same-origin requests without a `VITE_BACKEND_URL` override.

</details>
