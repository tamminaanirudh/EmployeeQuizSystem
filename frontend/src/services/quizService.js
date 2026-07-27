const BACKEND_URL = "http://localhost:5000/api";

// Mock data for fallback testing when backend is offline
const MOCK_QUIZZES = [
  {
    id: 1,
    title: "Reliance KGD6 Safety & Operations Quiz",
    description: "Mandatory safety refresher quiz covering KGD6 site safety, hazard identification, and operational protocols.",
    duration: 10, // 10 minutes
    passingScore: 60,
    isPublished: true,
    questionsCount: 4,
    questions: [
      {
        id: 101,
        text: "Which class of fire extinguisher should be used for electrical fires on KGD6 installations?",
        type: "SINGLE_CHOICE",
        options: [
          { id: 201, text: "Class A (Water)" },
          { id: 202, text: "Class B (Foam)" },
          { id: 203, text: "Class C (CO2 / Dry Powder)" },
          { id: 204, text: "Class D (Specialist Metal Powder)" }
        ]
      },
      {
        id: 102,
        text: "Which of the following documents is MANDATORY before initiating any high-risk hot work?",
        type: "SINGLE_CHOICE",
        options: [
          { id: 205, text: "Work Permit (PTW) & Job Safety Analysis (JSA)" },
          { id: 206, text: "Shift Handover Log" },
          { id: 207, text: "Site Gate Pass" },
          { id: 208, text: "Standard Operating Procedure (SOP) manual only" }
        ]
      },
      {
        id: 103,
        text: "What is the primary assembly point behavior during an emergency siren alert?",
        type: "SINGLE_CHOICE",
        options: [
          { id: 209, text: "Immediately evacuate to the designated assembly point and await roll call" },
          { id: 210, text: "Locate personal belongings and exit the site in your own vehicle" },
          { id: 211, text: "Stay at your workstation and call supervisors for confirmation" },
          { id: 212, text: "Attempt to resolve the alarm source yourself" }
        ]
      },
      {
        id: 104,
        text: "Identify all items that constitute standard Personal Protective Equipment (PPE) for the KGD6 gas terminal site. (Select all that apply/Multiple Choice)",
        type: "MULTIPLE_CHOICE",
        options: [
          { id: 213, text: "Flame-Resistant Clothing (FRC)" },
          { id: 214, text: "Safety Helmet & Steel-Toed Boots" },
          { id: 215, text: "Hearing Protection (in high-noise areas)" },
          { id: 216, text: "Cell Phone (non-intrinsically safe)" }
        ]
      }
    ]
  },
  {
    id: 2,
    title: "IT Security Awareness Refresher",
    description: "Critical security guidelines for KGD6 terminal workers. Protecting operations from phishing and cyber threats.",
    duration: 15,
    passingScore: 70,
    isPublished: true,
    questionsCount: 3,
    questions: [
      {
        id: 105,
        text: "What is phishing?",
        type: "SINGLE_CHOICE",
        options: [
          { id: 217, text: "Email Fraud / Deception" },
          { id: 218, text: "Firewall System" },
          { id: 219, text: "Antivirus Tool" },
          { id: 220, text: "Database Protocol" }
        ]
      },
      {
        id: 106,
        text: "VPN stands for?",
        type: "SINGLE_CHOICE",
        options: [
          { id: 221, text: "Virtual Private Network" },
          { id: 222, text: "Virtual Public Network" },
          { id: 223, text: "Verified Private Network" },
          { id: 224, text: "None" }
        ]
      },
      {
        id: 107,
        text: "Firewall is used for?",
        type: "SINGLE_CHOICE",
        options: [
          { id: 225, text: "Network Security Filtering" },
          { id: 226, text: "High Performance Gaming" },
          { id: 227, text: "External Storage Management" },
          { id: 228, text: "Wireless Document Printing" }
        ]
      }
    ]
  },
  {
    id: 3,
    title: "KGD6 Site Emergency Response Plan",
    description: "Advanced evacuation plans and emergency coordinator guidelines.",
    duration: 20,
    passingScore: 80,
    isPublished: false, // Draft/Upcoming
    questionsCount: 5,
    questions: []
  }
];

const MOCK_ATTEMPTS = [
  {
    id: 901,
    quizId: 2,
    quizTitle: "IT Security Awareness Refresher",
    startedAt: "2026-07-15T10:00:00Z",
    completedAt: "2026-07-15T10:08:30Z",
    score: 2,
    totalQuestions: 3,
    percentage: 66.67,
    passed: false,
    timeTaken: 510
  }
];

