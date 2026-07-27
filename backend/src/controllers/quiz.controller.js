import prisma from "../config/db.js";

// GET /api/quizzes (Employees view of published quizzes, hiding correct answer flags)
export const getQuizzes = async (req, res, next) => {
  try {
    const quizzes = await prisma.quiz.findMany({
      where: { isPublished: true },
      include: {
        questions: {
          orderBy: { order: "asc" },
          include: {
            options: {
              select: {
                id: true,
                text: true,
                questionId: true
                // Note: isCorrect is EXCLUDED to prevent client cheating
              }
            }
          }
        }
      }
    });

    // Map to include question counts
    const mapped = quizzes.map((q) => ({
      id: q.id,
      title: q.title,
      description: q.description,
      duration: q.duration,
      passingScore: q.passingScore,
      isPublished: q.isPublished,
      questionsCount: q.questions.length,
      questions: q.questions
    }));

    return res.status(200).json(mapped);
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/quizzes (Admin view - returns draft state and correct flags)
export const getAdminQuizzes = async (req, res, next) => {
  try {
    const quizzes = await prisma.quiz.findMany({
      include: {
        questions: {
          orderBy: { order: "asc" },
          include: {
            options: true // Includes isCorrect flag for builder
          }
        }
      }
    });

    return res.status(200).json(quizzes);
  } catch (err) {
    next(err);
  }
};

// POST /api/admin/quizzes (Create Quiz with nested questions & options)
export const createQuiz = async (req, res, next) => {
  try {
    const { title, description, duration, passingScore, isPublished, questions } = req.body;

    if (!title || !duration) {
      return res.status(400).json({ success: false, message: "Title and duration are required." });
    }

    const quiz = await prisma.quiz.create({
      data: {
        title,
        description,
        duration,
        passingScore: passingScore || 60,
        isPublished: isPublished || false,
        questions: {
          create: (questions || []).map((q, qIdx) => ({
            text: q.text,
            type: q.type || "SINGLE_CHOICE",
            order: q.order || qIdx + 1,
            options: {
              create: (q.options || []).map((o) => ({
                text: o.text,
                isCorrect: o.isCorrect || false
              }))
            }
          }))
        }
      },
      include: {
        questions: {
          include: {
            options: true
          }
        }
      }
    });

    return res.status(201).json({ success: true, quiz });
  } catch (err) {
    next(err);
  }
};

// PUT /api/admin/quizzes/:id (Update Quiz, replacing questions/options nestedly)
export const updateQuiz = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, duration, passingScore, isPublished, questions } = req.body;

    const quizId = parseInt(id);

    // Verify quiz exists
    const existing = await prisma.quiz.findUnique({ where: { id: quizId } });
    if (!existing) {
      return res.status(404).json({ success: false, message: "Quiz not found." });
    }

    // Use transaction to delete older child elements and update in one block
    const updatedQuiz = await prisma.$transaction(async (tx) => {
      // 1. Delete all existing questions (cascade deletes options naturally)
      await tx.question.deleteMany({ where: { quizId } });

      // 2. Update Quiz base fields and re-create questions/options
      return await tx.quiz.update({
        where: { id: quizId },
        data: {
          title,
          description,
          duration,
          passingScore: passingScore || 60,
          isPublished: isPublished || false,
          questions: {
            create: (questions || []).map((q, qIdx) => ({
              text: q.text,
              type: q.type || "SINGLE_CHOICE",
              order: q.order || qIdx + 1,
              options: {
                create: (q.options || []).map((o) => ({
                  text: o.text,
                  isCorrect: o.isCorrect || false
                }))
              }
            }))
          }
        },
        include: {
          questions: {
            include: {
              options: true
            }
          }
        }
      });
    });

    return res.status(200).json({ success: true, quiz: updatedQuiz });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/admin/quizzes/:id (Delete Quiz)
export const deleteQuiz = async (req, res, next) => {
  try {
    const { id } = req.params;
    const quizId = parseInt(id);

    const existing = await prisma.quiz.findUnique({ where: { id: quizId } });
    if (!existing) {
      return res.status(404).json({ success: false, message: "Quiz not found." });
    }

    await prisma.quiz.delete({ where: { id: quizId } });
    return res.status(200).json({ success: true, message: "Quiz deleted successfully." });
  } catch (err) {
    next(err);
  }
};
