export const BUDGETS = ["Under ₹25k", "₹25k – ₹1L", "₹1L and above", "Not sure yet"] as const;
export type ContactInput = { name: string; email: string; budget: string; message: string; topic: string };
export type ContactErrors = Partial<Record<keyof ContactInput, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateContact(raw: unknown): { ok: true; data: ContactInput } | { ok: false; errors: ContactErrors } {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const s = (k: string, max: number) => (typeof r[k] === "string" ? (r[k] as string).trim().slice(0, max) : "");
  const data: ContactInput = { name: s("name", 80), email: s("email", 120), budget: s("budget", 40), message: s("message", 2000), topic: s("topic", 20) || "general" };
  const errors: ContactErrors = {};
  if (data.name.length < 2) errors.name = "Please enter your name.";
  if (!EMAIL.test(data.email)) errors.email = "Please enter a valid email.";
  if (!(BUDGETS as readonly string[]).includes(data.budget)) errors.budget = "Please pick a budget range.";
  if (data.message.length < 10) errors.message = "Tell me a little more (at least 10 characters).";
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data };
}
