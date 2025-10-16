export interface FolderAggregate {
  id: string;
  name: string;
  parentId: string | null;
  childCount: number;
  fileCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface FileEntity {
  id: string;
  name: string;
  folderId: string;
  createdAt: Date;
  updatedAt: Date;
}
