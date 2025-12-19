const prisma = require("../db/prisma");

async function listComments() {
  return prisma.comment.findMany({ orderBy: { id: "desc" } });
}

async function createComment(content) {
  return prisma.comment.create({ data: { content } });
}

module.exports = { listComments, createComment };
