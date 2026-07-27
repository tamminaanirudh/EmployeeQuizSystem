import express from "express";
import { getResultDetails } from "../controllers/attempt.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = express.Router();

// GET /api/results/:attemptId (Retrieve detailed attempt result)
router.get("/:attemptId", requireAuth, getResultDetails);

export default router;
