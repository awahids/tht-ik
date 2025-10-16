import { prisma } from "./config/prisma";
import { FolderService } from "./application/services/folder.service";
import { PrismaFolderRepository } from "./infrastructure/repositories/prismaFolder.repository";

const folderRepository = new PrismaFolderRepository(prisma);

export const folderService = new FolderService(folderRepository);
