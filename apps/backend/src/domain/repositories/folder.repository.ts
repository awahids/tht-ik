import type { FileEntity, FolderAggregate } from "../entities/folder";

export interface FolderRepository {
  findAllWithCounts(): Promise<FolderAggregate[]>;
  findById(id: string): Promise<FolderAggregate | null>;
  findChildren(parentId: string | null): Promise<FolderAggregate[]>;
  findFilesByFolder(folderId: string): Promise<FileEntity[]>;
  findAllFiles(): Promise<FileEntity[]>;
}
