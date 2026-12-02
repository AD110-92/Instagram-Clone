import express from 'express';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

router.post("/", authMiddleware, (req, res) => {
    const db = req.app.locals.db;
    const { image_url, caption } = req.body ?? {};

    if (!image_url) {
        return res.status(400).json({ error: "image_url is required" });
    }

    const info = db.prepare(
        `INSERT INTO posts (user_id, image_url, caption) VALUES (?, ?, ?)`
    ).run(req.userId, image_url, caption ?? null);

    const newPost = db.prepare(
        `SELECT id, user_id, image_url, caption, created_at FROM posts WHERE id = ?`
    ).get(info.lastInsertRowid);

    res.status(201).json({ post: newPost });
});

router.get("/:id", (req, res) => {
    const db = req.app.locals.db;
    const { id } = req.params;

    const post = db.prepare(
        `SELECT posts.id, posts.image_url, posts.caption, posts.created_at, users.username, users.profile_pic_url
        FROM posts JOIN users ON posts.user_id = users.id WHERE posts.id = ?`
    ).get(id);

    if(!post) {
        return res.status(404).json({ error: "Post not found" });
    }

    res.json({ post });
});

router.delete("/:id", authMiddleware, (req, res) => {
    const db = req.app.locals.db;
    const { id } = req.params;

    const post = db.prepare(`SELECT * FROM posts WHERE id = ?`).get(id);

    if (!post) {
        return res.status(404).json({ error: "Post not found" });
    }

    if (post.user_id !== req.userId) {
        return res.status(403).json({ error: "You are not authorized to delete this post" });
    }

    db.prepare(`DELETE FROM posts WHERE id = ?`).run(id);

    res.json({ message: "Post deleted successfully" });
});

export default router;

// router.post("/post", authMiddleware, (req, res) => {
//     const db = req.app.locals.db;
//     const { image_url, caption } = req.body;

//     const fields = [];
//     const values = [];

//     if (image_url !== undefined) { fields.push("image_url = ?"); values.push(image_url); }
//     if (caption !== undefined) { fields.push("caption = ?"); values.push(caption); }

//     if (fields.length === 0) {
//         res.status(400).json({ error: "No caption" });
//     }
// })