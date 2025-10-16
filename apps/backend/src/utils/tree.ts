import type { FileNode, FolderTreeNode } from "@infokes/types";

import type { FolderAggregate } from "../domain/entities/folder";

const mapFolderToTreeNode = (folder: FolderAggregate): FolderTreeNode => ({
  id: folder.id,
  name: folder.name,
  parentId: folder.parentId,
  createdAt: folder.createdAt.toISOString(),
  updatedAt: folder.updatedAt.toISOString(),
  childCount: folder.childCount,
  fileCount: folder.fileCount,
  children: [],
  files: []
});

const sortTree = (nodes: FolderTreeNode[]) => {
  nodes.sort((a, b) => a.name.localeCompare(b.name));
  for (const node of nodes) {
    if (node.children.length > 0) {
      sortTree(node.children);
    }
    if (node.files && node.files.length > 0) {
      node.files.sort((a, b) => a.name.localeCompare(b.name));
    }
  }
};

const groupFilesByFolder = (files: FileNode[]) => {
  const byFolder = new Map<string, FileNode[]>();
  for (const file of files) {
    if (!byFolder.has(file.parentFolderId)) {
      byFolder.set(file.parentFolderId, []);
    }
    byFolder.get(file.parentFolderId)!.push(file);
  }
  return byFolder;
};

export const buildFolderTree = (
  folders: FolderAggregate[],
  files: FileNode[]
): FolderTreeNode[] => {
  const byId = new Map<string, FolderTreeNode>();
  const roots: FolderTreeNode[] = [];

  for (const folder of folders) {
    byId.set(folder.id, mapFolderToTreeNode(folder));
  }

  const filesByFolder = groupFilesByFolder(files);

  for (const [folderId, folderFiles] of filesByFolder) {
    const node = byId.get(folderId);
    if (node) {
      node.files = folderFiles;
    }
  }

  for (const folder of folders) {
    const node = byId.get(folder.id);
    if (!node) {
      continue;
    }

    if (node.parentId) {
      const parent = byId.get(node.parentId);
      if (parent) {
        parent.children.push(node);
      } else {
        roots.push(node);
      }
    } else {
      roots.push(node);
    }
  }

  sortTree(roots);

  return roots;
};
