import type { FileNode, FolderNode, FolderTreeNode } from "@infokes/types";

import type { FileEntity, FolderAggregate } from "../../domain/entities/folder";
import type { FolderRepository } from "../../domain/repositories/folder.repository";
import { NotFoundError } from "../../utils/errors";
import { buildFolderTree } from "../../utils/tree";

const toFolderNode = (folder: FolderAggregate): FolderNode => ({
  id: folder.id,
  name: folder.name,
  parentId: folder.parentId,
  createdAt: folder.createdAt.toISOString(),
  updatedAt: folder.updatedAt.toISOString(),
  childCount: folder.childCount,
  fileCount: folder.fileCount
});

const toFileNode = (file: FileEntity): FileNode => ({
  id: file.id,
  name: file.name,
  parentFolderId: file.folderId,
  createdAt: file.createdAt.toISOString(),
  updatedAt: file.updatedAt.toISOString()
});

export class FolderService {
  constructor(private readonly repository: FolderRepository) {}

  async getTree(): Promise<FolderTreeNode[]> {
    const [folders, files] = await Promise.all([
      this.repository.findAllWithCounts(),
      this.repository.findAllFiles()
    ]);
    return buildFolderTree(folders, files.map(toFileNode));
  }

  async getChildren(folderId: string): Promise<{
    folder: FolderNode;
    folders: FolderNode[];
    files: FileNode[];
  }> {
    const folder = await this.repository.findById(folderId);
    if (!folder) {
      throw new NotFoundError(`Folder with id "${folderId}" was not found`);
    }

    const [folders, files] = await Promise.all([
      this.repository.findChildren(folderId),
      this.repository.findFilesByFolder(folderId)
    ]);

    return {
      folder: toFolderNode(folder),
      folders: folders.map(toFolderNode),
      files: files.map(toFileNode)
    };
  }
}
