# Keyboard Learning Platform

Phase 1 foundation: React + TypeScript + Vite frontend and Django REST Framework backend.

## Requirements
- Python 3.11+
- Node.js 20+
- PostgreSQL 15+

## Backend
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
source .venv/bin/activate
pip install -r requirements.txt
cp ../.env.example .env
# Create a PostgreSQL database named keyboard_learning and update .env.
python manage.py makemigrations accounts
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

## Frontend
In another terminal:
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173.

The frontend is configured to call the backend at http://localhost:8000.
For local development, set `VITE_API_BASE_URL` if your backend uses another address.

## Phase 1 scope
- Django custom user model and profile
- JWT login/refresh and registration endpoints
- Profile read/update endpoints
- React application shell, responsive navigation, theme toggle, dashboard UI
- Environment-based configuration and basic backend tests

Typing sessions, curriculum, analytics, ML generation, games, and PWA sync are intentionally reserved for their planned phases.
