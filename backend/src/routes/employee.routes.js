import express from "express";
import prisma from "../config/db.js";
import { requireAuth, requireAdmin } from "../middleware/auth.middleware.js";

const router = express.Router();

// GET /api/employees (Admin only: List all site employees)
router.get("/", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const employees = await prisma.employee.findMany({
      select: {
        id: true,
        employeeId: true,
        name: true,
        email: true,
        createdAt: true
      },
      orderBy: { employeeId: "asc" }
    });
    return res.status(200).json(employees);
  } catch (err) {
    next(err);
  }
});

export default router;
