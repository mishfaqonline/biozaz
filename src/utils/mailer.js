import nodemailer from "nodemailer";

const getTransporter = () => {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM;
  if (!host || !user || !pass || !from) return null;
  return {
    transporter: nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass }
    }),
    from
  };
};

export const sendEmail = async ({ to, subject, text }) => {
  const mail = getTransporter();
  if (!mail) return false;
  await mail.transporter.sendMail({
    from: mail.from,
    to,
    subject,
    text
  });
  return true;
};
