const { z } = require("zod");
const axios = require("axios");
const usersService = require("../services/users.service");

const idSchema = z.coerce.number().int().positive();

async function listIds(req, res, next) {
  try {
    const rows = await usersService.listUserIds();
    res.json(rows);
  } catch (e) {
    next(e);
  }
}

async function getById(req, res, next) {
  try {
    const id = idSchema.parse(req.params.id);
    const user = await usersService.getUserById(id);
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (e) {
    next(e);
  }
}

// Optional: keep a safe populate endpoint for demo
async function populate(req, res, next) {
  try {
    if (process.env.NODE_ENV === "production") {
      return res.status(403).json({ error: "Disabled in production" });
    }

    const requests = [1, 2, 3].map(() => axios.get("https://randomuser.me/api/"));
    const results = await Promise.all(requests);
    const users = results.map(r => r.data.results[0]);

    const payload = users.map(u => ({
      fullName: `${u.name.first} ${u.name.last}`,
      password: u.login.password
    }));

    await usersService.createUsersFromRandomUserApi(payload);
    res.json({ success: true, inserted: payload.length });
  } catch (e) {
    next(e);
  }
}

module.exports = { listIds, getById, populate };
