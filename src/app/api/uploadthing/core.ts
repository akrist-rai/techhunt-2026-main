import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { auth } from "@/lib/server/auth";

const f = createUploadthing();

// One route: organizer-uploaded downloads (the player rulebook PDF, chapter
// binaries/archives, resource files). Not participant-facing. The admin
// Questions and Resources pages embed this endpoint directly and write the
// resulting URL straight to the database; see src/components/resource-link.tsx
// for how a stored URL (uploaded here or an external link) gets rendered.
export const ourFileRouter = {
  organizerAsset: f({
    pdf: { maxFileSize: "16MB", maxFileCount: 1 },
    blob: { maxFileSize: "64MB", maxFileCount: 1 },
  })
    .middleware(async () => {
      const payload = await auth().catch(() => null);
      if (!payload || payload.role !== "admin") {
        throw new UploadThingError("Unauthorized");
      }
      return { userId: payload.id };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      console.log(
        `[uploadthing] organizerAsset uploaded by ${metadata.userId}: ${file.name} -> ${file.ufsUrl}`,
      );
      return { uploadedBy: metadata.userId };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
