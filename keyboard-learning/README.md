# Keypath — Typing Practice & Keyboard Learning Platform

Keypath is a full-stack typing education platform designed to help users improve typing speed, accuracy, keyboard familiarity, and consistency through structured lessons, practice sessions, typing games, and performance feedback.

The application uses a React + TypeScript frontend, a Django REST Framework backend, and PostgreSQL for persistent data storage.

## Live application

- **Frontend:** https://keypath-seven.vercel.app/
- **Backend:** https://key-pathzzz.onrender.com/
- **API base path:** `https://key-pathzzz.onrender.com/api/v1/`

> The backend is hosted on Render's free service tier. It may sleep after inactivity, so the first request after a period of inactivity can take longer while the service wakes up. Free hosting providers and their limits can change.

---

## Features

### Accounts and authentication
- User registration and email-based login.
- JWT access and refresh tokens.
- Authenticated profile retrieval and updates.
- User profile preferences, including display name, keyboard layout, language, difficulty, and theme.

### Typing practice
- Timed typing practice with selectable durations.
- Random English word practice using a curated list of 1,000 unique words.
- Moving three-line practice display.
- Live typing metrics, including WPM, accuracy, and errors.
- Virtual keyboard display and finger-zone guidance.
- Saved typing sessions and performance history.

### Learning curriculum
- Three learning levels: Beginner, Intermediate, and Advanced.
- Six lessons per level, for 18 lessons in total.
- Lesson instructions, practice text, and estimated completion time.
- Lesson completion and per-user progress tracking.
- Level progression: Intermediate becomes available after Beginner is completed, and Advanced after Intermediate is completed.

### Typing games
- Word Rush.
- Accuracy Challenge.
- Time Attack.
- Saved game results, game history, statistics, and leaderboard.

### Achievements and certificates
- Achievement records and user-earned achievements.
- Course completion certificate generation.
- Certificate download as a PDF.

### Performance insights
- Typing performance review for saved practice sessions.
- Feedback on speed, accuracy, and errors.
- Weak-key analysis and key improvement tracking.
- A typing-speed prediction component is included in the frontend project; availability depends on whether it has been integrated into the deployed interface and whether sufficient session history is available.

> Performance feedback and recommendations are statistical/rule-based. They should not be represented as a fully trained, clinically validated, or guaranteed predictive AI system.

### User interface
- Matte-black visual theme with charcoal surfaces and lime accents.
- Responsive layouts for desktop and smaller screens.
- Profile and settings pages.

---

## Technology stack

### Frontend
- React
- TypeScript
- Vite
- CSS

### Backend
- Python
- Django
- Django REST Framework
- Django REST Framework Simple JWT
- Gunicorn
- WhiteNoise

### Database
- PostgreSQL (Supabase in the deployed setup)
- SQLite can be used as a local fallback when `DATABASE_URL` is not set.
- `dj-database-url` parses the PostgreSQL connection URL.

### Data and analysis libraries
- NumPy
- pandas
- scikit-learn
- SciPy
- joblib

### Other
- ReportLab for PDF certificate generation
- django-cors-headers for cross-origin frontend requests
- python-dotenv for local environment variables

### Hosting
- Vercel — frontend
- Render — Django backend
- Supabase — PostgreSQL database

---

## Repository layout

The project is organized into frontend and backend applications:

```text
keyboard-learning/
├── README.md
├── backend/
│   ├── manage.py
│   ├── requirements.txt
│   ├── config/
│   │   ├── settings.py
│   │   ├── urls.py
│   │   ├── asgi.py
│   │   └── wsgi.py
│   ├── apps/
│   │   ├── accounts/
│   │   ├── typing_sessions/
│   │   ├── curriculum/
│   │   └── ai_insights/
│   └── games/
└── frontend/
    ├── package.json
    ├── src/
    │   ├── features/
    │   └── services/
    └── ...
```

The exact set of frontend files and feature subfolders may evolve as the application is developed.

---

## Requirements

Install the following before running the project locally:

