import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { auth } from "@/lib/server/auth";

const f = createUploadthing();

// One route: organizer-uploaded downloads (the player rulebook PDF, chapter
// binaries/archives). Not participant-facing — every upload here ends up
// pasted into content.ts as an asset URL by hand, the same way a
// public/story-assets/... path is today (see src/components/resource-link.tsx,
// which renders any URL regardless of where it's hosted).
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
