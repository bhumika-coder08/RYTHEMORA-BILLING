export function calculateBalance(agreedFee: number, discount: number, paid: number, interest = 0) {
  const totalPayable = Math.max(0, agreedFee - discount) + interest;
  return { totalPayable, paid, outstanding: Math.max(0, totalPayable - paid), overpaid: Math.max(0, paid - totalPayable) };
}

export function addFrequency(date: Date, frequency: string, amount: number) {
  const next = new Date(date);
  if (frequency === "CUSTOM") { next.setDate(next.getDate() + 7 * amount); return next; }
  const day = next.getDate();
  const months = frequency === "MONTHLY" ? amount : frequency === "QUARTERLY" ? 3 * amount : frequency === "HALF_YEARLY" ? 6 * amount : frequency === "YEARLY" ? 12 * amount : amount;
  next.setDate(1);
  next.setMonth(next.getMonth() + months);
  const finalDay = new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate();
  next.setDate(Math.min(day, finalDay));
  return next;
}

export function csvEscape(value: unknown) {
  const text = value instanceof Date ? value.toISOString() : String(value ?? "");
  return `"${text.replaceAll('"', '""')}"`;
}
