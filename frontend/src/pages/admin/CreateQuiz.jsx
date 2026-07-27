import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Header from "../../components/common/Header";
import { quizService } from "../../services/quizService";
import { 
  Plus, 
  Trash2, 
  Copy, 
  ArrowUp, 
  ArrowDown, 
  Check, 
  Save, 
  X,
  PlusCircle,
  HelpCircle,
  Settings
} from "lucide-react";

function CreateQuiz() {
  const location = useLocation();
  const navigate = useNavigate();
  const quizId = location.state?.quizId;

  // Quiz Form States
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState(10); // in minutes
  const [passingScore, setPassingScore] = useState(60); // default passing score %
  const [isPublished, setIsPublished] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);

  // Load existing quiz for editing if quizId is provided
  useEffect(() => {
    if (quizId) {
      const loadQuiz = async () => {
        try {
          setLoading(true);
          const fetchedQuizzes = await quizService.getAdminQuizzes();
          const quiz = fetchedQuizzes.find(q => q.id === parseInt(quizId));
          if (quiz) {
            setTitle(quiz.title || "");
            setDescription(quiz.description || "");
            setDuration(quiz.duration || 10);
            setPassingScore(quiz.passingScore || 60);
            setIsPublished(quiz.isPublished || false);
            
            // Format questions and options to be builder-compatible
            const formattedQuestions = (quiz.questions || []).map(q => ({
              id: q.id,
              text: q.text,
              type: q.type || "SINGLE_CHOICE",
              options: (q.options || []).map(o => ({
                id: o.id,
                text: o.text,
                isCorrect: o.isCorrect || false
              }))
            }));
            setQuestions(formattedQuestions);
          }
        } catch (err) {
          console.error("Failed to load quiz details for edit", err);
          alert("Error loading quiz data.");
        } finally {
          setLoading(false);
        }
      };
      loadQuiz();
    } else {
      // Create mode - start with one blank question
      addQuestion();
    }
  }, [quizId]);

  // Add a blank question
  const addQuestion = () => {
    const newQuestion = {
      id: "temp_" + Date.now(),
      text: "",
      type: "SINGLE_CHOICE",
      options: [
        { id: "temp_opt_" + Date.now() + "_1", text: "", isCorrect: false },
        { id: "temp_opt_" + Date.now() + "_2", text: "", isCorrect: false },
      ]
    };
    setQuestions([...questions, newQuestion]);
  };

  // Remove a question
  const removeQuestion = (qIndex) => {
    if (questions.length === 1) {
      alert("A quiz must contain at least one question.");
      return;
    }
    const updated = questions.filter((_, idx) => idx !== qIndex);
    setQuestions(updated);
  };

  // Duplicate a question
  const duplicateQuestion = (qIndex) => {
    const target = questions[qIndex];
    const duplicated = {
      ...target,
      id: "temp_" + Date.now() + "_" + Math.random(),
      text: target.text ? `${target.text} (Copy)` : "",
      options: target.options.map(o => ({
        ...o,
        id: "temp_opt_" + Date.now() + "_" + Math.random(),
        isCorrect: o.isCorrect
      }))
    };
    
    const updated = [...questions];
    updated.splice(qIndex + 1, 0, duplicated);
    setQuestions(updated);
  };

  // Reorder questions
  const moveQuestion = (qIndex, direction) => {
    if (direction === "up" && qIndex === 0) return;
    if (direction === "down" && qIndex === questions.length - 1) return;

    const targetIdx = direction === "up" ? qIndex - 1 : qIndex + 1;
    const updated = [...questions];
    const temp = updated[qIndex];
    updated[qIndex] = updated[targetIdx];
    updated[targetIdx] = temp;
    setQuestions(updated);
  };

  // Update question field
  const updateQuestionField = (qIndex, field, value) => {
    const updated = [...questions];
    updated[qIndex][field] = value;
    
    // Reset options isCorrect flags if switching type to SINGLE_CHOICE
    if (field === "type" && value === "SINGLE_CHOICE") {
      updated[qIndex].options = updated[qIndex].options.map((opt, oIdx) => ({
        ...opt,
        isCorrect: oIdx === 0 // Make first correct default
      }));
    }
    setQuestions(updated);
  };

  // Add an option to a question
  const addOption = (qIndex) => {
    const updated = [...questions];
    const newOption = {
      id: "temp_opt_" + Date.now() + "_" + Math.random(),
      text: "",
      isCorrect: false
    };
    updated[qIndex].options.push(newOption);
    setQuestions(updated);
  };

  // Remove an option from a question
  const removeOption = (qIndex, oIndex) => {
    const updated = [...questions];
    if (updated[qIndex].options.length <= 2) {
      alert("A question must have at least 2 options.");
      return;
    }
    updated[qIndex].options.splice(oIndex, 1);
    setQuestions(updated);
  };

  // Update option text
  const updateOptionText = (qIndex, oIndex, value) => {
    const updated = [...questions];
    updated[qIndex].options[oIndex].text = value;
    setQuestions(updated);
  };

  // Mark option correct toggle
  const toggleOptionCorrect = (qIndex, oIndex) => {
    const updated = [...questions];
    const question = updated[qIndex];

    if (question.type === "SINGLE_CHOICE") {
      // Clear other corrects
      question.options = question.options.map((opt, idx) => ({
        ...opt,
        isCorrect: idx === oIndex
      }));
    } else {
      // Toggle for MULTIPLE_CHOICE
      question.options[oIndex].isCorrect = !question.options[oIndex].isCorrect;
    }
    setQuestions(updated);
  };

  // Validate and submit form
  const handleSaveQuiz = async () => {
    if (!title.trim()) {
      alert("Please enter a Quiz Title.");
      return;
    }
    if (duration <= 0) {
      alert("Please specify a valid Quiz Duration in minutes.");
      return;
    }

    // Validation checks
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.text.trim()) {
        alert(`Question #${i + 1} has empty text.`);
        return;
      }
      
      const filledOptions = q.options.filter(o => o.text.trim() !== "");
      if (filledOptions.length < 2) {
        alert(`Question #${i + 1} must have at least 2 filled options.`);
        return;
      }

      const hasCorrect = q.options.some(o => o.isCorrect);
      if (!hasCorrect) {
        alert(`Question #${i + 1} must have at least one correct option marked.`);
        return;
      }
    }

    // Build payload structure
    const payload = {
      title,
      description,
      duration: parseInt(duration),
      passingScore: parseInt(passingScore),
      isPublished,
      questions: questions.map((q, idx) => ({
        text: q.text,
        type: q.type,
        order: idx + 1,
        options: q.options.map(o => ({
          text: o.text,
          isCorrect: o.isCorrect
        }))
      }))
    };

    try {
      setLoading(true);
      if (quizId) {
        await quizService.updateQuiz(parseInt(quizId), payload);
        alert("Quiz updated successfully.");
      } else {
        await quizService.createQuiz(payload);
        alert("Quiz created successfully.");
      }
      navigate("/admin/dashboard");
    } catch (err) {
      alert("Failed to save quiz configurations.");
    } finally {
      setLoading(false);
    }
  };

  if (loading && questions.length === 0) {
    return (
      <div className="min-h-screen bg-slate-950 text-white">
        <Header title="Admin Portal" />
        <div className="flex h-screen items-center justify-center">
          <p className="text-slate-400">Loading quiz builder settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans pb-16">
      <Header title="Quiz Design Interface" />

      <main className="mx-auto max-w-4xl px-6 py-10">
        
        {/* Navigation / Control Banner */}
        <div className="mb-8 flex items-center justify-between border-b border-slate-900 pb-5">
          <div>
            <h2 className="text-2xl font-extrabold text-white tracking-tight sm:text-3xl">
              {quizId ? "Edit Compliance Quiz" : "Create Compliance Quiz"}
            </h2>
            <p className="text-sm text-slate-400">
              Configure parameters, write questions, and release certification updates.
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => navigate("/admin/dashboard")}
              className="flex items-center gap-2 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-900/40 px-4 py-2.5 text-xs font-bold text-slate-350 hover:text-white transition duration-200"
            >
              <X className="h-4 w-4" /> Cancel
            </button>
            <button
              onClick={handleSaveQuiz}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-blue-500/20 hover:bg-blue-500 transition duration-200"
            >
              <Save className="h-4 w-4" /> Save Quiz
            </button>
          </div>
        </div>

        {/* Section 1: General Quiz Meta Config */}
        <section className="mb-8 rounded-2xl border border-slate-850 bg-slate-900/30 p-6 backdrop-blur-sm shadow-xl">
          <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2 border-b border-slate-850 pb-3">
            <Settings className="h-5 w-5 text-blue-500" /> Module Configuration
          </h3>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-slate-300">Quiz Title</label>
              <input
                type="text"
                className="mt-1.5 block w-full rounded-xl border border-slate-800 bg-slate-950/80 px-4 py-3 text-white placeholder-slate-600 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition duration-200"
                placeholder="e.g. KGD6 Site Fire Safety Refresher"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-300">Description / Guidelines</label>
              <textarea
                rows="3"
                className="mt-1.5 block w-full rounded-xl border border-slate-800 bg-slate-950/80 px-4 py-3 text-white placeholder-slate-600 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition duration-200"
                placeholder="Describe rules, passing criteria, and details..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-bold text-slate-300">Duration (Minutes)</label>
                <input
                  type="number"
                  min="1"
                  className="mt-1.5 block w-full rounded-xl border border-slate-800 bg-slate-950/80 px-4 py-3 text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition duration-200 font-semibold"
                  value={duration}
                  onChange={(e) => setDuration(Math.max(1, parseInt(e.target.value) || 0))}
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-300">Passing Score (%)</label>
                <input
                  type="number"
                  min="10"
                  max="100"
                  className="mt-1.5 block w-full rounded-xl border border-slate-800 bg-slate-950/80 px-4 py-3 text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition duration-200 font-semibold"
                  value={passingScore}
                  onChange={(e) => setPassingScore(Math.min(100, Math.max(10, parseInt(e.target.value) || 0)))}
                />
              </div>

              <div className="flex items-center pt-8">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    className="h-5 w-5 rounded border-slate-800 bg-slate-950 text-blue-600 focus:ring-blue-500/50"
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                  />
                  <span className="text-sm font-bold text-slate-300 group-hover:text-white transition">Publish Immediately</span>
                </label>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Questions Editor */}
        <section className="space-y-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-indigo-500" /> Exam Questions
            </h3>
            
            <button
              onClick={addQuestion}
              className="flex items-center gap-1.5 rounded-xl bg-indigo-650 hover:bg-indigo-600 px-4.5 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-650/10 transition"
            >
              <PlusCircle className="h-4 w-4" /> Add Question
            </button>
          </div>

          {questions.map((question, qIdx) => (
            <div 
              key={question.id} 
              className="rounded-2xl border border-slate-850 bg-slate-900/20 p-6 relative group transition hover:border-slate-800"
            >
              
              {/* Question Control Toolbar */}
              <div className="flex flex-wrap items-center justify-between border-b border-slate-850 pb-4 mb-5 gap-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-500/10 text-xs font-bold text-indigo-400">
                    {qIdx + 1}
                  </span>
                  
                  <select
                    className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs font-bold text-slate-300 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    value={question.type}
                    onChange={(e) => updateQuestionField(qIdx, "type", e.target.value)}
                  >
                    <option value="SINGLE_CHOICE">Single Correct Answer</option>
                    <option value="MULTIPLE_CHOICE">Multiple Choice (Multiple Correct)</option>
                  </select>
                </div>

                <div className="flex items-center gap-1.5 opacity-60 group-hover:opacity-100 transition duration-150">
                  <button
                    onClick={() => moveQuestion(qIdx, "up")}
                    disabled={qIdx === 0}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-850 hover:bg-slate-800 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition"
                    title="Move Up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => moveQuestion(qIdx, "down")}
                    disabled={qIdx === questions.length - 1}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-850 hover:bg-slate-800 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition"
                    title="Move Down"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => duplicateQuestion(qIdx)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-850 hover:bg-slate-800 hover:text-white transition"
                    title="Duplicate Question"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => removeQuestion(qIdx)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-850 hover:border-red-500/20 text-red-500 hover:text-red-400 transition"
                    title="Remove Question"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Question Text Box */}
              <div className="mb-5">
                <input
                  type="text"
                  className="block w-full rounded-xl border border-slate-800 bg-slate-950/80 px-4 py-3 text-sm text-white placeholder-slate-600 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 font-bold transition duration-200"
                  placeholder={`Question #${qIdx + 1} Text`}
                  value={question.text}
                  onChange={(e) => updateQuestionField(qIdx, "text", e.target.value)}
                />
              </div>

              {/* Options Section */}
              <div className="space-y-3">
                {question.options.map((option, oIdx) => (
                  <div key={option.id} className="flex items-center gap-3">
                    
                    {/* Select Trigger */}
                    <button
                      type="button"
                      onClick={() => toggleOptionCorrect(qIdx, oIdx)}
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition duration-150
                        ${
                          option.isCorrect
                            ? "bg-emerald-600 border-emerald-500 text-white"
                            : "bg-slate-950 border-slate-800 text-slate-600 hover:border-slate-700"
                        }`}
                      title={option.isCorrect ? "Correct Answer Option" : "Mark as Correct"}
                    >
                      {option.isCorrect && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                    </button>

                    {/* Input option text */}
                    <input
                      type="text"
                      className="block flex-grow rounded-xl border border-slate-800 bg-slate-950/50 px-4 py-2.5 text-xs text-white placeholder-slate-600 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition duration-200"
                      placeholder={`Option ${String.fromCharCode(65 + oIdx)} text`}
                      value={option.text}
                      onChange={(e) => updateOptionText(qIdx, oIdx, e.target.value)}
                    />

                    {/* Delete Option */}
                    <button
                      type="button"
                      onClick={() => removeOption(qIdx, oIdx)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-red-500/10 text-slate-500 hover:text-red-400 transition"
                      title="Delete Option"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}

                {/* Add Option Trigger */}
                <button
                  type="button"
                  onClick={() => addOption(qIdx)}
                  className="flex items-center gap-1.5 text-xs font-semibold text-blue-500 hover:text-blue-400 mt-2 pl-9 transition"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Answer Option
                </button>
              </div>

            </div>
          ))}

          {/* Final Save Toolbar */}
          <div className="flex justify-end gap-3 pt-6 border-t border-slate-900 mt-10">
            <button
              onClick={() => navigate("/admin/dashboard")}
              className="flex items-center gap-2 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-900/40 px-6 py-3.5 font-bold text-slate-350 hover:text-white transition duration-200"
            >
              Cancel
            </button>
            
            <button
              onClick={handleSaveQuiz}
              className="flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-500 px-6 py-3.5 font-bold text-white shadow-lg shadow-blue-500/20 transition duration-200"
            >
              <Save className="h-4.5 w-4.5" />
              <span>Save & Publish Quiz</span>
            </button>
          </div>

        </section>

      </main>
    </div>
  );
}

export default CreateQuiz;