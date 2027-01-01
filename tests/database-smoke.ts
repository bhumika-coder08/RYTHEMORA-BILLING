import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
import { PrismaClient, Role, PaymentMethod, FeeFrequency } from "@prisma/client";

const prisma = new PrismaClient();
const marker = `smoke-${randomUUID()}`;
const rollbackSentinel = "RH_YTHEMORA_SMOKE_ROLLBACK";

async function main() {
  try {
    await prisma.$transaction(async tx => {
      const user = await tx.user.create({ data: { name: marker, email: `${marker}@example.invalid`, passwordHash: "test-only", role: Role.OWNER } });
      const teacher = await tx.user.create({ data: { name: `${marker}-teacher`, email: `${marker}-teacher@example.invalid`, passwordHash: "test-only", role: Role.TEACHER } });
      const student = await tx.student.create({ data: { studentNo: marker, name: marker } });
      const category = await tx.category.create({ data: { name: marker } });
      const courseA = await tx.course.create({ data: { name: `${marker}-a`, fee: 12000, categoryId: category.id } });
      const courseB = await tx.course.create({ data: { name: `${marker}-b`, fee: 8000, categoryId: category.id } });
      const feeOption = await tx.courseFeeStructure.create({ data: { courseId: courseA.id, label: "Monthly smoke plan", frequency: FeeFrequency.MONTHLY, amount: 12000 } });
      const batch = await tx.batch.create({ data: { courseId: courseA.id, name: marker, instructor: "Smoke Instructor", teacherUserId: teacher.id } });
      const admission = await tx.admission.create({ data: { admissionNo: marker, studentId: student.id } });
      const [enrolA, enrolB] = await Promise.all([
        tx.enrolment.create({ data: { studentId: student.id, courseId: courseA.id, batchId: batch.id, admissionId: admission.id, agreedFee: 12000, feeStructureId: feeOption.id, feePlanLabel: "Monthly smoke plan" } }),
        tx.enrolment.create({ data: { studentId: student.id, courseId: courseB.id, admissionId: admission.id, agreedFee: 8000 } })
      ]);
      assert.equal(await tx.enrolment.count({ where: { studentId: student.id } }), 2);
      assert.equal((await tx.batch.findUniqueOrThrow({ where: { id: batch.id } })).teacherUserId, teacher.id);
      const payment = await tx.payment.create({ data: { studentId: student.id, enrolmentId: enrolA.id, amount: 2000, method: PaymentMethod.UPI } });
      const receipt = await tx.receipt.create({ data: { receiptNo: marker, studentId: student.id, paymentId: payment.id, snapshot: { amount: 2000, balance: 10000 } } });
      const plan = await tx.emiPlan.create({ data: { enrolmentId: enrolA.id, totalPayable: 10500, downPayment: 2000, interestRate: 5, interestAmount: 500, numberOfInstallments: 3, firstDueDate: new Date("2027-02-01") } });
      const instalment = await tx.instalment.create({ data: { planId: plan.id, sequence: 1, dueDate: new Date("2027-02-01"), amount: 2833.33 } });
      await tx.payment.create({ data: { studentId: student.id, enrolmentId: enrolA.id, instalmentId: instalment.id, amount: Number(instalment.amount), method: PaymentMethod.CASH } });
      const file = await tx.sharedDocument.create({ data: { category: marker, title: marker, fileName: "smoke.txt", mimeType: "text/plain", size: 4, content: Buffer.from("test"), uploadedById: user.id, studentId: student.id } });
      await tx.permissionGrant.create({ data: { userId: user.id, permission: "reports.view", allowed: true } });
      assert.equal((await tx.receipt.findUniqueOrThrow({ where: { id: receipt.id } })).receiptNo, marker);
      assert.equal((await tx.sharedDocument.findUniqueOrThrow({ where: { id: file.id } })).content.length, 4);
      assert.equal(await tx.instalment.count({ where: { planId: plan.id } }), 1);
      throw new Error(rollbackSentinel);
    }, { timeout: 20000 });
    throw new Error("Expected smoke transaction to roll back");
  } catch (error) {
    if (!(error instanceof Error) || !error.message.includes(rollbackSentinel)) throw error;
  }
  assert.equal(await prisma.user.count({ where: { email: `${marker}@example.invalid` } }), 0);
  assert.equal(await prisma.student.count({ where: { studentNo: marker } }), 0);
  console.log("Neon integration smoke passed; all temporary rows rolled back.");
}

main().finally(() => prisma.$disconnect());
