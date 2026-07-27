import { authService } from "../services/auth.service.js";

export const login = async (req, res, next) => {
  try {
    const { identifier, password } = req.body;
    if (!identifier || !password) {
      return res.status(400).json({ 
        success: false, 
        message: "Please enter both Email/Employee ID and Password." 
      });
    }

    const data = await authService.employeeLogin(identifier, password);
    return res.status(200).json({
      success: true,
      message: "Employee authenticated successfully.",
      ...data
    });
  } catch (err) {
    res.status(401).json({ success: false, message: err.message });
  }
};

export const adminLogin = async (req, res, next) => {
  try {
    const { identifier, password } = req.body;
    if (!identifier || !password) {
      return res.status(400).json({ 
        success: false, 
        message: "Please enter both Admin username and Password." 
      });
    }

    const data = await authService.adminLogin(identifier, password);
    return res.status(200).json({
      success: true,
      message: "Admin authenticated successfully.",
      ...data
    });
  } catch (err) {
    res.status(401).json({ success: false, message: err.message });
  }
};

export const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ 
        success: false, 
        message: "Refresh token parameter is missing." 
      });
    }

    const data = await authService.refreshSession(refreshToken);
    return res.status(200).json({
      success: true,
      message: "Session rotated successfully.",
      ...data
    });
  } catch (err) {
    res.status(401).json({ success: false, message: err.message });
  }
};

export const me = async (req, res, next) => {
  try {
    const data = await authService.getCurrentUser(req.user.id, req.user.role);
    return res.status(200).json({
      success: true,
      user: data
    });
  } catch (err) {
    res.status(401).json({ success: false, message: err.message });
  }
};

export const logout = async (req, res, next) => {
  // Clear hooks or blacklist token if required in enterprise rules.
  // For standard mock, simple JSON exit is fine.
  return res.status(200).json({
    success: true,
    message: "Session cleared successfully."
  });
};
