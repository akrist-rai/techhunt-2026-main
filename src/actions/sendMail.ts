"use server";
import nodemailer from "nodemailer";

export const sendMail = async (
  from: string,
  to: string,
  subject: string,
  html: string,
) => {
  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,

    auth: {
      // Was hardcoded to hacktheplot@gmail.com (the fork-origin project's
      // account) — OTP mail can't actually send in production without
      // access to that specific inbox. Use a dedicated account for this
      // event instead; see .env.example.
      user: process.env.GOOGLE_ACCOUNT_EMAIL,
      pass: process.env.GOOGLE_APP_PASSWORD,
    },
  });

  const mail = await transporter.sendMail({
    from: from,
    to: to,
    replyTo: from,
    subject: subject,
    html: html,
  });

  return mail;
};
