import express from "express";
import { 
  startAttempt, 
  saveAnswer, 
  submitAttempt, 
  getAttemptsHistory, 
  getResultDetails 
} from "../controllers/attempt.controller.js";
import { requireAuth, requireEmployee } from "../middleware/auth.middleware.js";

const router = express.Router();

// Employee-only actions: start, sync, submit attempts and view logs
router.post("/start", requireAuth, requireEmployee, startAttempt);
router.post("/save", requireAuth, requireEmployee, saveAnswer);
router.post("/submit", requireAuth, requireEmployee, submitAttempt);
router.get("/", requireAuth, requireEmployee, getAttemptsHistory);

// Shared results endpoint (Employees see their own; Admins see all)
router.get("/results/:attemptId", requireAuth, getResultDetails);

export default router;
