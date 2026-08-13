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


