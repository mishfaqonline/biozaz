export const ENQUIRY_TYPES = ["contact", "quote", "demo"];

export const ENQUIRY_LABELS = {
  contact: "General enquiry",
  quote: "Quotation request",
  demo: "Demo request"
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;
const PHONE_PATTERN = /^[0-9+\-()\s]{5,40}$/;

const clean = (value) => (typeof value === "string" ? value.trim() : "");

/**
 * Server-authoritative validation for public enquiries.
 * `website` is a honeypot: real users never fill the hidden field.
 */
export const validateEnquiry = (input = {}) => {
  const errors = {};
  const type = clean(input.type);
  const name = clean(input.name);
  const email = clean(input.email);
  const phone = clean(input.phone);
  const organization = clean(input.organization);
  const productId = clean(input.productId);
  const message = clean(input.message);
  const website = clean(input.website);

  if (!ENQUIRY_TYPES.includes(type)) errors.type = "Invalid enquiry type.";
  if (name.length < 2 || name.length > 120) errors.name = "Enter your full name (2-120 characters).";
  if (!EMAIL_PATTERN.test(email) || email.length > 254) errors.email = "Enter a valid email address.";
  if (phone && !PHONE_PATTERN.test(phone)) errors.phone = "Enter a valid phone number or leave it blank.";
  if (organization.length > 160) errors.organization = "Organization name is too long.";
  if (productId && !ID_PATTERN.test(productId)) errors.productId = "Invalid product reference.";
  if (message.length < 10 || message.length > 5000) {
    errors.message = "Tell us a little more (10-5000 characters).";
  }
  if (website) errors.website = "Invalid submission.";

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    value: {
      type,
      name,
      email,
      phone: phone || null,
      organization: organization || null,
      product_id: productId || null,
      message
    }
  };
};

export const buildWhatsAppUrl = ({ type = "contact", name = "", email = "", phone = "", message = "", productId = "" }) => {
  const lines = [
    `Hello Biozaz, I would like to submit a ${ENQUIRY_LABELS[type] || "general enquiry"}.`,
    `Name: ${name}`,
    `Email: ${email}`,
    phone ? `Phone: ${phone}` : null,
    productId ? `Product reference: ${productId}` : null,
    "",
    message
  ].filter((line) => line !== null);

  return `https://wa.me/923364446339?text=${encodeURIComponent(lines.join("\n"))}`;
};
