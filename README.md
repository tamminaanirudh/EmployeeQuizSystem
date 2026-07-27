# Reliance KGD6 Employee Quiz System

This is a full-stack Employee Quiz System built for Reliance KGD6 operational and safety compliance checks. It features a React 19 + Vite frontend styled with Tailwind CSS, and a Node.js + Express.js backend using Prisma ORM with Microsoft SQL Server.

---

## 📂 Project Folder Structure

```text
EmployeeQuizSystem/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma       # Prisma database models for MS SQL Server
│   │   └── seed.js             # Initial database seed script (Admin/Employee/Quiz)
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js           # Prisma Client connection singleton
│   │   ├── controllers/
│   │   │   ├── admin.controller.js
│   │   │   ├── attempt.controller.js
│   │   │   ├── auth.controller.js
│   │   │   └── quiz.controller.js
│   │   ├── middleware/
│   │   │   ├── auth.middleware.js   # JWT and role validation middleware
│   │   │   └── error.middleware.js  # Global Express error handler
│   │   ├── routes/
│   │   │   ├── admin.routes.js
│   │   │   ├── attempt.routes.js
│   │   │   ├── auth.routes.js
│   │   │   ├── employee.routes.js
│   │   │   ├── option.routes.js
│   │   │   ├── question.routes.js
│   │   │   └── result.routes.js
│   │   ├── app.js              # Express app setup (cors, helmet, limiter, routes)
│   │   └── server.js           # Express server listener
│   ├── .env                    # Backend configuration settings
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── common/
    │   │   │   ├── Header.jsx           # Corporate navigation navbar
    │   │   │   ├── LoadingSpinner.jsx
    │   │   │   └── ProtectedRoute.jsx   # Role routing gatekeeper
    │   │   └── quiz/
    │   │       ├── NavigationButtons.jsx # Previous/Next/Review toggler
    │   │       ├── OptionList.jsx        # Question answer selections list
    │   │       ├── ProgressBar.jsx
    │   │       ├── QuestionCard.jsx      # Active question renderer
    │   │       ├── QuestionNavigator.jsx # Question status palette
    │   │       └── Timer.jsx             # Time visualizer
    │   ├── context/
    │   │   └── AuthContext.jsx # JWT session, role controls & offline mock fallback
    │   ├── data/
    │   │   └── quizData.js
    │   ├── hooks/
    │   │   └── useQuiz.jsx     # State-preserving quiz attempt engine
    │   ├── pages/
    │   │   ├── admin/
    │   │   │   ├── AdminDashboard.jsx
    │   │   │   ├── AdminLogin.jsx
    │   │   │   └── CreateQuiz.jsx      # Google Forms-style Quiz Builder
    │   │   ├── employee/
    │   │   │   ├── Dashboard.jsx       # Employee portal
    │   │   │   ├── Login.jsx           # Employee login (with Entra ID SSO mock)
    │   │   │   ├── Quiz.jsx            # Exam layout
    │   │   │   └── Result.jsx          # Performance analytics report
    │   │   ├── NotFound.jsx
    │   │   └── Unauthorized.jsx
    │   ├── services/
    │   │   ├── api.js
    │   │   └── quizService.js  # API wrapper client with local fallbacks
    │   ├── App.jsx             # React routing setup
    │   └── main.jsx
    └── package.json
```

---

## 🗄️ Database ER Diagram (Mermaid)

```mermaid
erDiagram
    Employee ||--o{ QuizAttempt : starts
    Quiz ||--o{ Question : contains
    Quiz ||--o{ QuizAttempt : evaluated_under
    Question ||--o{ Option : displays
    Question ||--o{ EmployeeAnswer : answers
    Option ||--o{ EmployeeAnswer : selected_in
    QuizAttempt ||--o{ EmployeeAnswer : tracks
    QuizAttempt ||--|| Result : generates

    Employee {
        int id PK
        string employeeId UK
        string name
        string email UK
        string password
        datetime createdAt
        datetime updatedAt
    }

    Admin {
        int id PK
        string username UK
        string email UK
        string password
        string name
        datetime createdAt
        datetime updatedAt
    }

    Quiz {
        int id PK
        string title
        string description
        int duration
        int passingScore
        boolean isPublished
        datetime createdAt
        datetime updatedAt
    }

    Question {
        int id PK
        string text
        string type
        int order
        int quizId FK
    }

    Option {
        int id PK
        string text
        int questionId FK
        boolean isCorrect
    }

    QuizAttempt {
        int id PK
        int quizId FK
        int employeeId FK
        datetime startedAt
        datetime completedAt
        float score
        float percentage
        boolean passed
        int timeTaken
    }

    EmployeeAnswer {
        int id PK
        int attemptId FK
        int questionId FK
        int selectedOptionId FK
    }

    Result {
        int id PK
        int attemptId FK
        float score
        int totalQuestions
        int correctAnswers
        int wrongAnswers
        int timeTaken
        boolean passed
        datetime createdAt
    }
```

