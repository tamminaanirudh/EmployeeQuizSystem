import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../components/common/Header";
import { quizService } from "../../services/quizService";
import { 
  Users, 
  BookOpen, 
  Activity, 
  CheckSquare, 
  Plus, 
  Edit, 
  Trash2, 
  Clock, 
  Check, 
  X,
  TrendingUp,
  Settings
} from "lucide-react";

function AdminDashboard() {
  const [quizzes, setQuizzes] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const fetchedQuizzes = await quizService.getAdminQuizzes();
      const fetchedAttempts = await quizService.getAttempts();
      setQuizzes(fetchedQuizzes);
      setAttempts(fetchedAttempts);
    } catch (err) {
      console.error("Error loading admin dashboard details", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleDeleteQuiz = async (quizId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this quiz? This action is permanent and will remove all associated questions and attempts."
    );
    if (!confirmDelete) return;

    try {
      await quizService.deleteQuiz(quizId);
      alert("Quiz deleted successfully.");
      fetchAdminData(); // Refresh list
    } catch (err) {
      alert("Failed to delete quiz.");
    }
  };

  const handleEditQuiz = (quizId) => {
    navigate("/admin/create", { state: { quizId } });
  };

  // Metrics
  const totalEmployees = 2; // Mock employees (John & Jane)
  const totalQuizzes = quizzes.length;
  const activeQuizzes = quizzes.filter(q => q.isPublished).length;
  const totalAttempts = attempts.length;

  // Render Skeleton
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white">
        <Header title="Admin Dashboard" />
        <div className="mx-auto max-w-7xl px-6 py-12">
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

  // Calculate chart distributions
  const passes = attempts.filter(a => a.passed).length;
  const fails = totalAttempts - passes;
  const passPercent = totalAttempts > 0 ? (passes / totalAttempts) * 100 : 0;
  const failPercent = totalAttempts > 0 ? (fails / totalAttempts) * 100 : 0;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans pb-12">
      <Header title="Admin Control Center" />

      <main className="mx-auto max-w-7xl px-6 py-10">
        
        {/* Dashboard Header */}
        <div className="mb-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Operational Statistics
            </h2>
            <p className="text-sm text-slate-400">
              Manage certifications, build compliance quizzes, and monitor user attempt metrics.
            </p>
          </div>
          <div>
            <button
              onClick={() => navigate("/admin/create")}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-bold text-white shadow-lg shadow-blue-500/20 hover:bg-blue-500 transition duration-200"
            >
              <Plus className="h-4.5 w-4.5" />
              <span>Create New Quiz</span>
            </button>
          </div>
        </div>

        {/* Operational Statistics Metrics Grid */}
        <div className="mb-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {/* Card 1 */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/30 p-6 shadow-md">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-semibold text-slate-400">Total Employees</span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                <Users className="h-5 w-5" />
              </div>
            </div>
            <p className="text-3xl font-extrabold text-white">{totalEmployees}</p>
            <p className="text-xs text-slate-500 mt-1">KGD6 site staff members</p>
          </div>

          {/* Card 2 */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/30 p-6 shadow-md">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-semibold text-slate-400">Total Quizzes</span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
                <BookOpen className="h-5 w-5" />
              </div>
            </div>
            <p className="text-3xl font-extrabold text-white">{totalQuizzes}</p>
            <p className="text-xs text-slate-500 mt-1">Drafts and published modules</p>
          </div>

          {/* Card 3 */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/30 p-6 shadow-md">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-semibold text-slate-400">Active Quizzes</span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400">
                <Activity className="h-5 w-5" />
              </div>
            </div>
            <p className="text-3xl font-extrabold text-white">{activeQuizzes}</p>
            <p className="text-xs text-slate-500 mt-1">Visible on employee portal</p>
          </div>

          {/* Card 4 */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/30 p-6 shadow-md">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-semibold text-slate-400">Quiz Attempts</span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10 text-purple-400">
                <CheckSquare className="h-5 w-5" />
              </div>
            </div>
            <p className="text-3xl font-extrabold text-white">{totalAttempts}</p>
            <p className="text-xs text-slate-500 mt-1">Completed compliance reviews</p>
          </div>
        </div>

        {/* Charts & Analytical Performance */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          
          {/* Main List: Manage Quizzes */}
          <section className="lg:col-span-2">
            <h3 className="text-xl font-bold tracking-tight text-white mb-6 flex items-center gap-2">
              <Settings className="h-5 w-5 text-blue-500" /> Manage Quizzes
            </h3>

            <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/30">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-900/60 text-xs font-semibold uppercase tracking-wider text-slate-400">
                      <th className="px-6 py-4">Quiz Title</th>
                      <th className="px-6 py-4">Duration</th>
                      <th className="px-6 py-4">Passing Rate</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-sm">
                    {quizzes.map((quiz) => (
                      <tr key={quiz.id} className="hover:bg-slate-900/40 transition">
                        <td className="px-6 py-4 font-bold text-white">
                          <div>
                            <span>{quiz.title}</span>
                            <span className="block text-xs font-medium text-slate-500 mt-1">
                              {quiz.questionsCount || (quiz.questions ? quiz.questions.length : 0)} Questions
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 font-semibold text-slate-300">
                          {quiz.duration} mins
                        </td>
                        <td className="px-6 py-4 text-slate-300">
                          Min {quiz.passingScore}%
                        </td>
                        <td className="px-6 py-4">
                          {quiz.isPublished ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-400">
                              Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-500">
                              Draft
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-right space-x-2">
                          <button
                            onClick={() => handleEditQuiz(quiz.id)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-slate-850 hover:bg-slate-800 text-blue-500 hover:text-blue-400 transition"
                            title="Edit Quiz"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteQuiz(quiz.id)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-slate-850 hover:bg-slate-850 hover:border-red-500/30 text-red-500 hover:text-red-400 transition"
                            title="Delete Quiz"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* Right Column: Performance Analysis Chart */}
          <section className="flex flex-col justify-between">
            <div>
              <h3 className="text-xl font-bold tracking-tight text-white mb-6 flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-indigo-500" /> Compliance Ratios
              </h3>

              {totalAttempts === 0 ? (
                <div className="rounded-2xl border border-slate-800 bg-slate-900/20 p-8 text-center text-xs text-slate-500 flex-grow flex items-center justify-center">
                  No certification attempts logged yet.
                </div>
              ) : (
                <div className="rounded-2xl border border-slate-800 bg-slate-900/30 p-6 backdrop-blur-sm shadow-xl flex-grow space-y-6">
                  <div className="text-center">
                    <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Pass Ratio</p>
                    <p className="text-4xl font-black text-white">{passPercent.toFixed(0)}%</p>
                  </div>

                  {/* SVG Bar Chart */}
                  <div className="relative h-48 w-full border-b border-l border-slate-800 flex items-end justify-around px-4 pt-6">
                    {/* Pass Bar */}
                    <div className="w-16 flex flex-col items-center gap-2">
                      <span className="text-xs font-bold text-emerald-400">{passes}</span>
                      <div 
                        className="w-full bg-gradient-to-t from-emerald-600 to-emerald-500 rounded-t-lg transition-all duration-500"
                        style={{ height: `${Math.max(passPercent * 1.2, 8)}px` }}
                      ></div>
                      <span className="text-2xs font-bold uppercase tracking-wider text-slate-500">Pass</span>
                    </div>

                    {/* Fail Bar */}
                    <div className="w-16 flex flex-col items-center gap-2">
                      <span className="text-xs font-bold text-red-400">{fails}</span>
                      <div 
                        className="w-full bg-gradient-to-t from-red-600 to-red-500 rounded-t-lg transition-all duration-500"
                        style={{ height: `${Math.max(failPercent * 1.2, 8)}px` }}
                      ></div>
                      <span className="text-2xs font-bold uppercase tracking-wider text-slate-500">Fail</span>
                    </div>
                  </div>

                  <div className="text-2xs text-slate-500 font-semibold leading-relaxed">
                    * Displays overall metrics based on compliance verification rules. Pass represents score % &ge; passing threshold.
                  </div>
                </div>
              )}
            </div>
          </section>

        </div>

        {/* Recent Activity Table */}
        <section>
          <h3 className="text-xl font-bold tracking-tight text-white mb-6 flex items-center gap-2">
            <Activity className="h-5 w-5 text-purple-500" /> Recent Employee Submissions
          </h3>

          {attempts.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/20 p-8 text-center text-slate-500">
              No employee submissions recorded.
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/30">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-900/60 text-xs font-semibold uppercase tracking-wider text-slate-400">
                      <th className="px-6 py-4">Employee</th>
                      <th className="px-6 py-4">Quiz Name</th>
                      <th className="px-6 py-4">Score</th>
                      <th className="px-6 py-4">Percentage</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Time Taken</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-sm">
                    {attempts.map((attempt) => (
                      <tr key={attempt.id} className="hover:bg-slate-900/40 transition">
                        <td className="px-6 py-4 font-bold text-white">
                          {/* In offline mock we don't store individual employee names in attempts, let's fall back gracefully */}
                          {attempt.employeeName || "John Doe (Mock)"}
                          <span className="text-xs text-slate-500 font-medium block mt-0.5">
                            {attempt.employeeId || "EMP101"}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-300">
                          {attempt.quizTitle}
                        </td>
                        <td className="px-6 py-4 font-semibold text-white">
                          {attempt.score}/{attempt.totalQuestions}
                        </td>
                        <td className="px-6 py-4 text-slate-300 font-mono">
                          {attempt.percentage?.toFixed(1)}%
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
                        <td className="px-6 py-4 text-slate-400 text-xs font-semibold">
                          {Math.floor(attempt.timeTaken / 60)}m {attempt.timeTaken % 60}s
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>

      </main>
    </div>
  );
}

export default AdminDashboard;