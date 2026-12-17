# Sweety — Blood Glucose Tracker

A full-stack blood glucose tracking application built for the Kenpath Junior Full Stack Developer technical assessment. Sweety helps users record, manage and visualize their daily glucose readings through a responsive, authenticated dashboard.

## Live demo

|Resource|URL|
|-|-|
|Application|[Open Sweety](https://sweety-glucose-tracker-lac.vercel.app)|
|Backend|[Render API](https://sweety-glucose-tracker-42bl.onrender.com)|
|Health check|[API health](https://sweety-glucose-tracker-42bl.onrender.com/api/health)|
|Source|[GitHub](https://github.com/KathikReddy/sweety-glucose-tracker)|

**Demo account:** `demo@sweety.example` / `SweetyDemo123`

The demo account is shared and contains synthetic readings. Please do not enter real medical information. The free backend instance may take time to wake up.

## Features

* User registration, login, JWT authentication and user-specific data access.
* Create, view, edit and delete glucose readings.
* Four daily slots: morning (fasting), after breakfast, after lunch and after dinner.
* Integer readings between 40 and 600 mg/dL, no future dates and one reading per slot per day.
* Daily, month-to-date and previous-month reports with highest, lowest, average and count.
* Interactive daily and seven-day glucose charts, CSV export, date filtering and pagination.
* Responsive interface, loading states, validation feedback and empty states.
* Repeatable database seed and 75 automated tests (45 backend, 30 frontend).

## Technology stack

|Layer|Technology|
|-|-|
|Frontend|React, Vite, Tailwind CSS, React Router, Axios|
|Visualization|Recharts, Lucide React, Motion|
|Backend|Node.js, Express, node-postgres|
|Database|PostgreSQL (Supabase)|
|Authentication|JWT, bcrypt|
|Testing|Vitest, Supertest, React Testing Library|
|Hosting|Vercel, Render, Supabase|

## Architecture

```mermaid
flowchart TD
    A\\\[React client / Vercel] -->|HTTPS REST API + Bearer JWT| B\\\[Express API / Render]
    B --> C\\\[Authentication and validation middleware]
    C --> D\\\[Controllers and report logic]
    D -->|Parameterized SQL / connection pool| E\\\[(PostgreSQL / Supabase)]
```

The browser communicates with the Express API rather than directly accessing the database. The API authenticates protected requests, validates inputs and scopes reading operations to the authenticated user.

## Database design

```mermaid
erDiagram
    USERS ||--o{ READINGS : owns
    USERS {
        uuid id PK
        varchar name
        varchar email UK
        varchar password\\\_hash
        timestamptz created\\\_at
        timestamptz updated\\\_at
    }
    READINGS {
        uuid id PK
        uuid user\\\_id FK
        date reading\\\_date
        varchar time\\\_slot
        integer value
        timestamptz created\\\_at
        timestamptz updated\\\_at
    }
```

The database enforces a unique combination of user, date and time slot, valid slot values and the glucose range. A foreign key links readings to users with cascading deletion. An index supports user/date queries.

## Local setup

Prerequisites: Node.js 24 or later (Node 26 used during local development), npm, Git and an accessible PostgreSQL database. Use a dedicated development database, not a production database.

```bash
git clone https://github.com/KathikReddy/sweety-glucose-tracker.git
cd sweety-glucose-tracker
```

### Backend

```bash
cd backend
npm ci
```

Copy `.env.example` to `.env` (`copy .env.example .env` on Windows CMD, or `cp .env.example .env` on Unix). Configure:

```dotenv
PORT=5000
NODE\\\_ENV=development
DATABASE\\\_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE
JWT\\\_SECRET=replace\\\_with\\\_a\\\_long\\\_random\\\_secret
JWT\\\_EXPIRES\\\_IN=7d
CLIENT\\\_URL=http://localhost:5173
```

Generate a random JWT secret locally:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

For Supabase, use the appropriate PostgreSQL connection string from the dashboard and URL-encode reserved characters in the password. Never commit actual credentials.

Initialize the schema, seed demo data and start the server:

```bash
npm run db:init
npm run db:seed
npm run dev
```

API: `http://localhost:5000/api`  
Health check: `http://localhost:5000/api/health`

### Frontend

In a second terminal, from the repository root:

```bash
cd frontend
npm ci
```

Copy `.env.example` to `.env` and set the API base URL using the variable defined in that example. The local API base URL is `http://localhost:5000/api`.

```bash
npm run dev
```

Open `http://localhost:5173` and sign in using the demo account or register a new account.

## API reference

All paths below are relative to `/api`. Protected endpoints require `Authorization: Bearer <token>`.

|Method|Endpoint|Purpose|Auth|
|-|-|-|-|
|GET|`/health`|Service health|No|
|POST|`/auth/register`|Register account|No|
|POST|`/auth/login`|Sign in|No|
|GET|`/auth/me`|Current user|Yes|
|GET|`/readings?page=1\\\&limit=20`|Paginated readings|Yes|
|POST|`/readings`|Create reading|Yes|
|PUT|`/readings/:id`|Update reading|Yes|
|DELETE|`/readings/:id`|Delete reading|Yes|
|GET|`/reports/daily?date=2026-12-16`|Daily report|Yes|
|GET|`/reports/month-to-date?date=2026-12-16`|Month-to-date report|Yes|
|GET|`/reports/monthly?date=2026-12-16`|Previous-month report|Yes|

Reading history also supports filtering by date. Reports return the selected date, date range, summary and associated readings. Empty reports return a count of zero and null summary statistics rather than misleading zero glucose values.

## Report semantics

|Report|Date range for selected date 2026-12-16|
|-|-|
|Daily|December 16, 2026|
|Month-to-date|December 1–16, 2026|
|Monthly|November 1–30, 2026|

Average glucose is rounded to one decimal place. Dates follow the application's India-oriented calendar convention (Asia/Kolkata).

## Automated testing

Use a dedicated test database configured through the backend environment before running integration tests.

```bash
cd backend
npm test
```

45 backend integration tests cover authentication, password hashing, validation, CRUD, duplicate slots, pagination, user isolation and report calculations.

From the repository root:

```bash
cd frontend
npm test
npm run build
```

30 frontend tests cover authentication forms, reading form validation and submission, report selection and formatting utilities.

The latest reported local run passed all 75 tests. These are not full browser end-to-end tests; the dashboard login flow was additionally checked manually.

## Security and deployment

* Password hashing with bcrypt; JWT-protected endpoints.
* Parameterized SQL, request validation, ownership checks and database constraints.
* Helmet security headers, rate limiting and configured CORS origin.
* Environment files excluded from Git; example files document configuration.
* Render hosts the API from `backend` with `npm ci` and `npm start`.
* Vercel hosts the Vite build from `frontend` with output directory `dist` and SPA routing rewrites.
* Configure the frontend API base URL to the deployed API with `/api` and set backend `CLIENT\\\_URL` to the deployed frontend origin.

## Application screenshots

Screenshots are intended to be stored in `docs/screenshots/`. See the live demo to explore the interface.

## Assumptions and future improvements

* The application tracks glucose measurements; it does not diagnose conditions or provide medical advice.
* The monthly report represents the complete calendar month before the selected date's month.
* Four fixed meal-related slots are used; arbitrary reading times are outside the current scope.
* JWT session storage is suitable for this demonstration but could be strengthened with an HttpOnly cookie-based session design and appropriate CSRF protection.
* Future work: browser end-to-end tests, a dashboard regression test, accessibility review, timezone preferences, optimized weekly analytics, CI automation and production-grade monitoring.
* Shared demo data may be changed by other visitors. A production healthcare application would require additional privacy, security and regulatory assessment.





\## Application Screenshots



Sweety provides a modern, responsive interface designed for convenient glucose tracking, interactive analytics and personal health record management.



\### Authentication



| Login | Registration |

|---|---|

| !\[Login](docs/screenshots/login.png) | !\[Registration](docs/screenshots/register.png) |



\### Dashboard



!\[Dashboard](docs/screenshots/dashboard.png)



\### Weekly Glucose Trends



!\[Weekly Trends](docs/screenshots/weekly-trends.png)



\### Reading Management



!\[Reading History](docs/screenshots/readings.png)



| Add Reading | Input Validation |

|---|---|

| !\[Add Reading](docs/screenshots/add-reading.png) | !\[Validation](docs/screenshots/validation.png) |



\### Reports and Analytics



\#### Daily Report



!\[Daily Report](docs/screenshots/daily-report.png)



\#### Month-to-Date Report



!\[Month-to-Date Report](docs/screenshots/month-to-date-report.png)



\#### Previous-Month Report



!\[Monthly Report](docs/screenshots/monthly-report.png)



\### User Profile



!\[Profile](docs/screenshots/profile.png)



\### Mobile Responsiveness



The application adapts to desktop, tablet and mobile screen sizes.



<p align="center">

&#x20; <img src="docs/screenshots/mobile.png" alt="Mobile Dashboard" width="320" />

</p>





## Author

**Karthik Reddy Challa** — [GitHub](https://github.com/KathikReddy) · [Portfolio](https://portfolio-karthik-gold.vercel.app)

Built for the Kenpath Junior Full Stack Developer technical assessment.

