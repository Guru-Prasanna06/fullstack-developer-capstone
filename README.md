# Full Stack Car Dealership Management System

A full-stack web application built using Django and React that allows users to explore car dealerships, view dealership information, filter dealers by location, register accounts, authenticate users, and submit dealership reviews with sentiment analysis.

> **Attribution:** This project is a customized and enhanced capstone implementation built on top of the IBM Developer Skills Network Full Stack Application Development Capstone starter repository (`xrwvm-fullstack_developer_capstone`, Apache License 2.0). Original third-party license notices are preserved in [LICENSE](LICENSE).

---

## Developer Information

- **Developer:** Guru Prasanna
- **GitHub:** [@Guru-Prasanna06](https://github.com/Guru-Prasanna06)
- **College:** Rathinam Technical Campus
- **Degree:** B.E. Computer Science and Engineering (Class of 2027)
- **Location:** Coimbatore, Tamil Nadu, India
- **Demo Contact:** guruprasanna@example.com

---

## Technologies Used

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, React Router v6, HTML5, CSS3, Bootstrap 5 |
| **Backend** | Python 3, Django, SQLite3, Gunicorn, python-dotenv |
| **Dealership & Review API** | Node.js, Express, MongoDB (with Mongoose) + local JSON fallback |
| **Sentiment Analysis** | Python Flask, NLTK (VADER `SentimentIntensityAnalyzer`) |
| **CI/CD** | GitHub Actions (`flake8`, `jshint`, Django tests, React production build) |
| **Containerization** | Docker & Docker Compose |

---

## Features

- Browse 50 car dealerships across the United States.
- Filter dealerships dynamically by state (e.g., Kansas, Texas, California).
- View individual dealership details and customer reviews with visual sentiment indicators (**Positive**, **Neutral**, **Negative**).
- User registration with 5 validated fields (Username, First Name, Last Name, Email, Password).
- Session-based user authentication (Login / Logout).
- Authenticated review submission form populated with Car Make and Car Model inventory from Django.
- Django Admin portal for managing `CarMake` and `CarModel` records.
- Real-time review sentiment scoring via Flask + NLTK VADER microservice.
- Responsive About Us and Contact Us pages with consistent automotive branding.

---

## Project Structure

```text
├── .github/workflows/main.yml      # GitHub Actions CI/CD workflow
├── server/
│   ├── manage.py                   # Django management script
│   ├── requirements.txt            # Python backend dependencies
│   ├── djangoproj/                 # Django project settings & URL routing
│   ├── djangoapp/                  # Models, views, REST proxy, admin, tests
│   │   └── microservices/          # Flask + NLTK VADER sentiment analyzer
│   ├── database/                   # Node.js + Express + MongoDB dealership/review API
│   │   └── data/                   # Seed JSON datasets (dealerships, reviews, cars)
│   └── frontend/                   # React SPA + static HTML pages
│       ├── src/                    # React components (Login, Register, Dealers, Dealer, PostReview)
│       └── static/                 # Home.html, About.html, Contact.html, CSS & images
├── submission_evidence/            # Organized capstone grading evidence files & screenshots
└── LICENSE                         # Apache 2.0 license notice
```

---

## Installation & Setup

### Prerequisites

- Python 3.10+
- Node.js 18+ and npm
- Docker Desktop (optional, required only for running MongoDB via Docker Compose)

### 1. Backend Setup (Django)

```bash
cd server
python3 -m venv .venv
source .venv/bin/activate        # On Windows: .venv\Scripts\activate
pip install -r requirements.txt
python manage.py makemigrations
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver 8000
```

The Django server runs at `http://localhost:8000`.

### 2. Dealership & Review API Setup (Node.js / Express)

**With Docker + MongoDB:**

```bash
cd server/database
docker compose up -d
```

**Local Development (without Docker):**

```bash
cd server/database
npm install
node app.js
```

> If a local MongoDB instance is not reachable, `app.js` logs a warning and falls back to an in-memory dataset seeded from `server/database/data/dealerships.json` and `server/database/data/reviews.json` so local testing works out of the box.

The Dealership & Review API runs at `http://localhost:3030`.

### 3. Sentiment Analysis Microservice (Flask + NLTK)

```bash
cd server/djangoapp/microservices
pip install -r requirements.txt
python app.py
```

The microservice loads the bundled VADER lexicon and listens on `http://localhost:5050` (override via `PORT` environment variable).

### 4. Frontend Setup (React)

```bash
cd server/frontend
npm install --legacy-peer-deps
npm run build
```

Django serves the compiled React production bundle directly from `server/frontend/build` alongside the static pages in `server/frontend/static`. For live frontend development, you can also run `npm start` inside `server/frontend`.

---

## API Overview

### Django Endpoints (`http://localhost:8000`)

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/djangoapp/register` | Register a new user account |
| `POST` | `/djangoapp/login` | Authenticate an existing user |
| `GET` | `/djangoapp/logout` | Log out the current session |
| `GET` | `/djangoapp/get_cars` | Retrieve all car makes and models |
| `GET` | `/djangoapp/get_dealers` | Retrieve all car dealerships |
| `GET` | `/djangoapp/get_dealers/<state>` | Retrieve dealerships filtered by state |
| `GET` | `/djangoapp/dealer/<id>` | Retrieve a dealership by ID |
| `GET` | `/djangoapp/reviews/dealer/<id>` | Retrieve reviews with sentiment analysis for a dealer |
| `POST` | `/djangoapp/add_review` | Submit a new dealership review (authenticated users only) |

### Dealership Microservice (`http://localhost:3030`)

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/fetchDealers` | List all dealerships |
| `GET` | `/fetchDealers/:state` | Filter dealerships by state |
| `GET` | `/fetchDealer/:id` | Get dealership by ID |
| `GET` | `/fetchReviews` | List all reviews |
| `GET` | `/fetchReviews/dealer/:id` | Get reviews for a dealership |
| `POST` | `/insert_review` | Insert a new review |

### Sentiment Analyzer (`http://localhost:5050`)

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/analyze/<text>` | Analyze text and return `positive`, `neutral`, or `negative` |

---

## Running Tests

**Django Backend Tests:**

```bash
cd server
python manage.py test djangoapp
```

**Linting:**

```bash
flake8 --max-line-length=120 --ignore=E501,W503,F401,E402 server/djangoapp server/djangoproj
```

**Frontend Production Build:**

```bash
cd server/frontend
npm run build
```

---

## License

This project retains the original **Apache License 2.0** notice from the base repository. See [LICENSE](LICENSE) for details.
