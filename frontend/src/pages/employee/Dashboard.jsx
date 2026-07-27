import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../components/common/Header";
import { quizService } from "../../services/quizService";
import { useAuth } from "../../context/AuthContext";
import { 
  BookOpen, 
  CheckCircle2, 
  Award, 
  Hourglass, 
  ChevronRight, 
  Clock, 
  Play, 
  Check, 
  X, 
  Calendar,
  Zap
} from "lucide-react";

function Dashboard() {
  const [quizzes, setQuizzes] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const fetchedQuizzes = await quizService.getQuizzes();
        const fetchedAttempts = await quizService.getAttempts();
        setQuizzes(fetchedQuizzes);
        setAttempts(fetchedAttempts);
      } catch (err) {
        console.error("Error loading dashboard data", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const handleStartQuiz = async (quizId) => {
    const confirmStart = window.confirm(
      "Are you ready to start this quiz? The timer will begin immediately and you cannot pause it."
    );
    if (!confirmStart) return;

    try {
      const response = await quizService.startAttempt(quizId);
      if (response && response.attempt) {
        navigate("/quiz", { state: { attemptId: response.attempt.id, quizId } });
      }
    } catch (err) {
      alert("Failed to start the quiz. Please try again.");
    }
  };

  // Calculations for stats
  const completedCount = attempts.length;
  const availableCount = quizzes.filter(q => q.isPublished && !attempts.some(a => a.quizId === q.id)).length;
  const avgScore = completedCount > 0 
    ? (attempts.reduce((sum, a) => sum + (a.percentage || 0), 0) / completedCount).toFixed(1)
    : 0;
  const passRate = completedCount > 0
    ? ((attempts.filter(a => a.passed).length / completedCount) * 100).toFixed(0)
    : 0;

  // Filter quizzes
  const activeAvailableQuizzes = quizzes.filter(
    q => q.isPublished && !attempts.some(a => a.quizId === q.id)
  );

  const upcomingQuizzes = quizzes.filter(q => !q.isPublished);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white">
        <Header title="Employee Dashboard" />
        <div className="mx-auto max-w-7xl px-6 py-12">
          {/* Skeleton Loaders */}
          <div className="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/40"></div>
            ))}
          </div>
          <div className="h-96 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/40"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-blue-600 selection:text-white">
      <Header title="Employee Portal" />

      <main className="mx-auto max-w-7xl px-6 py-10">
        
        {/* Welcome Section */}
        <div className="mb-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Welcome back, {user?.name}
            </h2>
            <p className="text-sm text-slate-400">
              Access your training quizzes, review performance metrics, and build compliance scores.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-blue-500/10 border border-blue-500/20 px-4 py-2.5 text-sm font-semibold text-blue-400">
            <Zap className="h-4 w-4" /> KGD6 Active Account
          </div>
        </div>

        {/* Statistics Grid */}
        <div className="mb-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {/* Card 1 */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/30 p-6 backdrop-blur-sm shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-semibold text-slate-400">Available Quizzes</span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                <BookOpen className="h-5 w-5" />
              </div>
            </div>
            <p className="text-3xl font-extrabold text-white">{availableCount}</p>
            <p className="text-xs text-slate-500 mt-1">Pending compliance check</p>
          </div>

          {/* Card 2 */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/30 p-6 backdrop-blur-sm shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-semibold text-slate-400">Completed Quizzes</span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                <CheckCircle2 className="h-5 w-5" />
              </div>
            </div>
            <p className="text-3xl font-extrabold text-white">{completedCount}</p>
            <p className="text-xs text-slate-500 mt-1">Evaluated quiz attempts</p>
          </div>

          {/* Card 3 */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/30 p-6 backdrop-blur-sm shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-semibold text-slate-400">Average Score</span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
                <Award className="h-5 w-5" />
              </div>
            </div>
            <p className="text-3xl font-extrabold text-white">{avgScore}%</p>
            <p className="text-xs text-slate-500 mt-1">Target threshold: 60%</p>
          </div>

          {/* Card 4 */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/30 p-6 backdrop-blur-sm shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-semibold text-slate-400">Passing Rate</span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10 text-purple-400">
                <Hourglass className="h-5 w-5" />
              </div>
            </div>
            <p className="text-3xl font-extrabold text-white">{passRate}%</p>
            <p className="text-xs text-slate-500 mt-1">Passing validation success</p>
          </div>
        </div>

        {/* Available Quizzes Section */}
        <section className="mb-12">
          <h3 className="text-xl font-bold tracking-tight text-white mb-6 flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-blue-500" /> Available Quizzes
          </h3>

          {activeAvailableQuizzes.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/20 p-8 text-center text-slate-500">
              No new quizzes available right now. You are fully up to date!
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {activeAvailableQuizzes.map((quiz) => (
                <div 
                  key={quiz.id} 
                  className="group flex flex-col justify-between rounded-2xl border border-slate-800 hover:border-slate-700 bg-slate-900/40 p-6 transition duration-200 hover:-translate-y-0.5 shadow-lg"
                >
                  <div>
                    <h4 className="text-lg font-bold text-white mb-2 group-hover:text-blue-400 transition">
                      {quiz.title}
                    </h4>
                    <p className="text-sm text-slate-400 line-clamp-3 mb-4">
                      {quiz.description || "Refresher quiz to ensure site safety guidelines and compliance standard criteria."}
                    </p>
                  </div>
                  <div className="border-t border-slate-800 pt-4 mt-2">
                    <div className="flex items-center justify-between text-xs text-slate-400 font-semibold mb-4">
                      <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-blue-500" /> {quiz.duration} Mins</span>
                      <span className="flex items-center gap-1.5"><BookOpen className="h-3.5 w-3.5 text-blue-500" /> {quiz.questionsCount || (quiz.questions ? quiz.questions.length : 0)} Questions</span>
                    </div>
                    <button
                      onClick={() => handleStartQuiz(quiz.id)}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white hover:bg-blue-500 shadow-lg shadow-blue-500/10 transition duration-200"
                    >
                      <Play className="h-4 w-4 fill-white" /> Start Attempt
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* History and Upcoming Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Quiz Attempts History */}
          <section className="lg:col-span-2">
            <h3 className="text-xl font-bold tracking-tight text-white mb-6 flex items-center gap-2">
              <Award className="h-5 w-5 text-emerald-500" /> Attempt & Score History
            </h3>

            {attempts.length === 0 ? (
              <div className="rounded-2xl border border-slate-800 bg-slate-900/20 p-8 text-center text-slate-500">
                You haven't completed any quizzes yet.
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/30">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 bg-slate-900/60 text-xs font-semibold uppercase tracking-wider text-slate-400">
                        <th className="px-6 py-4">Quiz Name</th>
                        <th className="px-6 py-4">Score</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4">Date</th>
                        <th className="px-6 py-4"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 text-sm">
                      {attempts.map((attempt) => (
                        <tr key={attempt.id} className="hover:bg-slate-900/40 transition">
                          <td className="px-6 py-4 font-bold text-white">
                            {attempt.quizTitle}
                          </td>
                          <td className="px-6 py-4">
                            <span className="font-semibold text-white">
                              {attempt.score}/{attempt.totalQuestions}
                            </span>
                            <span className="text-xs text-slate-400 block mt-0.5">
                              ({attempt.percentage?.toFixed(0)}%)
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            {attempt.passed ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-400">
                                <Check className="h-3 w-3 stroke-[3]" /> Pass
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full bg-red-500/10 px-2.5 py-1 text-xs font-semibold text-red-400">
                                <X className="h-3 w-3 stroke-[3]" /> Fail
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-xs text-slate-400">
                            {new Date(attempt.completedAt || attempt.startedAt).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button
                              onClick={() => navigate(`/result?attemptId=${attempt.id}`)}
                              className="text-blue-500 hover:text-blue-400 font-bold flex items-center gap-1 text-xs justify-end"
                            >
                              Review <ChevronRight className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>

          {/* Upcoming / Draft Quizzes */}
          <section>
            <h3 className="text-xl font-bold tracking-tight text-white mb-6 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-indigo-500" /> Upcoming Refreshers
            </h3>

            {upcomingQuizzes.length === 0 ? (
              <div className="rounded-2xl border border-slate-800 bg-slate-900/20 p-6 text-center text-xs text-slate-500">
                No upcoming quizzes scheduled.
              </div>
            ) : (
              <div className="space-y-4">
                {upcomingQuizzes.map((quiz) => (
                  <div key={quiz.id} className="rounded-2xl border border-slate-900 bg-slate-900/20 p-5 shadow-sm">
                    <h4 className="font-bold text-white mb-1">{quiz.title}</h4>
                    <p className="text-xs text-slate-400 mb-3">{quiz.description || "Compliance checks and standard protocols."}</p>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 font-semibold">
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {quiz.duration} mins</span>
                      <span className="rounded bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 text-indigo-400 text-[10px] uppercase tracking-wider">Scheduled</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

        </div>

      </main>
    </div>
  );
}

export default Dashboard;