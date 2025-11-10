-- CreateTable
CREATE TABLE "attachments" (
    "id" SERIAL NOT NULL,
    "uuid" CHAR(36) NOT NULL,
    "vehicle_uuid" CHAR(36) NOT NULL,
    "file_id" VARCHAR(100) NOT NULL,
    "file_name" VARCHAR(255) NOT NULL,
    "mime_type" VARCHAR(100),
    "size" DOUBLE PRECISION,
    "uploaded_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "uploaded_by" VARCHAR(36),

    CONSTRAINT "attachments_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "attachments_uuid_key" ON "attachments"("uuid");

-- AddForeignKey
ALTER TABLE "attachments" ADD CONSTRAINT "attachments_vehicle_uuid_fkey" FOREIGN KEY ("vehicle_uuid") REFERENCES "vehicles"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;
