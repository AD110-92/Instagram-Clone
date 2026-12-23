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

router.get("/:id", authMiddleware, (req, res) => {
    const db = req.app.locals.db;
    const { id } = req.params;

    const post = db.prepare(
        `SELECT posts.id, posts.image_url, posts.caption, posts.created_at, users.username, users.profile_pic_url
        FROM posts JOIN users ON posts.user_id = users.id WHERE posts.id = ?`
    ).get(id);

    if (!post) {
        return res.status(404).json({ error: "Post not found" });
    }

    const likesCount = db.prepare(
        `SELECT COUNT(*) AS count FROM likes WHERE post_id = ?`
    ).get(id);

    const likedByMe = db.prepare(
        `SELECT id FROM likes WHERE post_id = ? AND user_id = ?`
    ).get(id, req.userId);

    res.json({
        post: {
            ...post,
            likes_count: likesCount.count,
            liked_by_me: !!likedByMe,
        },
    });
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

router.post("/:id/comments", authMiddleware, (req, res) => {
    const db = req.app.locals.db;
    const { id } = req.params;
    const { text } = req.body ?? {};

    if(!text || !text.trim()) {
        return res.status(400).json({ error: "Comment text is required" });
    }
    
    const post = db.prepare(`SELECT id FROM posts WHERE id = ?`).get(id);
    if(!post) {
        return res.status(404).json({ error: "Post not found" });
    }

    const info = db.prepare(
        `INSERT INTO comments (post_id, user_id, text) VALUES (?, ?, ?)`
    ).run(id, req.userId, text.trim());

    const newComment = db.prepare(
        `SELECT id, post_id, user_id, text, created_at FROM comments WHERE id = ?`
    ).get(info.lastInsertRowid);

    res.status(201).json({ comment: newComment });
});

router.get("/:id/comments", (req, res) => {
    const db = req.app.locals.db;
    const { id } = req.params;

    const comments = db.prepare(
        `SELECT comments.id, comments.text, comments.created_at, users.username, users.profile_pic_url
        FROM comments JOIN users ON comments.user_id = users.id WHERE comments.post_id = ?
        ORDER BY comments.created_at ASC`
    ).all(id);

    res.json({ comments });
});

router.post("/:id/likes", authMiddleware, (req, res) => {
    const db = req.app.locals.db;
    const { id } = req.params;
    
    const post = db.prepare(`SELECT id FROM posts WHERE id = ?`).get(id);
    if(!post) {
        return res.status(404).json({ error: "Post not found" });
    }

    const existingLike = db.prepare(
        `SELECT id FROM likes WHERE post_id = ? AND user_id = ?`
    ).get(id, req.userId);

    if(existingLike) {
        return res.status(409).json({ error: "You have already liked this post" });
    }

    const info = db.prepare(
        `INSERT INTO likes (post_id, user_id) VALUES (?, ?)`
    ).run(id, req.userId);

    const newLike = db.prepare(
        `SELECT id, post_id, user_id, created_at FROM likes WHERE id = ?`
    ).get(info.lastInsertRowid);

    res.status(201).json({ like: newLike });
});

router.delete("/:id/likes", authMiddleware, (req, res) => {
    const db = req.app.locals.db;
    const { id } = req.params;

    const like = db.prepare(`SELECT id FROM likes WHERE post_id = ? AND user_id = ?`).get(id, req.userId);

    if (!like) {
        return res.status(404).json({ error: "You haven't liked this post" });
    }

    db.prepare(`DELETE FROM likes WHERE id = ?`).run(like.id);

    res.json({ message: "Like removed successfully" });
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