import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/employee/Login";
import Dashboard from "./pages/employee/Dashboard";
import Quiz from "./pages/employee/Quiz";
import Result from "./pages/employee/Result";

import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import CreateQuiz from "./pages/admin/CreateQuiz";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Employee Routes */}
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/quiz" element={<Quiz />} />
        <Route path="/result" element={<Result />} />

        {/* Admin Routes */}
        <Route path="/admin" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/create" element={<CreateQuiz />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;