/*
  Warnings:

  - You are about to drop the column `technical_sheet` on the `vehicles` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[name]` on the table `funding_sources` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[name]` on the table `vehicle_states` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "suppliers" ALTER COLUMN "tax_id" DROP NOT NULL;

-- AlterTable
ALTER TABLE "vehicles" DROP COLUMN "technical_sheet",
ALTER COLUMN "year" DROP NOT NULL,
ALTER COLUMN "vin" DROP NOT NULL,
ALTER COLUMN "mileage" DROP NOT NULL,
ALTER COLUMN "supplier_uuid" DROP NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "funding_sources_name_key" ON "funding_sources"("name");

-- CreateIndex
CREATE UNIQUE INDEX "vehicle_states_name_key" ON "vehicle_states"("name");
