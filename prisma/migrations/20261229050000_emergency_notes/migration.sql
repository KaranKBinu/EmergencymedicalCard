CREATE TABLE IF NOT EXISTS "EmergencyNote" (
    "noteId" VARCHAR(64) NOT NULL,
    "payload" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "EmergencyNote_pkey" PRIMARY KEY ("noteId")
);
