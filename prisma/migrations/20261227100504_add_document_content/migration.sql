/*
  Warnings:

  - A unique constraint covering the columns `[knowledgeBaseId,sourceKey]` on the table `Document` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Document" ADD COLUMN     "rawContent" TEXT,
ADD COLUMN     "sourceKey" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Document_knowledgeBaseId_sourceKey_key" ON "Document"("knowledgeBaseId", "sourceKey");