const getHeaders = () => {
  const token = localStorage.getItem("accessToken");
  return {
    "Content-Type": "application/json",
    Authorization: token ? `Bearer ${token}` : ""
  };
};

export const quizService = {
  // Fetch quizzes available for employees
  getQuizzes: async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/quizzes`, { headers: getHeaders() });
      if (res.ok) return await res.json();
      throw new Error("Failed to load backend quizzes");
    } catch (err) {
      console.warn("Using offline mock quizzes", err);
      return MOCK_QUIZZES;
    }
  },

  // Fetch admin quizzes (including drafts)
  getAdminQuizzes: async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/admin/quizzes`, { headers: getHeaders() });
      if (res.ok) return await res.json();
      throw new Error("Failed to load admin quizzes");
    } catch (err) {
      console.warn("Using offline mock admin quizzes", err);
      return MOCK_QUIZZES;
    }
  },

  // Get employee attempt history
  getAttempts: async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/attempts`, { headers: getHeaders() });
      if (res.ok) return await res.json();
      throw new Error("Failed to load attempts");
    } catch (err) {
      console.warn("Using offline mock attempt logs", err);
      return MOCK_ATTEMPTS;
    }
  },

  // Start a new quiz attempt
  startAttempt: async (quizId) => {
    try {
      const res = await fetch(`${BACKEND_URL}/attempts/start`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ quizId })
      });
      if (res.ok) return await res.json();
      throw new Error("Failed to start attempt");
    } catch (err) {
      console.warn("Mocking attempt startup", err);
      // Create local mock attempt state in localStorage
      const quiz = MOCK_QUIZZES.find(q => q.id === quizId);
      const attempt = {
        id: Math.floor(Math.random() * 1000) + 1000,
        quizId,
        quiz,
        startedAt: new Date().toISOString(),
        answers: {}
      };
      localStorage.setItem(`mock_attempt_${attempt.id}`, JSON.stringify(attempt));
      return { attempt };
    }
  },

  // Save selected answers in real-time
  saveAnswer: async (attemptId, questionId, selectedOptionIds) => {
    try {
      const res = await fetch(`${BACKEND_URL}/attempts/save`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ attemptId, questionId, selectedOptionIds })
      });
      if (res.ok) return await res.json();
      throw new Error("Failed to save answer");
    } catch (err) {
      console.warn("Mocking answer save locally", err);
      const stored = localStorage.getItem(`mock_attempt_${attemptId}`);
      if (stored) {
        const attempt = JSON.parse(stored);
        attempt.answers[questionId] = selectedOptionIds;
        localStorage.setItem(`mock_attempt_${attemptId}`, JSON.stringify(attempt));
      }
      return { success: true };
    }
  },

  // Submit the quiz
  submitAttempt: async (attemptId) => {
    try {
      const res = await fetch(`${BACKEND_URL}/attempts/submit`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ attemptId })
      });
      if (res.ok) return await res.json();
      throw new Error("Failed to submit attempt");
    } catch (err) {
      console.warn("Mocking quiz submission evaluation", err);
      const stored = localStorage.getItem(`mock_attempt_${attemptId}`);
      if (!stored) throw new Error("Attempt state not found");
      
      const attempt = JSON.parse(stored);
      const quiz = MOCK_QUIZZES.find(q => q.id === attempt.quizId);
      
      // Calculate scores
      let correctAnswers = 0;
      let wrongAnswers = 0;
      
      quiz.questions.forEach(q => {
        const userSelections = attempt.answers[q.id] || [];
        if (q.type === "SINGLE_CHOICE") {
          const correctOpt = q.options.find(o => {
            // Check if mock isCorrect
            if (q.id === 101) return o.id === 203;
            if (q.id === 102) return o.id === 205;
            if (q.id === 103) return o.id === 209;
            if (q.id === 105) return o.id === 217;
            if (q.id === 106) return o.id === 221;
            if (q.id === 107) return o.id === 225;
            return false;
          });
          
          if (correctOpt && userSelections.includes(correctOpt.id)) {
            correctAnswers++;
          } else {
            wrongAnswers++;
          }
        } else {
          // Multiple Choice Mock
          // For Q104: 213, 214, 215 are correct
          const correctIds = [213, 214, 215];
          const hasAllCorrect = correctIds.every(id => userSelections.includes(id)) && userSelections.length === correctIds.length;
          if (hasAllCorrect) {
            correctAnswers++;
          } else {
            wrongAnswers++;
          }
        }
      });

      const totalQuestions = quiz.questions.length;
      const percentage = parseFloat(((correctAnswers / totalQuestions) * 100).toFixed(2));
      const passed = percentage >= quiz.passingScore;
      const timeTaken = Math.min(
        Math.floor((new Date() - new Date(attempt.startedAt)) / 1000),
        quiz.duration * 60
      );

      const result = {
        id: Math.floor(Math.random() * 1000) + 2000,
        attemptId,
        quizId: quiz.id,
        quizTitle: quiz.title,
        score: correctAnswers,
        totalQuestions,
        correctAnswers,
        wrongAnswers,
        timeTaken,
        passed,
        percentage,
        completedAt: new Date().toISOString()
      };

      // Store in mock attempts history
      MOCK_ATTEMPTS.unshift(result);
      localStorage.removeItem(`mock_attempt_${attemptId}`);
      localStorage.setItem(`mock_result_${attemptId}`, JSON.stringify(result));
      return { result };
    }
  },

  // Fetch specific result details
  getResult: async (attemptId) => {
    try {
      const res = await fetch(`${BACKEND_URL}/results/${attemptId}`, { headers: getHeaders() });
      if (res.ok) return await res.json();
      throw new Error("Failed to load result");
    } catch (err) {
      console.warn("Using offline mock result lookup", err);
      const stored = localStorage.getItem(`mock_result_${attemptId}`);
      if (stored) return JSON.parse(stored);
      // Fallback
      return MOCK_ATTEMPTS.find(a => a.id === parseInt(attemptId)) || MOCK_ATTEMPTS[0];
    }
  },

  // Create Quiz (Admin)
  createQuiz: async (quizData) => {
    try {
      const res = await fetch(`${BACKEND_URL}/admin/quizzes`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(quizData)
      });
      if (res.ok) return await res.json();
      throw new Error("Failed to create quiz");
    } catch (err) {
      console.warn("Mocking quiz creation", err);
      const newQuiz = {
        ...quizData,
        id: MOCK_QUIZZES.length + 1,
        questionsCount: quizData.questions ? quizData.questions.length : 0,
        questions: (quizData.questions || []).map((q, idx) => ({
          ...q,
          id: idx + 300,
          options: (q.options || []).map((o, oidx) => ({ ...o, id: oidx + 1000 + idx * 10 }))
        }))
      };
      MOCK_QUIZZES.push(newQuiz);
      return { quiz: newQuiz };
    }
  },

  // Edit Quiz (Admin)
  updateQuiz: async (quizId, quizData) => {
    try {
      const res = await fetch(`${BACKEND_URL}/admin/quizzes/${quizId}`, {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify(quizData)
      });
      if (res.ok) return await res.json();
      throw new Error("Failed to update quiz");
    } catch (err) {
      console.warn("Mocking quiz update", err);
      const index = MOCK_QUIZZES.findIndex(q => q.id === quizId);
      if (index !== -1) {
        MOCK_QUIZZES[index] = {
          ...MOCK_QUIZZES[index],
          ...quizData,
          questionsCount: quizData.questions ? quizData.questions.length : MOCK_QUIZZES[index].questionsCount,
          questions: quizData.questions ? quizData.questions.map((q, idx) => ({
            ...q,
            id: q.id || idx + 300,
            options: q.options ? q.options.map((o, oidx) => ({ ...o, id: o.id || oidx + 1000 + idx * 10 })) : []
          })) : MOCK_QUIZZES[index].questions
        };
        return { quiz: MOCK_QUIZZES[index] };
      }
      throw new Error("Quiz not found");
    }
  },

  // Delete Quiz (Admin)
  deleteQuiz: async (quizId) => {
    try {
      const res = await fetch(`${BACKEND_URL}/admin/quizzes/${quizId}`, {
        method: "DELETE",
        headers: getHeaders()
      });
      if (res.ok) return await res.json();
      throw new Error("Failed to delete quiz");
    } catch (err) {
      console.warn("Mocking quiz deletion", err);
      const index = MOCK_QUIZZES.findIndex(q => q.id === quizId);
      if (index !== -1) {
        MOCK_QUIZZES.splice(index, 1);
        return { success: true };
      }
      throw new Error("Quiz not found");
    }
  }
};