- Python 3.11 or a compatible Python version supported by the pinned dependencies.
- Node.js and npm (use a current LTS release compatible with the Vite project).
- Git.
- PostgreSQL for a local PostgreSQL setup, or a Supabase PostgreSQL project.

The backend requirements are pinned in `backend/requirements.txt`.

---

## Local development setup

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd <YOUR_PROJECT_DIRECTORY>
```

If the repository contains an additional outer folder, change into the directory that contains `backend/` and `frontend/`.

### 2. Set up the backend

From the project directory:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt
```

### 3. Configure backend environment variables

Create a `.env` file in the project directory that contains the `backend/` folder and `frontend/` folder. The Django settings load this root-level `.env` file.

Example:

```env
DJANGO_SECRET_KEY=replace-with-a-long-random-secret
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:5173

# Optional for local development.
# If omitted, the project uses its SQLite fallback.
# For PostgreSQL, use your own PostgreSQL connection URL.
# DATABASE_URL=postgresql://USERNAME:PASSWORD@HOST:PORT/DATABASE
```

Generate a secure Django secret key with:

```bash
python -c "import secrets; print(secrets.token_urlsafe(50))"
```

Keep `.env` private. Never commit database credentials, production secrets, or real passwords to Git.

### 4. Run database migrations

From the `backend/` directory, with the virtual environment active:

```bash
python manage.py migrate
```

### 5. Populate the curriculum

The project includes a curriculum management command that creates or updates the 18 lesson records:

```bash
python manage.py seed_curriculum
```

The command uses each lesson's level and order as its lookup fields, so it can be run again to update the corresponding lesson records without creating duplicates.

Expected curriculum:

- Beginner: 6 lessons
- Intermediate: 6 lessons
- Advanced: 6 lessons

Verify the lesson count:

```bash
python manage.py shell -c "from apps.curriculum.models import Lesson; print('Total lessons:', Lesson.objects.count())"
```

### 6. Run the backend

```bash
python manage.py runserver
```

The local API is normally available at:

```text
http://127.0.0.1:8000/api/v1/
```

### 7. Set up the frontend

Open a second terminal and move to the `frontend/` directory:

```bash
cd frontend
npm install
```

Create `frontend/.env.local`:

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

The frontend reads the API base URL from `VITE_API_BASE_URL`. If it is not set, the current frontend service code falls back to `http://localhost:8000/api/v1`.

Start the Vite development server:

```bash
npm run dev
```

Vite normally serves the frontend at:

```text
http://localhost:5173/
```

---

## Backend environment variables

| Variable | Purpose | Example |
|---|---|---|
| `DJANGO_SECRET_KEY` | Django cryptographic secret | A long, randomly generated private value |
| `DJANGO_DEBUG` | Enables/disables Django debug mode | `True` locally; `False` in production |
| `DJANGO_ALLOWED_HOSTS` | Comma-separated permitted hostnames | `localhost,127.0.0.1` |
| `DATABASE_URL` | PostgreSQL connection URL; optional locally because SQLite is the fallback | A private PostgreSQL URL |
| `CORS_ALLOWED_ORIGINS` | Comma-separated frontend origins allowed to call the API | `http://localhost:5173` |

Do not put quotation marks around values unless they are actually part of the value. Do not add square brackets around the database hostname or password. If a database password contains reserved URL characters, URL-encode the password component before placing it in the URL.

## Frontend environment variables

| Variable | Purpose | Example |
|---|---|---|
| `VITE_API_BASE_URL` | Base URL for the Django API | `https://your-backend.onrender.com/api/v1` |

Vite environment variables are included in the browser bundle. Never put database passwords, Django secret keys, or other private credentials in frontend variables.

---

## API overview

The backend API is prefixed with `/api/v1/`.

