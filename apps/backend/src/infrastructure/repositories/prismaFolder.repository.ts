import type { FilesM, FoldersM, PrismaClient } from "@prisma/client";

import type { FileEntity, FolderAggregate } from "../../domain/entities/folder";
import type { FolderRepository } from "../../domain/repositories/folder.repository";

type FolderWithCounts = FoldersM & {
  _count: {
    children: number;
    files: number;
  };
};

export class PrismaFolderRepository implements FolderRepository {
  constructor(private readonly prisma: PrismaClient) {}

  private toFolderAggregate(folder: FolderWithCounts): FolderAggregate {
    return {
      id: folder.id,
      name: folder.name,
      parentId: folder.parentId,
      childCount: folder._count.children,
      fileCount: folder._count.files,
      createdAt: folder.createdAt,
      updatedAt: folder.updatedAt
    };
  }

  private toFileEntity(file: FilesM): FileEntity {
    return {
      id: file.id,
      name: file.name,
      folderId: file.folderId,
      createdAt: file.createdAt,
      updatedAt: file.updatedAt
    };
  }

  async findAllWithCounts(): Promise<FolderAggregate[]> {
    const folders = await this.prisma.foldersM.findMany({
      include: {
        _count: {
          select: {
            children: true,
            files: true
          }
        }
      },
      orderBy: [
        {
          parentId: "asc"
        },
        {
          name: "asc"
        }
      ]
    });

    return folders.map((folder) => this.toFolderAggregate(folder));
  }

  async findById(id: string): Promise<FolderAggregate | null> {
    const folder = await this.prisma.foldersM.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            children: true,
            files: true
          }
        }
      }
    });

    return folder ? this.toFolderAggregate(folder) : null;
  }

  async findChildren(parentId: string | null): Promise<FolderAggregate[]> {
    const folders = await this.prisma.foldersM.findMany({
      where: { parentId },
      include: {
        _count: {
          select: {
            children: true,
            files: true
          }
        }
      },
      orderBy: {
        name: "asc"
      }
    });

    return folders.map((folder) => this.toFolderAggregate(folder));
  }

  async findFilesByFolder(folderId: string): Promise<FileEntity[]> {
    const files = await this.prisma.filesM.findMany({
      where: { folderId },
      orderBy: {
        name: "asc"
      }
    });

    return files.map((file) => this.toFileEntity(file));
  }

  async findAllFiles(): Promise<FileEntity[]> {
    const files = await this.prisma.filesM.findMany({
      orderBy: {
        name: "asc"
      }
    });

    return files.map((file) => this.toFileEntity(file));
  }
}
