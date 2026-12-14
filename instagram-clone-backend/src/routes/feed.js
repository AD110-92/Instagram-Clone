import express from 'express';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

router.get("/", authMiddleware, (req, res) => {
    const db = req.app.locals.db;

    const followingRows = db.prepare(
        `SELECT following_id FROM follows WHERE follower_id = ?`
    ).all(req.userId);

    const followingIds = followingRows.map(row => row.following_id);

    if(followingIds.length === 0) {
        return res.json({ posts: [] });
    }

    const placeholders = followingIds.map(() => '?').join(", ");

    const posts = db.prepare(
        `SELECT posts.id, posts.image_url, posts.caption, posts.created_at, users.username
        FROM posts JOIN users ON posts.user_id = users.id WHERE posts.user_id IN (${placeholders})
        ORDER BY posts.created_at DESC`
    ).all(...followingIds);

    res.json({ posts });
});

export default router;