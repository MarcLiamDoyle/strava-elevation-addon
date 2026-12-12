import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const adapter = new PrismaBetterSqlite3({
  url: (process.env.DATABASE_URL ?? "file:./dev.db").replace(/^file:/, ""),
});
const prisma = new PrismaClient({ adapter });

async function main() {
  const customer = await prisma.user.upsert({
    where: { email: "customer@example.com" },
    update: {},
    create: { name: "Helen Carter", email: "customer@example.com", role: "CUSTOMER" },
  });
  const fitter = await prisma.user.upsert({
    where: { email: "fitter@example.com" },
    update: {},
    create: { name: "Dave Brennan", email: "fitter@example.com", role: "FITTER" },
  });
  const designer = await prisma.user.upsert({
    where: { email: "designer@example.com" },
    update: {},
    create: { name: "Priya Shah", email: "designer@example.com", role: "DESIGNER" },
  });
  const pm = await prisma.user.upsert({
    where: { email: "pm@example.com" },
    update: {},
    create: { name: "Tom Ellis", email: "pm@example.com", role: "PM" },
  });

  const project = await prisma.project.upsert({
    where: { id: "demo-project" },
    update: {},
    create: {
      id: "demo-project",
      name: "Carter Kitchen Refit",
      address: "14 Willow Road, Bristol",
      status: "In Progress",
      members: {
        create: [
          { userId: customer.id },
          { userId: fitter.id },
          { userId: designer.id },
          { userId: pm.id },
        ],
      },
    },
  });

  await prisma.dailyUpdate.upsert({
    where: { id: "demo-update-1" },
    update: {},
    create: {
      id: "demo-update-1",
      projectId: project.id,
      authorId: fitter.id,
      body: "Removed old units and worktop. Plastering team booked for tomorrow morning.",
      statusTag: "ON_TRACK",
    },
  });

  const oven = await prisma.document.upsert({
    where: { id: "demo-doc-oven" },
    update: {},
    create: {
      id: "demo-doc-oven",
      projectId: project.id,
      uploaderId: designer.id,
      title: "Bosch Built-in Oven - Spec Sheet",
      category: "APPLIANCE",
    },
  });

  await prisma.document.upsert({
    where: { id: "demo-doc-oven-manual" },
    update: {},
    create: {
      id: "demo-doc-oven-manual",
      projectId: project.id,
      uploaderId: designer.id,
      title: "Bosch Built-in Oven - Fitting Instructions",
      category: "FITTING_INSTRUCTIONS",
      externalUrl: "https://example.com/bosch-oven-manual.pdf",
      linkedFrom: { connect: { id: oven.id } },
    },
  });

  console.log("Seed complete. Demo project id:", project.id);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
