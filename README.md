# Smart Application Tracker

Full-stack application tracker: Django REST Framework + PostgreSQL backend,
React frontend, with an AI feature that scores your resume bullets against
a job description using Sentence Transformers.

## Stack
- **Backend:** Django, Django REST Framework, PostgreSQL
- **Frontend:** React (Vite)
- **AI matching:** `sentence-transformers` (`all-MiniLM-L6-v2`) + cosine similarity

## What it does
- CRUD for job/internship applications (company, role, JD, status, deadline)
- CRUD for your resume bullets (project/experience/skill lines)
- "Run AI Match" button on each application: encodes the job description and
  every resume bullet, scores cosine similarity, and shows an overall match
  score plus your top-ranked bullets for that specific JD

## Setup

### 1. PostgreSQL
```bash
# Install (Ubuntu/Debian)
sudo apt install postgresql postgresql-contrib
sudo service postgresql start

# Create user + database
sudo -u postgres psql -c "CREATE USER tracker_user WITH PASSWORD 'tracker_pass' SUPERUSER;"
sudo -u postgres psql -c "CREATE DATABASE smart_tracker OWNER tracker_user;"
```

### 2. Backend
```bash
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

cd backend
python manage.py migrate
python manage.py runserver
```
Backend runs at `http://localhost:8000`. API root: `http://localhost:8000/api/`

**Note on first AI match:** the sentence-transformer model (~80MB) downloads
from Hugging Face the first time you call `/match/`. This needs a normal
internet connection — after that first download it's cached locally and
works offline.

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at `http://localhost:5173` (Vite default) and talks to the
backend at `http://localhost:8000`.

## API endpoints
| Method | Endpoint | Description |
|---|---|---|
| GET/POST | `/api/applications/` | List / create applications |
| GET/PATCH/DELETE | `/api/applications/{id}/` | Retrieve / update / delete |
| POST | `/api/applications/{id}/match/` | Run AI match against stored resume bullets |
| GET/POST | `/api/resume-bullets/` | List / create resume bullets |

## Project structure
```
backend/
  config/          # Django project settings, urls
  tracker/
    models.py      # Application, ResumeBullet
    serializers.py
    views.py        # CRUD + custom match action
    matching.py     # sentence-transformer matching logic
frontend/
  src/
    App.jsx        # main UI
    api.js         # API client functions
```

## How the matching works
1. Job description and each resume bullet are encoded into embeddings using
   `all-MiniLM-L6-v2` (a small, fast sentence-transformer model).
2. Cosine similarity is computed between the JD embedding and each bullet
   embedding.
3. Bullets are ranked by similarity; the top 5 are returned along with an
   overall average match score.
4. The application's `match_score` field is updated so you can see it in
   the list view without re-running the match.

## Next steps / ideas to extend
- Add authentication (currently single-user, no auth)
- Add a "skill gap" view: extract keywords from the JD not covered by any
  bullet
- Deploy backend to Render/Railway and frontend to Vercel, like the other
  projects on the resume
