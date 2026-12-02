import express from "express";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

router.delete("/:id", authMiddleware, (req, res) => {
    const db = req.app.locals.db;
    const { id } = req.params;

    const comment = db.prepare(`SELECT * FROM comments WHERE id = ?`).get(id);

    if (!comment) {
        return res.status(404).json({ error: "Comment not found" });
    }

    if (comment.user_id !== req.userId) {
        return res.status(403).json({ error: "You are not authorized to delete this comment" });
    }

    db.prepare(`DELETE FROM comments WHERE id = ?`).run(id);

    res.json({ message: "Comment deleted successfully" });
});

export default router;