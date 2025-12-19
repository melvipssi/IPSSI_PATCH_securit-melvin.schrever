const { z } = require("zod");
const commentsService = require("../services/comments.service");

const createSchema = z.object({
  content: z.string().trim().min(1).max(500),
});

async function list(req, res, next) {
  try {
    const rows = await commentsService.listComments();
    res.json(rows);
  } catch (e) {
    next(e);
  }
}

async function create(req, res, next) {
  try {
    const { content } = createSchema.parse(req.body);
    await commentsService.createComment(content);
    res.status(201).json({ success: true });
  } catch (e) {
    next(e);
  }
}

module.exports = { list, create };
