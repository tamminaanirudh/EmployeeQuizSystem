import express from "express";

const router = express.Router();

// GET /api/options (General query info - managed nestedly under quizzes)
router.get("/", (req, res) => {
  res.status(200).json({ 
    message: "Option CRUD operations are managed nestedly via Quiz builder endpoints (/api/quizzes)." 
  });
});

export default router;
