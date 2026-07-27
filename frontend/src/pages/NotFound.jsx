import React from "react";
import { Link } from "react-router-dom";
import { FileQuestion, Home } from "lucide-react";

function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-900 px-6 py-12 text-white">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-blue-500/10 text-blue-400 mb-6">
          <FileQuestion className="h-10 w-10 animate-bounce" />
        </div>
        
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl text-blue-400 mb-2">
          Page Not Found
        </h1>
        
        <p className="text-xl font-semibold text-slate-300 mb-4">
          404 - Not Found
        </p>
        
        <p className="text-slate-400 mb-8 max-w-sm mx-auto">
          The page you are looking for does not exist or has been moved.
        </p>

        <div className="flex justify-center">
          <Link
            to="/"
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-500 transition shadow-lg shadow-blue-500/20"
          >
            <Home className="h-4 w-4" /> Go to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

export default NotFound;
