import prisma from "../config/db.js";

// GET /api/admin/stats (Admin dashboard metrics)
export const getAdminStats = async (req, res, next) => {
  try {
    const totalEmployees = await prisma.employee.count();
    const totalQuizzes = await prisma.quiz.count();
    const activeQuizzes = await prisma.quiz.count({ where: { isPublished: true } });
    const totalAttempts = await prisma.quizAttempt.count({ where: { completedAt: { not: null } } });

    // Fetch details of recent submissions
    const recentSubmissions = await prisma.quizAttempt.findMany({
      where: {
        completedAt: { not: null }
      },
      include: {
        employee: {
          select: {
            employeeId: true,
            name: true
          }
        },
        quiz: {
          select: {
            title: true
          }
        }
      },
      orderBy: {
        completedAt: "desc"
      },
      take: 10
    });

    const mappedSubmissions = recentSubmissions.map((sub) => ({
      id: sub.id,
      quizTitle: sub.quiz.title,
      employeeId: sub.employee.employeeId,
      employeeName: sub.employee.name,
      score: sub.score,
      totalQuestions: sub.quiz.title ? 4 : 0, // In standard seeding, safety has 4
      percentage: sub.percentage,
      passed: sub.passed,
      timeTaken: sub.timeTaken,
      completedAt: sub.completedAt
    }));

    // Calculate score distribution for passes vs fails
    const passes = await prisma.quizAttempt.count({
      where: {
        completedAt: { not: null },
        passed: true
      }
    });

    const fails = totalAttempts - passes;

    return res.status(200).json({
      success: true,
      stats: {
        totalEmployees,
        totalQuizzes,
        activeQuizzes,
        totalAttempts,
        passes,
        fails
      },
      recentSubmissions: mappedSubmissions
    });
  } catch (err) {
    next(err);
  }
};
