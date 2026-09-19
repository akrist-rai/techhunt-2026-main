"use server";

import { Errors } from "@/lib/errors";
import { auth } from "@/lib/server/auth";
import bcrypt from "bcrypt";
import { db } from "@/drizzle";
import { userTable } from "@/drizzle/schema";
import { eq } from "drizzle-orm";
import { sendMail } from "./sendMail";

const MAX_BULK_USERS = 250;
const MAX_FIELD_LENGTH = 160;

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!,
  );
}

function isValidUser(
  value: unknown,
): value is {
  username: string;
  email: string;
  password: string;
  github_username?: string;
} {
  if (!value || typeof value !== "object") return false;
  const user = value as Record<string, unknown>;
  const hasRequired =
    ["username", "email", "password"].every(
      (key) => typeof user[key] === "string" && user[key].trim().length > 0 && user[key].length <= MAX_FIELD_LENGTH,
    ) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.email as string);
  if (!hasRequired) return false;
  // Optional — only teams attempting the GH-Actions-delivered SSH
  // challenge need this attributed.
  if (user.github_username !== undefined) {
    return (
      typeof user.github_username === "string" &&
      user.github_username.length <= MAX_FIELD_LENGTH
    );
  }
  return true;
}

async function updateUser(
  user: {
    username: string;
    email: string;
    password: string;
    github_username?: string;
  },
  raw_pass: string,
) {
  const dbUser = await db.query.userTable.findFirst({
    where: eq(userTable.email, user.email),
  });

  if (!dbUser) {
    await db.insert(userTable).values(user);
    try {
      await sendMail(
        "TechHunt 2026",
        user.email,
        "Welcome to the TechHunt",
        htmlTemplate(user.username, user.email, raw_pass),
      );
    } catch (e) {
      console.error(`Welcome email failed for ${user.email}`, e);
    }
  } else {
    await db.update(userTable).set(user).where(eq(userTable.email, user.email));
  }
}

export async function signup(
  data: {
    username: string;
    email: string;
    password: string;
    github_username?: string;
  }[],
) {
  try {
    const payload = await auth();
    if (payload.role !== "admin") {
      return Errors.AuthError("You are not authorized to perform this action");
    }

    if (!Array.isArray(data) || data.length === 0 || data.length > MAX_BULK_USERS || !data.every(isValidUser)) {
      return Errors.Unsuccessful("Upload 1–250 users with valid names, emails, and passwords.");
    }

    const raw_pass: string[] = [];

    for (let i = 0; i < data.length; i++) {
      raw_pass.push(data[i].password);
      data[i].password = await bcrypt.hash(data[i].password, 10);
    }

    try {
      const finalPromise = [];

      for (let i = 0; i < data.length; i++) {
        finalPromise.push(updateUser(data[i], raw_pass[i]));
      }

      await Promise.all(finalPromise);

      return {
        message: "Sign up successful",
        error: false,
      };
    } catch (e) {
      console.error("Bulk user creation failed", e);
      return Errors.DBError();
    }
  } catch (e) {
    return Errors.AuthError(e);
  }
}

const htmlTemplate = (teamName: string, email: string, password: string) => {
  const safeTeamName = escapeHtml(teamName);
  const safeEmail = escapeHtml(email);
  const safePassword = escapeHtml(password);
  return `
  <!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>IIITV Coding Club - Email Verification</title>
</head>
<body style="font-family: ui-sans-serif, system-ui, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji'; line-height: 1.5; -webkit-text-size-adjust: 100%; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; background-color: #121212; color: #e0e0e0; margin: 0; padding: 0;">
    <div style="display: flex; justify-content: center; align-items: center; min-height: 100vh; background-color: #121212;">
        <div style="max-width: 28rem; margin: 2rem auto;">
            <div style="background-color: #1e1e1e; padding: 1.5rem; border-radius: 0.5rem; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.5), 0 2px 4px -2px rgba(0, 0, 0, 0.3);">
                <div style="display: flex; align-items: center; margin-bottom: 1rem;">
                    <h1 style="font-size: 1.25rem; font-weight: 600; color: #ffffff; margin: 0;">TechHunt 2026</h1>
                </div>
                <div style="background-color: #2a2a2a; padding: 1rem; border-radius: 0.5rem;">
                    <p style="color: #e0e0e0; margin-bottom: 1rem;">Hola! Team ${safeTeamName}👋 TechHunt here...</p>
                    <p style="color: #e0e0e0; margin-bottom: 1rem;">The first step towards the 13 challenges is actually being able to login!</p>
                    <p style="color: #e0e0e0; margin-bottom: 1rem;">So here are your login credentials fellow hunter...</p>
                    <div style="display: inline-flex; align-items: center; justify-content: center; white-space: nowrap; font-size: 0.875rem; font-weight: 500; height: 4rem; padding-left: 1rem; padding-right: 1rem; border: 0.5px solid #bb86fc; color: #ffffff; width: fit-content; border-radius: 0.5rem; text-decoration: none;">
                        <span style="display: inline-flex; color: #ffffff; text-decoration: none; margin: auto; padding: 8px;">Email: ${safeEmail.replace("@", "&#8203;@").replace(".", "&#8203;.")}<br>Pass: ${safePassword}</span>
                    </div>
                    <p style="color: #e0e0e0; margin-top: 1rem;">For all announcements, join our <a href="https://chat.whatsapp.com/ElqeDEwzTPv6syRVmqv6B5" style="text-decoration:none;">WhatsApp Group</a></p>
                    <p style="color: #e0e0e0; margin-top: 1rem;">Happy Hacking!</p>
                    <p style="color: #e0e0e0; margin-top: 1rem;">PS: Don't forget to bring your laptops, headphones and ego.</p>
                </div>
                <p style="color: #8a8a8a; font-size: 0.875rem; margin-top: 0.8rem;">Made with 
                    <img src="https://iiitvcc.vercel.app/heart.png" alt="love" style="display: inline-block; width: 1rem; height: 1rem;">
                    by <a href="https://hacktheplot.vercel.app" style="color: #bb86fc; text-decoration: none;">Team TechHunt</a>
                </p>
                <p style="color: #8a8a8a; font-size: 0.875rem; margin-top: -0.8rem;">Questions? <a href="tel:9074755597" style="color: #bb86fc; text-decoration: none;">Contact Us</a></p>
            </div>
        </div>
    </div>
</body>
</html>

  `;
};