---

## ⚙️ Environment Variables (`.env` Config)

Create a `.env` file in the `backend/` directory:

```env
PORT=5000
NODE_ENV=development

# SQL Server connection string
DATABASE_URL="sqlserver://localhost:1433;database=employee_quiz_system;integratedSecurity=true;trustServerCertificate=true;"

# JWT signing keys
JWT_SECRET="kgd6-quiz-secret-key-123456"
JWT_REFRESH_SECRET="kgd6-quiz-refresh-key-789012"

# Allowed Cross-Origin client URLs
CORS_ORIGIN="http://localhost:5173"
```

---

## 🛠️ Installation & Setup Guide

### Prerequisites
- Node.js (v18+)
- Microsoft SQL Server running locally on port 1433

### Backend Setup
1. Open your terminal in the `backend/` folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Generate the compiled Prisma client:
   ```bash
   npx prisma generate
   ```
4. Push database schema changes to SQL Server:
   ```bash
   npx prisma db push
   ```
5. Seed database with initial administrators, employees, and quizzes:
   ```bash
   node prisma/seed.js
   ```
6. Run server:
   ```bash
   npm run dev
   ```
   *The backend will boot on `http://localhost:5000`.*

### Frontend Setup
1. Open your terminal in the `frontend/` folder:
   ```bash
   cd ../frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run in local development:
   ```bash
   npm run dev
   ```
   *Vite server runs on `http://localhost:5173`.*

---

## 🔗 API Route Documentation

All backend routes are prefixed with `/api`. Enforces JWT-based authorization header verification (`Authorization: Bearer <token>`).

### 🔑 Authentication Routes (`/api/auth`)
| Method | Endpoint | Access | Body Params | Action |
| :--- | :--- | :--- | :--- | :--- |
| **POST** | `/login` | Public | `{ identifier, password }` | Authenticate employee using Email/ID |
| **POST** | `/admin-login` | Public | `{ identifier, password }` | Authenticate administrator |
| **POST** | `/refresh` | Public | `{ refreshToken }` | Rotate access token session |
| **POST** | `/logout` | Public | `{ refreshToken }` | Clear session parameters |
| **GET** | `/me` | Authed | *None* | Get profile metadata of logged-in user |

### 📋 Quiz Operations (`/api/quizzes`)
| Method | Endpoint | Access | Body Params | Action |
| :--- | :--- | :--- | :--- | :--- |
| **GET** | `/` | Authed | *None* | List published quizzes (hides correct options) |
| **GET** | `/admin` | Admin | *None* | List all quizzes including drafts (includes correct options) |
| **POST** | `/admin` | Admin | `{ title, description, duration, passingScore, isPublished, questions: [...] }` | Create new quiz with questions |
| **PUT** | `/admin/:id` | Admin | `{ title, description, duration, passingScore, isPublished, questions: [...] }` | Update quiz and questions nestedly |
| **DELETE**| `/admin/:id` | Admin | *None* | Delete quiz module and associated data |

### 📝 Quiz Attempt Operations (`/api/attempts`)
| Method | Endpoint | Access | Body Params | Action |
| :--- | :--- | :--- | :--- | :--- |
| **POST** | `/start` | Employee | `{ quizId }` | Initialize or resume a quiz attempt |
| **POST** | `/save` | Employee | `{ attemptId, questionId, selectedOptionIds: [] }` | Synchronize selected answers in real-time |
| **POST** | `/submit` | Employee | `{ attemptId }` | Finalize attempt, calculate scores, store results |
| **GET** | `/` | Employee | *None* | Retrieve attempt history for logged-in user |

### 📈 Results & Analytics (`/api/results` & `/api/admin/stats`)
| Method | Endpoint | Access | Params | Action |
| :--- | :--- | :--- | :--- | :--- |
| **GET** | `/api/results/:attemptId` | Authed | *None* | Fetch scorecard performance report details |
| **GET** | `/api/admin/stats` | Admin | *None* | Fetch compliance percentages and recent submissions |
| **GET** | `/api/employees` | Admin | *None* | List details of KGD6 site employees |
