export interface FileNode {
  id: string;
  name: string;
  parentFolderId: string;
  createdAt: string;
  updatedAt: string;
}

export interface FolderNode {
  id: string;
  name: string;
  parentId: string | null;
  createdAt: string;
  updatedAt: string;
  childCount: number;
  fileCount: number;
}

export interface FolderTreeNode extends FolderNode {
  children: FolderTreeNode[];
  files?: FileNode[];
}

export interface ApiResponse<T> {
  data: T;
}

export interface FolderTreeResponse extends ApiResponse<FolderTreeNode[]> {}

export interface FolderChildrenResponse extends ApiResponse<{
  folder: FolderNode;
  folders: FolderNode[];
  files: FileNode[];
}> {}
