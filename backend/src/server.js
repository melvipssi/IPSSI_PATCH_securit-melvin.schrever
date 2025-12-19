require("dotenv").config();
const { createApp } = require("./app");
const prisma = require("./db/prisma");

const port = Number(process.env.PORT || 8000);

async function start() {
  // connect prisma early to fail fast
  await prisma.$connect();

  createApp().listen(port, () => {
    console.log(`App listening on port ${port}`);
    console.log("Prisma connected.");
  });
}

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
