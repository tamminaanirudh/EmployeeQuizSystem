import React, { createContext, useState, useEffect, useContext } from "react";

const AuthContext = createContext(null);

const BACKEND_URL = "http://localhost:5000/api";

// Define mock data for offline testing
const MOCK_EMPLOYEES = [
  { id: 1, employeeId: "EMP101", name: "John Doe", email: "john.doe@reliance.com", role: "EMPLOYEE" },
  { id: 2, employeeId: "EMP102", name: "Jane Smith", email: "jane.smith@reliance.com", role: "EMPLOYEE" }
];

const MOCK_ADMINS = [
  { id: 1, username: "admin", name: "System Administrator", email: "admin@reliance.com", role: "ADMIN" }
];

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(false);

  // Check login status on mount
  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem("accessToken");
      const storedUser = localStorage.getItem("user");

      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
        
        // Verify token with backend
        try {
          const res = await fetch(`${BACKEND_URL}/auth/me`, {
            headers: {
              Authorization: `Bearer ${storedToken}`
            }
          });
          if (res.ok) {
            const data = await res.json();
            setUser(data.user);
            localStorage.setItem("user", JSON.stringify(data.user));
            setIsOffline(false);
          } else if (res.status === 401) {
            // Try refreshing
            await refreshSession();
          }
        } catch (err) {
          console.warn("Backend auth check failed. Running in offline/mock fallback mode.", err);
          setIsOffline(true);
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const refreshSession = async () => {
    try {
      const refreshToken = localStorage.getItem("refreshToken");
      if (!refreshToken) throw new Error("No refresh token");

      const res = await fetch(`${BACKEND_URL}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken })
      });

      if (res.ok) {
        const data = await res.json();
        setToken(data.accessToken);
        setToken(data.accessToken);
        localStorage.setItem("accessToken", data.accessToken);
        if (data.refreshToken) {
          localStorage.setItem("refreshToken", data.refreshToken);
        }
        setIsOffline(false);
        return true;
      } else {
        logout();
        return false;
      }
    } catch (err) {
      console.warn("Session refresh failed. Preserving current session for mock testing.", err);
      setIsOffline(true);
      return false;
    }
  };

  const login = async (identifier, password, role) => {
    setLoading(true);
    try {
      const endpoint = role === "ADMIN" ? "/auth/admin-login" : "/auth/login";
      const res = await fetch(`${BACKEND_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password })
      });

      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        setToken(data.accessToken);
        localStorage.setItem("accessToken", data.accessToken);
        localStorage.setItem("refreshToken", data.refreshToken);
        localStorage.setItem("user", JSON.stringify(data.user));
        setIsOffline(false);
        setLoading(false);
        return { success: true, user: data.user };
      } else {
        const errData = await res.json();
        throw new Error(errData.message || "Invalid credentials");
      }
    } catch (err) {
      console.warn("Backend connection failed. Attempting mock authentication...", err);
      setIsOffline(true);
      
      // Perform mock check
      const lowerId = identifier.toLowerCase();
      let matchedUser = null;

      if (role === "ADMIN") {
        matchedUser = MOCK_ADMINS.find(
          a => (a.username.toLowerCase() === lowerId || a.email.toLowerCase() === lowerId) && password === "admin123"
        );
      } else {
        matchedUser = MOCK_EMPLOYEES.find(
          e => (e.employeeId.toLowerCase() === lowerId || e.email.toLowerCase() === lowerId) && password === "password123"
        );
      }

      if (matchedUser) {
        setUser(matchedUser);
        setToken("mock-jwt-token-xyz");
        localStorage.setItem("accessToken", "mock-jwt-token-xyz");
        localStorage.setItem("refreshToken", "mock-refresh-token-xyz");
        localStorage.setItem("user", JSON.stringify(matchedUser));
        setLoading(false);
        return { success: true, user: matchedUser, isMock: true };
      } else {
        setLoading(false);
        return { 
          success: false, 
          message: role === "ADMIN" 
            ? "Invalid Admin credentials. (Use username 'admin' and password 'admin123' for mock login)" 
            : "Invalid Employee credentials. (Use 'EMP101' and password 'password123' for mock login)" 
        };
      }
    }
  };

  const logout = async () => {
    const refreshToken = localStorage.getItem("refreshToken");
    try {
      if (refreshToken && !isOffline) {
        await fetch(`${BACKEND_URL}/auth/logout`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken })
        });
      }
    } catch (err) {
      console.warn("Backend logout request failed.", err);
    }
    
    setUser(null);
    setToken(null);
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, refreshSession, isOffline }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
