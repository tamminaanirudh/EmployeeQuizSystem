import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding started...");

  // Clean existing data
  await prisma.result.deleteMany({});
  await prisma.employeeAnswer.deleteMany({});
  await prisma.quizAttempt.deleteMany({});
  await prisma.option.deleteMany({});
  await prisma.question.deleteMany({});
  await prisma.quiz.deleteMany({});
  await prisma.employee.deleteMany({});
  await prisma.admin.deleteMany({});

  // 1. Create Admin
  const admin = await prisma.admin.create({
    data: {
      username: "admin",
      email: "admin@reliance.com",
      // Hashed value of "admin123"
      password: "$2a$10$wKxN74jKk67rT6U/Bkyv6e0Jg9sD3QjH70j89eR2R6E.0K/1k.YfC",
      name: "System Administrator",
    },
  });
  console.log("Admin seeded:", admin.username);

  // 2. Create Employees
  const emp1 = await prisma.employee.create({
    data: {
      employeeId: "EMP101",
      name: "John Doe",
      email: "john.doe@reliance.com",
      // Hashed value of "password123"
      password: "$2a$10$X87q7a7D5i.CjL.tMhA/9OqjF4y5Qv2X6T48m.xYVeeO41pSvefI2",
    },
  });

  const emp2 = await prisma.employee.create({
    data: {
      employeeId: "EMP102",
      name: "Jane Smith",
      email: "jane.smith@reliance.com",
      // Hashed value of "password123"
      password: "$2a$10$X87q7a7D5i.CjL.tMhA/9OqjF4y5Qv2X6T48m.xYVeeO41pSvefI2",
    },
  });
  console.log("Employees seeded:", emp1.employeeId, emp2.employeeId);

  // 3. Create a Quiz
  const quiz = await prisma.quiz.create({
    data: {
      title: "Reliance KGD6 Safety & Operations Quiz",
      description: "Mandatory safety refresher quiz covering KGD6 site safety, hazard identification, and operational protocols.",
      duration: 10, // 10 minutes
      passingScore: 60,
      isPublished: true,
      questions: {
        create: [
          {
            text: "Which class of fire extinguisher should be used for electrical fires on KGD6 installations?",
            type: "SINGLE_CHOICE",
            order: 1,
            options: {
              create: [
                { text: "Class A (Water)", isCorrect: false },
                { text: "Class B (Foam)", isCorrect: false },
                { text: "Class C (CO2 / Dry Powder)", isCorrect: true },
                { text: "Class D (Specialist Metal Powder)", isCorrect: false },
              ],
            },
          },
          {
            text: "Which of the following documents is MANDATORY before initiating any high-risk hot work?",
            type: "SINGLE_CHOICE",
            order: 2,
            options: {
              create: [
                { text: "Work Permit (PTW) & Job Safety Analysis (JSA)", isCorrect: true },
                { text: "Shift Handover Log", isCorrect: false },
                { text: "Site Gate Pass", isCorrect: false },
                { text: "Standard Operating Procedure (SOP) manual only", isCorrect: false },
              ],
            },
          },
          {
            text: "What is the primary assembly point behavior during an emergency siren alert?",
            type: "SINGLE_CHOICE",
            order: 3,
            options: {
              create: [
                { text: "Immediately evacuate to the designated assembly point and await roll call", isCorrect: true },
                { text: "Locate personal belongings and exit the site in your own vehicle", isCorrect: false },
                { text: "Stay at your workstation and call supervisors for confirmation", isCorrect: false },
                { text: "Attempt to resolve the alarm source yourself", isCorrect: false },
              ],
            },
          },
          {
            text: "Identify all items that constitute standard Personal Protective Equipment (PPE) for the KGD6 gas terminal site. (Select all that apply)",
            type: "MULTIPLE_CHOICE",
            order: 4,
            options: {
              create: [
                { text: "Flame-Resistant Clothing (FRC)", isCorrect: true },
                { text: "Safety Helmet & Steel-Toed Boots", isCorrect: true },
                { text: "Hearing Protection (in high-noise areas)", isCorrect: true },
                { text: "Cell Phone (non-intrinsically safe)", isCorrect: false },
              ],
            },
          },
        ],
      },
    },
  });

  console.log("Sample Quiz seeded:", quiz.title);
  console.log("Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
