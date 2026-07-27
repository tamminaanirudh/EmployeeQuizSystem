import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import prisma from "../config/db.js";

const JWT_SECRET = process.env.JWT_SECRET || "kgd6-quiz-secret-key-123456";
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || "kgd6-quiz-refresh-key-789012";

export const authService = {
  // Generate Access Token (Short-lived)
  generateAccessToken: (user) => {
    return jwt.sign(
      { 
        id: user.id, 
        employeeId: user.employeeId || null, 
        email: user.email, 
        role: user.role 
      }, 
      JWT_SECRET, 
      { expiresIn: "15m" }
    );
  },

  // Generate Refresh Token (Long-lived)
  generateRefreshToken: (user) => {
    return jwt.sign(
      { 
        id: user.id, 
        role: user.role 
      }, 
      JWT_REFRESH_SECRET, 
      { expiresIn: "7d" }
    );
  },

  // Employee Credential Authentication
  employeeLogin: async (identifier, password) => {
    // Find employee by email or employee ID
    const employee = await prisma.employee.findFirst({
      where: {
        OR: [
          { employeeId: identifier },
          { email: identifier }
        ]
      }
    });

    if (!employee) {
      throw new Error("Invalid Employee credentials.");
    }

    // Verify hashed password
    const isMatch = await bcrypt.compare(password, employee.password);
    if (!isMatch) {
      throw new Error("Invalid Employee credentials.");
    }

    const userPayload = {
      id: employee.id,
      employeeId: employee.employeeId,
      name: employee.name,
      email: employee.email,
      role: "EMPLOYEE"
    };

    const accessToken = authService.generateAccessToken(userPayload);
    const refreshToken = authService.generateRefreshToken(userPayload);

    return { user: userPayload, accessToken, refreshToken };
  },

  // Admin Credential Authentication
  adminLogin: async (identifier, password) => {
    // Find admin by email or username
    const admin = await prisma.admin.findFirst({
      where: {
        OR: [
          { username: identifier },
          { email: identifier }
        ]
      }
    });

    if (!admin) {
      throw new Error("Invalid Admin credentials.");
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      throw new Error("Invalid Admin credentials.");
    }

    const userPayload = {
      id: admin.id,
      username: admin.username,
      name: admin.name,
      email: admin.email,
      role: "ADMIN"
    };

    const accessToken = authService.generateAccessToken(userPayload);
    const refreshToken = authService.generateRefreshToken(userPayload);

    return { user: userPayload, accessToken, refreshToken };
  },

  // Refresh Access Token
  refreshSession: async (token) => {
    try {
      const decoded = jwt.verify(token, JWT_REFRESH_SECRET);
      
      let userPayload = null;

      if (decoded.role === "ADMIN") {
        const admin = await prisma.admin.findUnique({ where: { id: decoded.id } });
        if (!admin) throw new Error("Admin not found");
        userPayload = {
          id: admin.id,
          username: admin.username,
          name: admin.name,
          email: admin.email,
          role: "ADMIN"
        };
      } else {
        const employee = await prisma.employee.findUnique({ where: { id: decoded.id } });
        if (!employee) throw new Error("Employee not found");
        userPayload = {
          id: employee.id,
          employeeId: employee.employeeId,
          name: employee.name,
          email: employee.email,
          role: "EMPLOYEE"
        };
      }

      const accessToken = authService.generateAccessToken(userPayload);
      return { accessToken };
    } catch (err) {
      throw new Error("Invalid refresh token session.");
    }
  },

  // Fetch Current Session Profile
  getCurrentUser: async (id, role) => {
    if (role === "ADMIN") {
      const admin = await prisma.admin.findUnique({ where: { id } });
      if (!admin) throw new Error("User does not exist.");
      return {
        id: admin.id,
        username: admin.username,
        name: admin.name,
        email: admin.email,
        role: "ADMIN"
      };
    } else {
      const employee = await prisma.employee.findUnique({ where: { id } });
      if (!employee) throw new Error("User does not exist.");
      return {
        id: employee.id,
        employeeId: employee.employeeId,
        name: employee.name,
        email: employee.email,
        role: "EMPLOYEE"
      };
    }
  }
};
