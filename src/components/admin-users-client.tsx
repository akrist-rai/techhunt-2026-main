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

export default function AdminUsersClient() {
  const [users, setUsers] = useState<
    { username: string; password: string; email: string }[]
  >([]);
  const handleFileSelect = async (files: File[]) => {
    const file = files[0];
    if (!file) return;

    const text = await file.text();
    const lines = text.split("\n").filter((line) => line.trim());
    const headers = lines[0].split(",").map((h) => h.trim());

    const data = lines.slice(1).map((line) => {
      const values = line.split(",").map((v) => v.trim());
      return Object.fromEntries(headers.map((h, i) => [h, values[i] || ""]));
    });

    const newData: { username: string; password: string; email: string }[] = [];

    for (let i = 0; i < data.length; i++) {
      newData.push({
        username: data[i]["Team Name"],
        password: data[i]["Team ID"],
        email: data[i]["Candidate's Email"],
      });
    }

    setUsers(newData);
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
        <div className="w-full flex flex-row justify-center mb-8">
          <HoverBorderGradient
            containerClassName="rounded-full"
            as="button"
            className="bg-hunt-accent text-hunt-ink flex items-center space-x-4 px-8 sm:w-full"
            type="submit"
          >
            <span
              className="w-full text-sm text-hunt-ink"
              onClick={async () => {
                const smth = await signup(users);
                console.log(smth);
              }}
            >
              Create Users
            </span>
          </HoverBorderGradient>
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
