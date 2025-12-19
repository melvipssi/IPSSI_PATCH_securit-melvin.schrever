const prisma = require("../db/prisma");

async function listUserIds() {
  return prisma.user.findMany({ select: { id: true } });
}

async function getUserById(id) {
  return prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true } // never expose password
  });
}

async function createUsersFromRandomUserApi(users) {
  // users: [{ fullName, password }]
  for (const u of users) {
    await prisma.user.create({
      data: { name: u.fullName, password: u.password }
    });
  }
}

module.exports = { listUserIds, getUserById, createUsersFromRandomUserApi };
