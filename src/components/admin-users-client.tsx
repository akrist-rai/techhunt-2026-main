"use client";

import { signup } from "@/actions/signup";
import { useState } from "react";
import { FileUpload } from "@/components/ui/file-upload";
import { HoverBorderGradient } from "@/components/ui/hover-border-gradient";
import { WindowFrame } from "@/components/ui/window-frame";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const REQUIRED_COLUMNS = ["Team Name", "Team ID", "Candidate's Email"] as const;
// Optional — only needed for teams attempting the GH-Actions-delivered
// SSH finale (see src/actions/sshSession.ts), which dispatches under this
// GitHub identity.
const OPTIONAL_GITHUB_COLUMN = "GitHub Username";

export default function AdminUsersClient() {
  const [users, setUsers] = useState<
    {
      username: string;
      password: string;
      email: string;
      github_username?: string;
    }[]
  >([]);
  const [status, setStatus] = useState<
    { type: "error" | "success"; text: string } | null
  >(null);
  const [submitting, setSubmitting] = useState(false);

  const handleFileSelect = async (files: File[]) => {
    const file = files[0];
    if (!file) {
      // The uploader reports its full current list on every change, so an
      // empty list here means the CSV was removed rather than never picked
      // — clear the stale preview instead of leaving it on screen.
      setUsers([]);
      setStatus(null);
      return;
    }

    setStatus(null);

    const text = await file.text();
    const lines = text.split("\n").filter((line) => line.trim());
    if (lines.length < 2) {
      setStatus({ type: "error", text: "That file has no data rows to import." });
      setUsers([]);
      return;
    }
    const headers = lines[0].split(",").map((h) => h.trim());

    const missingColumns = REQUIRED_COLUMNS.filter((c) => !headers.includes(c));
    if (missingColumns.length > 0) {
      setStatus({
        type: "error",
        text: `The CSV is missing required column(s): ${missingColumns.join(", ")}. Found: ${headers.join(", ")}.`,
      });
      setUsers([]);
      return;
    }

    const data = lines.slice(1).map((line) => {
      const values = line.split(",").map((v) => v.trim());
      return Object.fromEntries(headers.map((h, i) => [h, values[i] || ""]));
    });

    const hasGithubColumn = headers.includes(OPTIONAL_GITHUB_COLUMN);
    const newData: {
      username: string;
      password: string;
      email: string;
      github_username?: string;
    }[] = [];

    for (let i = 0; i < data.length; i++) {
      newData.push({
        username: data[i]["Team Name"],
        password: data[i]["Team ID"],
        email: data[i]["Candidate's Email"],
        ...(hasGithubColumn && data[i][OPTIONAL_GITHUB_COLUMN]
          ? { github_username: data[i][OPTIONAL_GITHUB_COLUMN] }
          : {}),
      });
    }

    setUsers(newData);
  };

  const handleCreateUsers = async () => {
    if (submitting) return;
    if (users.length === 0) {
      setStatus({ type: "error", text: "Upload a CSV with users before creating them." });
      return;
    }

    setSubmitting(true);
    setStatus(null);
    try {
      const result = await signup(users);
      if (result?.error) {
        setStatus({ type: "error", text: result.message });
      } else {
        setStatus({ type: "success", text: result?.message ?? "Users created successfully." });
      }
    } catch {
      setStatus({ type: "error", text: "Something went wrong creating users. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full text-hunt-foreground p-6 md:p-8">
      <h1 className="font-display font-extrabold text-3xl md:text-4xl text-hunt-foreground max-w-5xl mx-auto mb-6">
        Manage Users
      </h1>
      {/* white "paper" window — FileUpload/Table below assume a light
          backdrop (their default palette isn't theme-aware), so this
          keeps them on one instead of the dark canvas directly. */}
      <WindowFrame
        label="ADMIN.SYS"
        className="max-w-5xl mx-auto"
        bodyClassName="text-hunt-ink p-6 md:p-8"
      >
        <FileUpload onChange={handleFileSelect} />
        <div className="w-full flex flex-col items-center gap-3 mb-8">
          <HoverBorderGradient
            containerClassName="rounded-full"
            as="button"
            className="bg-hunt-accent text-hunt-ink flex items-center justify-center space-x-4 px-8 sm:w-full disabled:opacity-50 disabled:cursor-not-allowed"
            type="button"
            disabled={submitting || users.length === 0}
            onClick={handleCreateUsers}
          >
            <span className="w-full text-sm text-hunt-ink text-center">
              {submitting ? "Creating…" : "Create Users"}
            </span>
          </HoverBorderGradient>
          {status && (
            <p
              className={
                status.type === "error"
                  ? "text-sm text-red-600 max-w-md text-center"
                  : "text-sm text-green-700 max-w-md text-center"
              }
            >
              {status.text}
            </p>
          )}
        </div>
        {/* Create a table with the users array */}
        {users.length > 0 && (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Username</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Password</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="h-full">
              {users.map((user, idx) => (
                <TableRow key={idx} className="mb-4">
                  <TableCell>{user.username}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>{user.password}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </WindowFrame>
    </div>
  );
}
