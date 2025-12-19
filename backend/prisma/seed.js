const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  await prisma.user.createMany({
    data: [
      { name: "Alice", password: "test123" },
      { name: "Bob", password: "test123" },
      { name: "Charlie", password: "test123" },
    ],
  });

  await prisma.comment.create({
    data: { content: "Premier commentaire !" },
  });
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