| Area | Endpoint | Method | Purpose |
|---|---|---|---|
| Authentication | `/auth/register/` | POST | Register a user |
| Authentication | `/auth/login/` | POST | Log in and obtain JWT tokens |
| Authentication | `/auth/refresh/` | POST | Refresh an access token |
| Profile | `/profile/` | GET, PATCH | Retrieve or update the authenticated user's profile |
| Typing sessions | `/typing/sessions/` | GET, POST | List or save typing sessions |
| Typing summary | `/typing/summary/` | GET | Retrieve typing summary metrics |
| Curriculum | `/curriculum/lessons/` | GET | Retrieve available lessons |
| Curriculum | `/curriculum/progress/` | GET | Retrieve the user's lesson progress |
| Curriculum | `/curriculum/lessons/<id>/complete/` | POST | Mark a lesson complete |
| Achievements | `/curriculum/achievements/` | GET | Retrieve achievement information |
| Certificate | `/curriculum/certificate/` | GET | Retrieve certificate information |
| Certificate PDF | `/curriculum/certificate/?download=pdf` | GET | Download the certificate PDF |
| Games | `/games/results/` | GET, POST | List or save game results |
| Games | `/games/leaderboard/` | GET | Retrieve leaderboard data |
| AI insights | `/ai/typing-prediction/` | GET | Retrieve typing prediction data |
| AI insights | `/ai/performance-review/<session_id>/` | GET | Retrieve a session performance review |
| AI insights | `/ai/performance-review/<session_id>/?detailed=true` | GET | Retrieve detailed performance feedback |

Most application endpoints require JWT authentication. The authentication endpoints are used to obtain or refresh tokens. Consult the Django URL configuration and API views for the exact request and response fields.

### Example authentication flow

1. Register or log in using the frontend.
2. The backend returns JWT access and refresh tokens.
3. The frontend sends the access token with authenticated API requests.
4. When the access token expires, the frontend can use the refresh endpoint to request another access token.

Do not publish real access tokens or refresh tokens in screenshots, issues, logs, or documentation.

---

## Curriculum seeding and production data

Database migrations create database tables; they do not automatically populate lesson content. After deploying a new database, run:

```bash
python manage.py migrate
python manage.py seed_curriculum
```

For the deployed application, run the command in the backend environment connected to the production database. The deployed Keypath curriculum contains 18 lesson records across the three levels.

The seeding command updates records matching the same level and order. Review changes to `seed_curriculum.py` before running it if you have customized lesson content.

---

## Production deployment

The deployed application uses:

- **Vercel** for the React frontend.
- **Render** for the Django backend.
- **Supabase** for PostgreSQL.

### Frontend — Vercel

Configure the Vercel project to use the frontend directory as its root directory.

Typical settings:

| Setting | Value |
|---|---|
| Framework | Vite |
| Build command | `npm run build` |
| Output directory | `dist` |
| Install command | `npm install` |
| Environment variable | `VITE_API_BASE_URL` |

Set `VITE_API_BASE_URL` to the deployed backend API base URL, for example:

```text
https://your-backend.onrender.com/api/v1
```

Redeploy the frontend after changing a Vite environment variable, because Vite embeds it during the build.

### Backend — Render

Configure the Render web service to use the backend directory as its root directory.

Typical settings:

```text
Build command:
pip install -r requirements.txt
```

```text
Start command:
python manage.py migrate && python manage.py collectstatic --noinput && gunicorn config.wsgi:application
```

Configure these environment variables in Render:

```text
DJANGO_DEBUG=False
DJANGO_SECRET_KEY=<new-long-random-secret>
DJANGO_ALLOWED_HOSTS=<your-render-hostname>
DATABASE_URL=<your-supabase-postgresql-connection-url>
CORS_ALLOWED_ORIGINS=<your-vercel-origin>
```

Use the exact deployed hostnames. `DJANGO_ALLOWED_HOSTS` contains hostnames only (no `https://` and no path). `CORS_ALLOWED_ORIGINS` contains full origins including `https://`.

### Database — Supabase

Create a PostgreSQL project in Supabase and configure its connection URL as `DATABASE_URL` in the backend environment. Keep the connection string private. Use a connection method supported by your hosting environment and Supabase project. Check Supabase's current connection guidance if direct connectivity or network address compatibility is an issue.

After deployment, verify that migrations have run and seed the curriculum:

