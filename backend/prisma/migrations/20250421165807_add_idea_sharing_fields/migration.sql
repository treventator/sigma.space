-- AlterTable
ALTER TABLE "CommunityPost" ADD COLUMN     "sourceIdeaId" TEXT;

-- AlterTable
ALTER TABLE "Idea" ADD COLUMN     "sharedAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "CommunityPost_userId_idx" ON "CommunityPost"("userId");

-- CreateIndex
CREATE INDEX "CommunityPost_sourceIdeaId_idx" ON "CommunityPost"("sourceIdeaId");

-- AddForeignKey
ALTER TABLE "CommunityPost" ADD CONSTRAINT "CommunityPost_sourceIdeaId_fkey" FOREIGN KEY ("sourceIdeaId") REFERENCES "Idea"("id") ON DELETE SET NULL ON UPDATE CASCADE;
