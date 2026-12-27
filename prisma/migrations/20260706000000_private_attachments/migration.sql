CREATE TABLE "MedicalAttachment" (
  "id" TEXT PRIMARY KEY,
  "ownerEmail" TEXT NOT NULL REFERENCES "User"("email") ON DELETE CASCADE ON UPDATE CASCADE,
  "contentType" TEXT NOT NULL,
  "content" BYTEA NOT NULL
);

CREATE INDEX "MedicalAttachment_ownerEmail_idx" ON "MedicalAttachment"("ownerEmail");
