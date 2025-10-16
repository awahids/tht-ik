-- CreateTable
CREATE TABLE "FoldersM" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "parentId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FoldersM_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FilesM" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "folderId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FilesM_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "FoldersM_parentId_idx" ON "FoldersM"("parentId");

-- CreateIndex
CREATE UNIQUE INDEX "FoldersM_name_parentId_key" ON "FoldersM"("name", "parentId");

-- CreateIndex
CREATE INDEX "FilesM_folderId_idx" ON "FilesM"("folderId");

-- CreateIndex
CREATE UNIQUE INDEX "FilesM_name_folderId_key" ON "FilesM"("name", "folderId");

-- AddForeignKey
ALTER TABLE "FoldersM" ADD CONSTRAINT "FoldersM_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "FoldersM"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FilesM" ADD CONSTRAINT "FilesM_folderId_fkey" FOREIGN KEY ("folderId") REFERENCES "FoldersM"("id") ON DELETE CASCADE ON UPDATE CASCADE;
