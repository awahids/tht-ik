import type { FolderTreeNode, FolderNode, FileNode } from "@infokes/types";

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3001/api/v1").replace(/\/$/, "");

type ApiData<T> = {
  data: T;
};

const handleResponse = async <T>(response: Response): Promise<T> => {
  if (!response.ok) {
    const errorBody = await response.json().catch(() => undefined);
    const message = errorBody?.error?.message ?? `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return response.json() as Promise<T>;
};

export const fetchFolderTree = async (): Promise<FolderTreeNode[]> => {
  const response = await fetch(`${API_BASE}/folders/tree`, {
    headers: {
      Accept: "application/json"
    }
  });

  const payload = await handleResponse<ApiData<FolderTreeNode[]>>(response);
  return payload.data;
};

export const fetchFolderChildren = async (folderId: string): Promise<{
  folder: FolderNode;
  folders: FolderNode[];
  files: FileNode[];
}> => {
  const response = await fetch(`${API_BASE}/folders/${folderId}/children`, {
    headers: {
      Accept: "application/json"
    }
  });

  const payload = await handleResponse<
    ApiData<{
      folder: FolderNode;
      folders: FolderNode[];
      files: FileNode[];
    }>
  >(response);

  return payload.data;
};
