import express from 'express';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

router.get("/me", authMiddleware, (req, res) =>{
    const db = req.app.locals.db;

    const user = db.prepare(
        `SELECT id, username, email, full_name, bio, profile_pic_url, is_private, created_at FROM users WHERE id = ?`
    ).get(req.userId);

    if(!user) {
        return res.status(404).json({ error: "User not found" });
    }

    res.json({ user });
})

export default router;