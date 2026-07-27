import prisma from "../config/db.js";

// POST /api/attempts/start (Starts a new attempt or resumes an active one)
export const startAttempt = async (req, res, next) => {
  try {
    const { quizId } = req.body;
    const employeeId = req.user.id;

    if (!quizId) {
      return res.status(400).json({ success: false, message: "Quiz ID is required." });
    }

    // 1. Check if they have an active (ongoing) attempt
    const activeAttempt = await prisma.quizAttempt.findFirst({
      where: {
        quizId: parseInt(quizId),
        employeeId,
        completedAt: null
      },
      include: {
        answers: true
      }
    });

    if (activeAttempt) {
      // Map answers array to { [questionId]: [optionId, ...] } for easy resume loader
      const answersMap = {};
      activeAttempt.answers.forEach((ans) => {
        if (!answersMap[ans.questionId]) {
          answersMap[ans.questionId] = [];
        }
        answersMap[ans.questionId].push(ans.selectedOptionId);
      });

      return res.status(200).json({
        message: "Resuming existing active attempt.",
        attempt: {
          id: activeAttempt.id,
          quizId: activeAttempt.quizId,
          startedAt: activeAttempt.startedAt,
          answers: answersMap
        }
      });
    }

    // 2. Check for duplicate submissions (if quiz is already completed)
    const completedAttempt = await prisma.quizAttempt.findFirst({
      where: {
        quizId: parseInt(quizId),
        employeeId,
        completedAt: { not: null }
      }
    });

    if (completedAttempt) {
      return res.status(400).json({
        success: false,
        message: "You have already completed this quiz. Duplicate submissions are not permitted."
      });
    }

    // 3. Start a new attempt
    const newAttempt = await prisma.quizAttempt.create({
      data: {
        quizId: parseInt(quizId),
        employeeId
      }
    });

    return res.status(201).json({
      success: true,
      message: "Quiz attempt started successfully.",
      attempt: {
        id: newAttempt.id,
        quizId: newAttempt.quizId,
        startedAt: newAttempt.startedAt,
        answers: {}
      }
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/attempts/save (Save / sync selected answers in real-time)
export const saveAnswer = async (req, res, next) => {
  try {
    const { attemptId, questionId, selectedOptionIds } = req.body;
    const employeeId = req.user.id;

    if (!attemptId || !questionId) {
      return res.status(400).json({ success: false, message: "Attempt ID and Question ID are required." });
    }

    // Verify ownership of the active attempt
    const attempt = await prisma.quizAttempt.findFirst({
      where: {
        id: parseInt(attemptId),
        employeeId,
        completedAt: null
      }
    });

    if (!attempt) {
      return res.status(403).json({ success: false, message: "Attempt is completed or unauthorized." });
    }

    // Overwrite previous selections using a transaction
    await prisma.$transaction(async (tx) => {
      // Delete existing answers for this question in this attempt
      await tx.employeeAnswer.deleteMany({
        where: {
          attemptId: parseInt(attemptId),
          questionId: parseInt(questionId)
        }
      });

      // Write new selections (if any were checked)
      if (selectedOptionIds && selectedOptionIds.length > 0) {
        await tx.employeeAnswer.createMany({
          data: selectedOptionIds.map((optId) => ({
            attemptId: parseInt(attemptId),
            questionId: parseInt(questionId),
            selectedOptionId: parseInt(optId)
          }))
        });
      }
    });

    return res.status(200).json({ success: true, message: "Answer synchronized successfully." });
  } catch (err) {
    next(err);
  }
};

// POST /api/attempts/submit (Submits and evaluates scores)
export const submitAttempt = async (req, res, next) => {
  try {
    const { attemptId } = req.body;
    const employeeId = req.user.id;

    if (!attemptId) {
      return res.status(400).json({ success: false, message: "Attempt ID is required." });
    }

    // 1. Retrieve the active attempt and the quiz details
    const attempt = await prisma.quizAttempt.findFirst({
      where: {
        id: parseInt(attemptId),
        employeeId,
        completedAt: null
      },
      include: {
        quiz: {
          include: {
            questions: {
              include: {
                options: true
              }
            }
          }
        },
        answers: true
      }
    });

    if (!attempt) {
      return res.status(404).json({ success: false, message: "Active attempt session not found." });
    }

    const quiz = attempt.quiz;
    const questions = quiz.questions;
    const userAnswers = attempt.answers;

    // 2. Perform score evaluation
    let correctAnswersCount = 0;

    questions.forEach((question) => {
      // Find option IDs selected by the employee for this question
      const selectedOptionIds = userAnswers
        .filter((ans) => ans.questionId === question.id)
        .map((ans) => ans.selectedOptionId);

      // Find all correct option IDs for this question
      const correctOptionIds = question.options
        .filter((opt) => opt.isCorrect)
        .map((opt) => opt.id);

      if (question.type === "SINGLE_CHOICE") {
        // Must match exactly the correct option, and only one selected
        if (selectedOptionIds.length === 1 && correctOptionIds.includes(selectedOptionIds[0])) {
          correctAnswersCount++;
        }
      } else {
        // MULTIPLE_CHOICE: All correct options selected, and no incorrect options selected
        const allCorrectSelected = correctOptionIds.every((id) => selectedOptionIds.includes(id));
        const noExtraSelected = selectedOptionIds.every((id) => correctOptionIds.includes(id));

        if (allCorrectSelected && noExtraSelected && correctOptionIds.length > 0) {
          correctAnswersCount++;
        }
      }
    });

    const totalQuestions = questions.length;
    const wrongAnswersCount = totalQuestions - correctAnswersCount;
    
    // Percentage calculation
    const percentage = totalQuestions > 0 ? parseFloat(((correctAnswersCount / totalQuestions) * 100).toFixed(2)) : 0;
    const passed = percentage >= quiz.passingScore;

    // Calculate time taken (in seconds), capped at quiz duration minutes
    const now = new Date();
    const elapsedSeconds = Math.floor((now - new Date(attempt.startedAt)) / 1000);
    const timeLimitSeconds = quiz.duration * 60;
    const timeTaken = Math.min(elapsedSeconds, timeLimitSeconds);

    // 3. Write results and close the attempt in a transaction
    const finalResult = await prisma.$transaction(async (tx) => {
      // Update attempt columns
      await tx.quizAttempt.update({
        where: { id: attempt.id },
        data: {
          completedAt: now,
          score: parseFloat(correctAnswersCount),
          percentage,
          passed,
          timeTaken
        }
      });

      // Create result record
      return await tx.result.create({
        data: {
          attemptId: attempt.id,
          score: parseFloat(correctAnswersCount),
          totalQuestions,
          correctAnswers: correctAnswersCount,
          wrongAnswers: wrongAnswersCount,
          timeTaken,
          passed
        }
      });
    });

    return res.status(200).json({
      success: true,
      message: "Quiz submitted and evaluated successfully.",
      result: {
        attemptId: finalResult.attemptId,
        quizId: quiz.id,
        quizTitle: quiz.title,
        score: finalResult.score,
        totalQuestions: finalResult.totalQuestions,
        correctAnswers: finalResult.correctAnswers,
        wrongAnswers: finalResult.wrongAnswers,
        timeTaken: finalResult.timeTaken,
        passed: finalResult.passed,
        percentage,
        completedAt: finalResult.createdAt
      }
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/attempts (Get completed attempts history for the logged-in employee)
export const getAttemptsHistory = async (req, res, next) => {
  try {
    const employeeId = req.user.id;

    const attempts = await prisma.quizAttempt.findMany({
      where: {
        employeeId,
        completedAt: { not: null }
      },
      include: {
        quiz: true
      },
      orderBy: { completedAt: "desc" }
    });

    // Map to a clean response
    const mapped = attempts.map((a) => ({
      id: a.id,
      quizId: a.quizId,
      quizTitle: a.quiz.title,
      startedAt: a.startedAt,
      completedAt: a.completedAt,
      score: a.score,
      totalQuestions: a.quiz.duration, // Note: We can fetch count or store direct
      // Let's query result to be 100% accurate
      percentage: a.percentage,
      passed: a.passed,
      timeTaken: a.timeTaken
    }));

    // Wait, let's fetch matching results count correctly
    const results = await prisma.result.findMany({
      where: {
        attempt: { employeeId }
      }
    });

    const enriched = attempts.map((a) => {
      const resVal = results.find((r) => r.attemptId === a.id);
      return {
        id: a.id,
        quizId: a.quizId,
        quizTitle: a.quiz.title,
        startedAt: a.startedAt,
        completedAt: a.completedAt,
        score: resVal ? resVal.score : a.score,
        totalQuestions: resVal ? resVal.totalQuestions : 0,
        percentage: a.percentage,
        passed: a.passed,
        timeTaken: a.timeTaken
      };
    });

    return res.status(200).json(enriched);
  } catch (err) {
    next(err);
  }
};

// GET /api/results/:attemptId (Get detailed attempt result)
export const getResultDetails = async (req, res, next) => {
  try {
    const { attemptId } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    const query = {
      id: parseInt(attemptId)
    };

    // If employee, restrict to their own attempt
    if (userRole === "EMPLOYEE") {
      query.employeeId = userId;
    }

    const attempt = await prisma.quizAttempt.findFirst({
      where: query,
      include: {
        quiz: true,
        result: true
      }
    });

    if (!attempt || !attempt.result) {
      return res.status(404).json({ success: false, message: "Quiz result not found." });
    }

    return res.status(200).json({
      attemptId: attempt.id,
      quizId: attempt.quizId,
      quizTitle: attempt.quiz.title,
      score: attempt.result.score,
      totalQuestions: attempt.result.totalQuestions,
      correctAnswers: attempt.result.correctAnswers,
      wrongAnswers: attempt.result.wrongAnswers,
      timeTaken: attempt.result.timeTaken,
      passed: attempt.result.passed,
      percentage: attempt.percentage,
      completedAt: attempt.result.createdAt
    });
  } catch (err) {
    next(err);
  }
};