```bash
python manage.py migrate
python manage.py seed_curriculum
```

Do not commit production `.env` files or credentials to the repository.

---

## Security and operational notes

- Keep `DJANGO_DEBUG=False` in production.
- Use a unique, randomly generated production `DJANGO_SECRET_KEY`.
- Keep `.env`, database URLs, passwords, and JWT tokens private.
- Restrict `DJANGO_ALLOWED_HOSTS` to the actual backend hostname(s).
- Restrict `CORS_ALLOWED_ORIGINS` to the frontend origin(s) that should access the API.
- Use HTTPS for deployed services.
- Keep dependencies updated and review security advisories.
- Configure a database backup/export process. Free database tiers may have limited backup options.
- Free hosting tiers have quotas, sleep/pause policies, and availability limits. Review current provider terms and do not treat a free-tier database as the only copy of important data.
- Do not use production user data in local testing without appropriate safeguards.

---

## Troubleshooting

### Frontend displays “Failed to fetch”
Check:
1. `VITE_API_BASE_URL` is set correctly in Vercel.
2. The frontend was redeployed after changing the variable.
3. The Render backend is awake and running.
4. `CORS_ALLOWED_ORIGINS` contains the exact Vercel origin.
5. `DJANGO_ALLOWED_HOSTS` contains the exact Render hostname.
6. Render logs for backend errors.

### Django returns 400 Bad Request
A common cause is a hostname missing from `DJANGO_ALLOWED_HOSTS`. Add the exact Render hostname and allow Render to redeploy.

### Learn page shows no lessons
Check the production lesson count. If the database has tables but no lesson records, run:

```bash
python manage.py seed_curriculum
```

Then verify:

```bash
python manage.py shell -c "from apps.curriculum.models import Lesson; print(Lesson.objects.count())"
```

### Database URL parsing error
Check that:
- The value begins with `postgresql://` or another supported PostgreSQL URL scheme.
- The hostname is not surrounded by square brackets unless it is an IPv6 literal.
- The password placeholder has been replaced.
- Reserved characters in the password are URL-encoded.
- The URL is one line and has no accidental spaces.

### Static files are missing
Run:

```bash
python manage.py collectstatic --noinput
```

Confirm that WhiteNoise middleware is installed and enabled in Django settings.

### Local frontend still calls localhost
Check `frontend/.env.local` and ensure `VITE_API_BASE_URL` points to the intended API. Restart the Vite development server after editing environment files.

---

## Testing before a release

Use this checklist after deploying changes:

- [ ] Register a new test account.
- [ ] Log in and log out.
- [ ] Refresh an access token.
- [ ] Load the dashboard.
- [ ] Complete a typing session and confirm it is saved.
- [ ] Confirm typing summary and session history update.
- [ ] Open Beginner lessons and verify all 18 lessons are available as expected.
- [ ] Complete a lesson and verify progress is saved.
- [ ] Verify level progression.
- [ ] Play each typing game and verify results are saved.
- [ ] Check game history and leaderboard.
- [ ] Check achievements.
- [ ] Generate and download a certificate PDF.
- [ ] Update profile and settings.
- [ ] Test performance review.
- [ ] Test the application on a mobile-sized screen.

---

## Contributing

Contributions and improvements are welcome.

A suggested workflow:

1. Fork or branch the repository.
2. Create a focused feature or bug-fix branch.
3. Make and test changes locally.
4. Run the frontend production build:

   ```bash
   cd frontend
   npm run build
   ```

5. Run Django checks:

   ```bash
   cd backend
   python manage.py check
   ```

6. Commit and submit a pull request with a clear description of the change.

Do not include secrets, local databases, virtual environments, or `node_modules` in commits.

---

## License

No license has been specified yet. Unless a license is added to the repository, the project should not be assumed to be open source or freely reusable. Add a `LICENSE` file if you intend to grant others reuse, modification, or distribution rights.

---

## Acknowledgement

Keypath was developed as a full-stack keyboard learning and typing practice project, combining structured lessons, typing exercises, games, progress tracking, and performance insights in one application.
