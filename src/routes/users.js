import express from 'express';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

router.post("/me", authMiddleware, (req, res) => {
    const db = req.app.locals.db;

    const user = db.prepare(
        `SELECT id, username, email, full_name, bio, profile_pic_url, is_private, created_at FROM users WHERE id = ?`
    ).get(req.userId);

    if(!user) {
        return res.status(404).json({ error: "User not found" });
    }

    res.json({ user });
});

router.patch("/me", authMiddleware, (req, res) => {
    const db = req.app.locals.db;
    const { full_name, bio, profile_pic_url, is_private } = req.body;

    const fields = [];
    const values = [];

    if (full_name !== undefined) { fields.push("full_name = ?"); values.push(full_name); }
    if (bio !== undefined) { fields.push("bio = ?"); values.push(bio); }
    if (profile_pic_url !== undefined) { fields.push("profile_pic_url = ?"); values.push(profile_pic_url); }
    if (is_private !== undefined) { fields.push("is_private = ?"); values.push(is_private ? 1 : 0); }

    if (fields.length === 0) {
        return res.status(400).json({ error: "No valid fields to update" });
    }

    fields.push("updated_at = CURRENT_TIMESTAMP");
    values.push(req.userId);

    db.prepare(`UPDATE users SET ${fields.join(", ")} WHERE id = ?`).run(...values);

    const updatedUser = db.prepare(
        `SELECT id, username, email, full_name, bio, profile_pic_url, is_private, created_at, updated_at
         FROM users WHERE id = ?`
    ).get(req.userId);

    res.json({ user: updatedUser });
});

router.get("/:username", (req, res) => {
    const db = req.app.locals.db;
    const { username } = req.params;

    const user = db.prepare(
        `SELECT id, username, full_name, bio, profile_pic_url, is_private, created_at FROM users WHERE username = ?`
    ).get(username.toLowerCase());

    if (!user) {
        return res.status(404).json({ error: "User not found" });
    }

    res.json({ user });
});

router.get("/:username/posts", (req, res) => {
    const db = req.app.locals.db;
    const username = req.params.username.toLowerCase();

    const user = db.prepare(
        `SELECT id FROM users WHERE username = ?`
    ).get(username);

    if(!user) {
        return res.status(404).json({ error: "User not found" });
    }

    const posts = db.prepare(
        `SELECT id, image_url, caption, created_at FROM posts WHERE user_id = ? ORDER BY created_at DESC`
    ).all(user.id);

    res.json({ posts });
});

export default router;