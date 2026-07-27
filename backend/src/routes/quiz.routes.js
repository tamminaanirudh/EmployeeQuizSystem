import express from "express";
import { 
  getQuizzes, 
  getAdminQuizzes, 
  createQuiz, 
  updateQuiz, 
  deleteQuiz 
} from "../controllers/quiz.controller.js";
import { requireAuth, requireAdmin } from "../middleware/auth.middleware.js";

const router = express.Router();

// Employee & Admin: List published quizzes
router.get("/", requireAuth, getQuizzes);

// Admin only: List all quizzes (including draft state)
router.get("/admin", requireAuth, requireAdmin, getAdminQuizzes);

// Admin only: Quiz management CRUD
router.post("/admin", requireAuth, requireAdmin, createQuiz);
router.put("/admin/:id", requireAuth, requireAdmin, updateQuiz);
router.delete("/admin/:id", requireAuth, requireAdmin, deleteQuiz);

export default router;
