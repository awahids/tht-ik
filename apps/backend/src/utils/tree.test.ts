import { describe, expect, test } from "bun:test";

import type { FileNode } from "@infokes/types";

import type { FolderAggregate } from "../domain/entities/folder";
import { buildFolderTree } from "./tree";

const makeFolder = (overrides: Partial<FolderAggregate>): FolderAggregate => ({
  id: overrides.id ?? "folder-id",
  name: overrides.name ?? "Folder",
  parentId: overrides.parentId ?? null,
  childCount: overrides.childCount ?? 0,
  fileCount: overrides.fileCount ?? 0,
  createdAt: overrides.createdAt ?? new Date("2024-01-01T00:00:00Z"),
  updatedAt: overrides.updatedAt ?? new Date("2024-01-01T00:00:00Z")
});

const makeFile = (overrides: Partial<FileNode>): FileNode => ({
  id: overrides.id ?? "file-id",
  name: overrides.name ?? "File",
  parentFolderId: overrides.parentFolderId ?? "folder-id",
  createdAt:
    overrides.createdAt ?? new Date("2024-01-05T00:00:00Z").toISOString(),
  updatedAt:
    overrides.updatedAt ?? new Date("2024-01-06T00:00:00Z").toISOString()
});

describe("buildFolderTree", () => {
  test("builds nested structure and attaches files to the correct node", () => {
    const folders: FolderAggregate[] = [
      makeFolder({ id: "root", name: "Root", childCount: 1 }),
      makeFolder({
        id: "child",
        name: "Child",
        parentId: "root",
        fileCount: 1
      })
    ];

    const files: FileNode[] = [
      makeFile({ id: "file-1", name: "Specs.pdf", parentFolderId: "child" })
    ];

    const tree = buildFolderTree(folders, files);

    expect(tree).toHaveLength(1);
    expect(tree[0].id).toBe("root");
    expect(tree[0].children).toHaveLength(1);

    const child = tree[0].children[0];

    expect(child.id).toBe("child");
    expect(child.files?.map((file) => file.id)).toEqual(["file-1"]);
  });

  test("sorts folders and files alphabetically at every level", () => {
    const folders: FolderAggregate[] = [
      makeFolder({ id: "root", name: "Root", childCount: 2 }),
      makeFolder({ id: "zeta", name: "Zeta", parentId: "root" }),
      makeFolder({ id: "alpha", name: "Alpha", parentId: "root", fileCount: 2 })
    ];

    const files: FileNode[] = [
      makeFile({
        id: "file-2",
        name: "beta.txt",
        parentFolderId: "alpha"
      }),
      makeFile({
        id: "file-1",
        name: "alpha.txt",
        parentFolderId: "alpha"
      })
    ];

    const tree = buildFolderTree(folders, files);

    const childNames = tree[0].children.map((folder) => folder.name);
    expect(childNames).toEqual(["Alpha", "Zeta"]);

    const fileNames =
      tree[0].children[0].files?.map((file) => file.name) ?? [];
    expect(fileNames).toEqual(["alpha.txt", "beta.txt"]);
  });

  test("promotes nodes with missing parents to roots", () => {
    const folders: FolderAggregate[] = [
      makeFolder({ id: "root", name: "Root" }),
      makeFolder({
        id: "orphan",
        name: "Orphan",
        parentId: "missing-parent"
      })
    ];

    const tree = buildFolderTree(folders, []);

    const rootIds = tree.map((folder) => folder.id);
    expect(rootIds).toContain("root");
    expect(rootIds).toContain("orphan");
    expect(rootIds).toHaveLength(2);
  });
});
