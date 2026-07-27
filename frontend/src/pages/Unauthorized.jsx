import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShieldAlert, ArrowLeft, Home } from "lucide-react";

function Unauthorized() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-900 px-6 py-12 text-white">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-500/10 text-red-500 mb-6 animate-pulse">
          <ShieldAlert className="h-10 w-10" />
        </div>
        
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl text-red-400 mb-2">
          Access Denied
        </h1>
        
        <p className="text-xl font-semibold text-slate-300 mb-4">
          403 - Unauthorized Request
        </p>
        
        <p className="text-slate-400 mb-8 max-w-sm mx-auto">
          You do not have permission to view this resource. Please make sure you are logged in with the correct account.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <button
            onClick={() => navigate(-1)}
            className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-slate-800 px-5 py-3 font-semibold text-white hover:bg-slate-700 transition"
          >
            <ArrowLeft className="h-4 w-4" /> Go Back
          </button>
          
          <Link
            to="/"
            className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-500 transition shadow-lg shadow-blue-500/20"
          >
            <Home className="h-4 w-4" /> Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Unauthorized;
