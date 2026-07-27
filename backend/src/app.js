import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";

// Middleware imports
import { errorHandler } from "./middleware/error.middleware.js";

// Routes imports
import authRoutes from "./routes/auth.routes.js";
import employeeRoutes from "./routes/employee.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import quizRoutes from "./routes/quiz.routes.js";
import questionRoutes from "./routes/question.routes.js";
import optionRoutes from "./routes/option.routes.js";
import attemptRoutes from "./routes/attempt.routes.js";
import resultRoutes from "./routes/result.routes.js";

dotenv.config();

const app = express();

// 1. Core security headers
app.use(helmet());

// 2. Cross-Origin Resource Sharing
app.use(cors({
  origin: process.env.CORS_ORIGIN || "http://localhost:5173",
  credentials: true
}));

// 3. Rate limiting for general protection
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // limit each IP to 200 requests per window
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Rate limit exceeded. Please try again after 15 minutes."
  }
});
app.use("/api", apiLimiter);

// 4. Body parsing
app.use(express.json());

// 5. API Routing mounting
app.use("/api/auth", authRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/quizzes", quizRoutes);
app.use("/api/questions", questionRoutes);
app.use("/api/options", optionRoutes);
app.use("/api/attempts", attemptRoutes);
app.use("/api/results", resultRoutes);

// Base route status check
app.get("/", (req, res) => {
  res.status(200).json({
    status: "Healthy",
    message: "Reliance KGD6 Employee Quiz System API Service is online."
  });
});

// 6. Global error handler middleware
app.use(errorHandler);

export default app;