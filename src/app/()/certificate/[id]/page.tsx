import { WindowFrame } from "@/components/ui/window-frame";
import { jwtVerify } from "jose";
import { Trophy } from "lucide-react";
import { getAuthSecret } from "@/lib/server/auth";

interface CertificatePayload {
  id: string;
  name: string;
  teamName: string;
  standing: number;
  eventName: string;
}

const cacheInvalidation = ["1BISON", "2Dandadan"];

export default async function Certificate({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  try {
    const certID = (await params).id;
    const secret = getAuthSecret();
    const { payload: certPayload }: { payload: CertificatePayload } =
      await jwtVerify(certID, secret, {
        issuer: "techhunt-2026",
        audience: "certificate",
      });

    if (
      cacheInvalidation.includes(
        certPayload.standing.toString() + certPayload.teamName,
      )
    ) {
      throw new Error("Invalid Certificate Signature");
    }

    return (
      <div className="min-h-screen bg-hunt-canvas flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <WindowFrame label="CERTIFICATE.SYS" bodyClassName="p-6">
            <div className="space-y-4 text-center mb-6">
              <div className="mx-auto bg-hunt-success/10 w-fit p-3 rounded-full">
                <Trophy className="w-8 h-8 text-hunt-success" />
              </div>
              <div className="text-2xl text-hunt-ink space-y-2">
                <h1 className="font-display font-bold text-hunt-success">
                  TechHunt Certificate
                </h1>
                <p className="text-sm text-hunt-ink-muted">
                  Signature Verified!
                </p>
              </div>
            </div>
            <div className="space-y-4 rounded-lg bg-hunt-canvas-muted p-4">
              <div className="space-y-2">
                <p className="text-sm text-hunt-muted">Participant Name</p>
                <p className="text-lg font-semibold text-hunt-foreground">
                  {certPayload.name}
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-hunt-muted">Team Name</p>
                <p className="text-lg font-semibold text-hunt-foreground">
                  {certPayload.teamName}
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-hunt-muted">Standing</p>
                <p className="text-lg font-semibold text-hunt-foreground">
                  {certPayload.standing <= 10
                    ? certPayload.standing
                    : "Participant"}
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-hunt-muted">Event</p>
                <p className="text-lg font-semibold text-hunt-foreground">
                  {"TechHunt 2026"}
                </p>
              </div>
            </div>
          </WindowFrame>
        </div>
      </div>
    );
  } catch {
    // Invalid cert probably
    return (
      <div className="min-h-screen bg-hunt-canvas flex items-center justify-center">
        <h1 className="m-auto w-fit p-4 text-hunt-foreground font-display">
          Invalid Certificate Signature, Screw you for tryna fake it!
        </h1>
      </div>
    );
  }
}
