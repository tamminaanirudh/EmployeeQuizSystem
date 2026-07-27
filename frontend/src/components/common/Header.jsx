import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { LogOut, User, Shield, Terminal } from "lucide-react";

function Header({ title }) {
  const { user, logout, isOffline } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    // Redirect to the appropriate login page based on role
    if (user?.role === "ADMIN") {
      navigate("/admin");
    } else {
      navigate("/");
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-900/80 backdrop-blur-md text-white px-6 py-4">
      <div className="mx-auto flex max-w-7xl items-center justify-between">
        
        {/* Left Side: Brand and Title */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 font-bold shadow-md shadow-blue-500/20">
            {user?.role === "ADMIN" ? (
              <Shield className="h-5 w-5 text-white" />
            ) : (
              <Terminal className="h-5 w-5 text-white" />
            )}
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white sm:text-xl">
              Reliance KGD6
            </h1>
            <p className="text-xs font-medium text-slate-400">
              {title || "Quiz System"}
            </p>
          </div>
        </div>

        {/* Middle Status Indicator */}
        {isOffline && (
          <div className="hidden md:flex items-center gap-2 rounded-full bg-amber-500/10 border border-amber-500/20 px-3 py-1 text-xs font-semibold text-amber-500 animate-pulse">
            Mock Offline Mode
          </div>
        )}

        {/* Right Side: Profile Info and Actions */}
        {user && (
          <div className="flex items-center gap-4">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-semibold text-white">{user.name}</p>
              <p className="text-xs text-slate-400 font-medium">
                {user.role === "ADMIN" ? "Administrator" : `Employee ID: ${user.employeeId || "N/A"}`}
              </p>
            </div>
            
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-800 text-slate-300 border border-slate-700">
              <User className="h-4 w-4" />
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-xl border border-slate-700 hover:border-red-500/50 bg-slate-800/30 hover:bg-red-500/10 px-3 py-2 text-xs font-bold text-slate-300 hover:text-red-400 transition duration-200"
              title="Sign Out"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Sign Out</span>
            </button>
          </div>
        )}

      </div>
    </header>
  );
}

export default Header;