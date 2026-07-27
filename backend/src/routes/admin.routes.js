import express from "express";
import { getAdminStats } from "../controllers/admin.controller.js";
import { requireAuth, requireAdmin } from "../middleware/auth.middleware.js";

const router = express.Router();

// Admin only: Dashboard stats and analytics graphs
router.get("/stats", requireAuth, requireAdmin, getAdminStats);

export default router;
