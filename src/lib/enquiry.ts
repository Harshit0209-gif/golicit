/** Validation shared by the contact form and the API route. */
import { projectTypes } from "@/content/site";

export type Enquiry = {
  name: string;
  email: string;
  company: string;
  projectType: string;
  message: string;
};

export type EnquiryErrors = Partial<Record<keyof Enquiry, string>>;

export const LIMITS = { name: 80, email: 120, company: 120, message: 4000, messageMin: 20 };

export function validateEnquiry(input: Record<string, unknown>): { data: Enquiry; errors: EnquiryErrors } {
  const read = (key: string) => (typeof input[key] === "string" ? (input[key] as string).trim() : "");
  // Single-line fields never keep line breaks, so they are safe in an email subject.
  const line = (key: string) => read(key).replace(/\s+/g, " ");

  const data: Enquiry = {
    name: line("name"),
    email: line("email"),
    company: line("company"),
    projectType: line("projectType"),
    message: read("message"),
  };
  const errors: EnquiryErrors = {};

  if (data.name.length < 2) errors.name = "Enter your name.";
  else if (data.name.length > LIMITS.name) errors.name = `Keep your name under ${LIMITS.name} characters.`;

  if (!/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]{2,}$/.test(data.email) || data.email.length > LIMITS.email)
    errors.email = "Enter an email address like name@company.com.";

  if (data.company.length > LIMITS.company) errors.company = `Keep this under ${LIMITS.company} characters.`;

  if (!(projectTypes as readonly string[]).includes(data.projectType)) errors.projectType = "Choose a project type.";

  if (data.message.length < LIMITS.messageMin)
    errors.message = `Tell us a little more, at least ${LIMITS.messageMin} characters.`;
  else if (data.message.length > LIMITS.message) errors.message = `Keep this under ${LIMITS.message} characters.`;

  return { data, errors };
}
