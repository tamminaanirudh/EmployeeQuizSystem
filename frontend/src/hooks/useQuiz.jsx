import { useState, useEffect, useCallback, useRef } from "react";
import { quizService } from "../services/quizService";

function useQuiz(quizId, attemptId, onFinished) {
  const [quiz, setQuiz] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({}); // { [questionId]: [optionId, ...] }
  const [visited, setVisited] = useState(new Set([0]));
  const [reviewLater, setReviewLater] = useState(new Set());
  const [timeLeft, setTimeLeft] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const autoSaveTimerRef = useRef(null);

  // Load quiz and calculate initial time left
  useEffect(() => {
    const loadQuizAttempt = async () => {
      try {
        setLoading(true);
        const quizzes = await quizService.getQuizzes();
        const foundQuiz = quizzes.find((q) => q.id === parseInt(quizId));
        if (!foundQuiz) {
          throw new Error("Quiz not found");
        }
        setQuiz(foundQuiz);

        // Fetch active attempt details (either local storage mock or backend)
        let attempt = null;
        const storedMock = localStorage.getItem(`mock_attempt_${attemptId}`);
        if (storedMock) {
          attempt = JSON.parse(storedMock);
        } else {
          // If we had a backend connection, we could query the attempt status here
        }

        if (attempt) {
          // Load previous answers if they exist
          const loadedAnswers = {};
          Object.keys(attempt.answers).forEach((qId) => {
            loadedAnswers[parseInt(qId)] = attempt.answers[qId];
          });
          setAnswers(loadedAnswers);

          // Calculate remaining time
          const startTime = new Date(attempt.startedAt);
          const durationSeconds = foundQuiz.duration * 60;
          const elapsedSeconds = Math.floor((new Date() - startTime) / 1000);
          const remaining = durationSeconds - elapsedSeconds;

          if (remaining <= 0) {
            // Already expired
            setTimeLeft(0);
          } else {
            setTimeLeft(remaining);
          }
        } else {
          // Default fallback duration
          setTimeLeft(foundQuiz.duration * 60);
        }
      } catch (err) {
        console.error("Error loading quiz attempt", err);
      } finally {
        setLoading(false);
      }
    };

    if (quizId) {
      loadQuizAttempt();
    }
  }, [quizId, attemptId]);

  // Track visited questions
  useEffect(() => {
    if (quiz && currentQuestion !== undefined) {
      setVisited((prev) => {
        const next = new Set(prev);
        next.add(currentQuestion);
        return next;
      });
    }
  }, [currentQuestion, quiz]);

  // Sync answers to backend/local storage periodically (Auto-save every 10 seconds)
  useEffect(() => {
    if (loading || !quiz) return;

    autoSaveTimerRef.current = setInterval(async () => {
      // Background save of all current answers
      try {
        // Sync with mock/backend through quizService
        for (const [qId, optIds] of Object.entries(answers)) {
          await quizService.saveAnswer(attemptId, parseInt(qId), optIds);
        }
        console.log("Auto-saved quiz answers successfully.");
      } catch (err) {
        console.warn("Background auto-save failed", err);
      }
    }, 10000);

    return () => {
      if (autoSaveTimerRef.current) {
        clearInterval(autoSaveTimerRef.current);
      }
    };
  }, [answers, attemptId, loading, quiz]);

  // Timer countdown
  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          triggerAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  // Option selection logic
  const handleOptionClick = async (questionId, optionId, isMultipleChoice) => {
    if (submitting) return;

    setAnswers((prev) => {
      const currentSelected = prev[questionId] || [];
      let newSelected;

      if (isMultipleChoice) {
        if (currentSelected.includes(optionId)) {
          // Unselect
          newSelected = currentSelected.filter((id) => id !== optionId);
        } else {
          // Select additional
          newSelected = [...currentSelected, optionId];
        }
      } else {
        if (currentSelected.includes(optionId)) {
          // Unselect single choice if clicked again
          newSelected = [];
        } else {
          // Select single
          newSelected = [optionId];
        }
      }

      const updated = { ...prev };
      if (newSelected.length === 0) {
        delete updated[questionId];
      } else {
        updated[questionId] = newSelected;
      }

      // Save answer in real-time
      quizService.saveAnswer(attemptId, questionId, newSelected).catch((err) => {
        console.warn("Real-time answer save failed", err);
      });

      return updated;
    });
  };

  const handleNext = () => {
    if (quiz && currentQuestion < quiz.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const toggleReviewLater = (index) => {
    setReviewLater((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  };

  const triggerSubmit = async () => {
    if (!quiz || submitting) return false;

    const totalQ = quiz.questions.length;
    const answeredCount = Object.keys(answers).length;
    const unanswered = totalQ - answeredCount;

    if (unanswered > 0) {
      const confirmSubmit = window.confirm(
        `You have ${unanswered} unanswered question(s).\n\nAre you sure you want to submit the quiz?`
      );
      if (!confirmSubmit) return false;
    } else {
      const confirmSubmit = window.confirm("Are you sure you want to submit your quiz answers?");
      if (!confirmSubmit) return false;
    }

    return await executeSubmission();
  };

  const triggerAutoSubmit = async () => {
    alert("Time has run out! Your quiz is being submitted automatically.");
    await executeSubmission();
  };

  const executeSubmission = async () => {
    setSubmitting(true);
    if (autoSaveTimerRef.current) {
      clearInterval(autoSaveTimerRef.current);
    }

    try {
      // First save all current selections
      for (const [qId, optIds] of Object.entries(answers)) {
        await quizService.saveAnswer(attemptId, parseInt(qId), optIds);
      }
      
      const response = await quizService.submitAttempt(attemptId);
      setSubmitting(false);
      
      if (response && response.result) {
        onFinished(response.result.attemptId || attemptId);
        return true;
      }
    } catch (err) {
      console.error("Submission failed", err);
      alert("An error occurred during submission. Please try again.");
    } finally {
      setSubmitting(false);
    }
    return false;
  };

  return {
    quiz,
    currentQuestion,
    setCurrentQuestion,
    answers,
    visited,
    reviewLater,
    toggleReviewLater,
    timeLeft,
    loading,
    submitting,
    handleOptionClick,
    handleNext,
    handlePrevious,
    triggerSubmit,
  };
}

export default useQuiz;