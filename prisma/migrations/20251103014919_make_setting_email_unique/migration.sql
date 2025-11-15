/*
  Warnings:

  - A unique constraint covering the columns `[systemEmail]` on the table `Setting` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Setting_systemEmail_key" ON "Setting"("systemEmail");
