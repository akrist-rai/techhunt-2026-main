import { NextRequest, NextResponse } from "next/server";
import { SignJWT } from "jose";
import { auth, getAuthSecret } from "@/lib/server/auth";

type CertificatePayload = {
  name: string;
  teamName: string;
  standing: number;
};

function isCertificatePayload(value: unknown): value is CertificatePayload {
  if (!value || typeof value !== "object") return false;
  const data = value as Record<string, unknown>;
  return (
    typeof data.name === "string" &&
    data.name.length > 0 &&
    data.name.length <= 160 &&
    typeof data.teamName === "string" &&
    data.teamName.length > 0 &&
    data.teamName.length <= 160 &&
    Number.isInteger(data.standing) &&
    (data.standing as number) > 0
  );
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (session.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const origin = req.headers.get("origin");
    if (origin && origin !== req.nextUrl.origin) {
      return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
    }

    const body: unknown = await req.json();
    if (!isCertificatePayload(body)) {
      return NextResponse.json({ error: "Invalid certificate data" }, { status: 400 });
    }

    const token = await new SignJWT({ ...body, tokenUse: "certificate" })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setIssuer("techhunt-2026")
      .setAudience("certificate")
      .setExpirationTime("1y")
      .sign(getAuthSecret());
    const host = process.env.HOST;
    if (!host) throw new Error("HOST is not configured");
    const url = new URL(`/certificate/${token}`, host).toString();

    return NextResponse.json({ url });
  } catch {
    return NextResponse.json({ error: "Unable to sign certificate" }, { status: 500 });
  }
}
