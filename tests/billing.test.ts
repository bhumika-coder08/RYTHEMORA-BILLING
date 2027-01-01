import test from "node:test";
import assert from "node:assert/strict";
import { addFrequency, calculateBalance, csvEscape } from "../src/lib/billing";
import { unzipSync, strFromU8 } from "fflate";
import { buildCollectionXlsx } from "../src/lib/xlsx";

test("balance includes discount and EMI interest without going below zero", () => {
  assert.deepEqual(calculateBalance(12000, 1000, 4000, 500), { totalPayable: 11500, paid: 4000, outstanding: 7500, overpaid: 0 });
});

test("balance reports overpayment and clamps outstanding to zero", () => {
  assert.deepEqual(calculateBalance(100, 0, 120), { totalPayable: 100, paid: 120, outstanding: 0, overpaid: 20 });
});

test("monthly schedule clamps end-of-month dates and quarterly dates remain calendar based", () => {
  const jan31 = new Date("2027-01-31T12:00:00.000Z");
  assert.equal(addFrequency(jan31, "MONTHLY", 1).toISOString().slice(0, 10), "2027-02-28");
  assert.equal(addFrequency(new Date("2027-01-15T00:00:00.000Z"), "QUARTERLY", 2).toISOString().slice(0, 10), "2027-07-15");
});

test("CSV cells are quoted and quotes are doubled", () => {
  assert.equal(csvEscape('Dance, "Arts"'), '"Dance, ""Arts"""');
});

test("Excel export is a valid Open XML package with escaped text and numeric INR amounts", () => {
  const bytes = buildCollectionXlsx(["Date", "Student", "Student ID", "Course", "Method", "Amount (INR)", "Reference", "Receipt"], ["2027-01-01", "A & B", "S-1", "Kathak", "UPI", 12000, "REF<1", "RCP-1"]);
  const files = unzipSync(bytes);
  const sheet = strFromU8(files["xl/worksheets/sheet1.xml"]);
  assert.ok(files["[Content_Types].xml"]);
  assert.ok(sheet.includes("A &amp; B"));
  assert.ok(sheet.includes("REF&lt;1"));
  assert.ok(sheet.includes("<v>12000</v>"));
  assert.ok(strFromU8(files["xl/styles.xml"]).includes("₹#,##0.00"));
});
