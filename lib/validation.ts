import { siteConfig } from "@/data/site.config";

export const CONTACT_PROJECT_TYPES = [
  "Web app",
  "Landing page",
  "UI design",
  "Something else",
] as const;

export type ContactInput = {
  name: string;
  email: string;
  projectType: string;
  budget: string;
  message: string;
  /** Honeypot — must stay empty. */
  company?: string;
};

export type ContactData = {
  name: string;
  email: string;
  projectType: string;
  budget: string;
  message: string;
};

export type ContactErrors = Partial<Record<keyof ContactData, string>>;

export type ValidationResult =
  | { ok: true; data: ContactData }
  | { ok: false; errors: ContactErrors };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function clean(value: unknown): string {
  if (typeof value !== "string") return "";
  // Strip control characters except newlines/tabs, then trim.
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim();
}

export function validateContact(input: unknown): ValidationResult {
  const raw = (typeof input === "object" && input !== null ? input : {}) as Record<string, unknown>;
  const errors: ContactErrors = {};

  const name = clean(raw.name);
  const email = clean(raw.email).toLowerCase();
  const projectType = clean(raw.projectType);
  const budget = clean(raw.budget);
  const message = clean(raw.message);

  if (name.length < 2) errors.name = "Please tell me your name.";
  else if (name.length > 80) errors.name = "That name is a little too long (80 characters max).";

  if (!email) errors.email = "An email address is needed so I can reply.";
  else if (email.length > 254 || !EMAIL_RE.test(email)) errors.email = "That email doesn't look right.";

  if (!(CONTACT_PROJECT_TYPES as readonly string[]).includes(projectType)) {
    errors.projectType = "Pick the option that fits best.";
  }

  if (budget && !siteConfig.budgetOptions.includes(budget)) {
    errors.budget = "Choose one of the listed ranges.";
  }

  if (message.length < 20) errors.message = "A little more detail helps — at least 20 characters.";
  else if (message.length > 3000) errors.message = "Please keep it under 3,000 characters.";

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    data: {
      name,
      email,
      projectType,
      budget: budget || "Not sure yet",
      message,
    },
  };
}

/** True when the honeypot was filled in — treat as spam, silently accept. */
export function isHoneypotTripped(input: unknown): boolean {
  if (typeof input !== "object" || input === null) return false;
  const value = (input as Record<string, unknown>).company;
  return typeof value === "string" && value.trim().length > 0;
}
