import { computed, ref } from "vue";
import type { FileNode, FolderNode, FolderTreeNode } from "@infokes/types";

import { fetchFolderChildren, fetchFolderTree } from "../services/folderApi";

const findPath = (nodes: FolderTreeNode[], targetId: string, trail: string[] = []): string[] | null => {
  for (const node of nodes) {
    const nextTrail = [...trail, node.id];
    if (node.id === targetId) {
      return nextTrail;
    }

    if (node.children.length > 0) {
      const result = findPath(node.children, targetId, nextTrail);
      if (result) {
        return result;
      }
    }
  }

  return null;
};

export const useExplorer = () => {
  const tree = ref<FolderTreeNode[]>([]);
  const treeLoading = ref(false);
  const treeError = ref<string | null>(null);

  const detailsLoading = ref(false);
  const detailsError = ref<string | null>(null);

  const selectedFolder = ref<FolderNode | null>(null);
  const childFolders = ref<FolderNode[]>([]);
  const files = ref<FileNode[]>([]);

  const expandedIds = ref<string[]>([]);

  const isExpanded = (id: string) => expandedIds.value.includes(id);

  const expand = (id: string) => {
    if (!isExpanded(id)) {
      expandedIds.value = [...expandedIds.value, id];
    }
  };

  const collapse = (id: string) => {
    if (isExpanded(id)) {
      expandedIds.value = expandedIds.value.filter((item) => item !== id);
    }
  };

  const toggleExpanded = (id: string) => {
    if (isExpanded(id)) {
      collapse(id);
    } else {
      expand(id);
    }
  };

  const ensureAncestorsExpanded = (id: string) => {
    const path = findPath(tree.value, id);
    if (!path) {
      return;
    }

    for (const ancestorId of path.slice(0, -1)) {
      expand(ancestorId);
    }
  };

  const loadTree = async () => {
    treeLoading.value = true;
    treeError.value = null;

    try {
      const nodes = await fetchFolderTree();
      tree.value = nodes;

      // expand top-level folders by default
      expandedIds.value = nodes.map((node) => node.id);
    } catch (error) {
      treeError.value = error instanceof Error ? error.message : "Failed to load folders";
    } finally {
      treeLoading.value = false;
    }
  };

  const loadFolderDetails = async (id: string) => {
    detailsLoading.value = true;
    detailsError.value = null;

    try {
      const result = await fetchFolderChildren(id);
      selectedFolder.value = result.folder;
      childFolders.value = result.folders;
      files.value = result.files;
      ensureAncestorsExpanded(id);
    } catch (error) {
      detailsError.value = error instanceof Error ? error.message : "Failed to load folder details";
    } finally {
      detailsLoading.value = false;
    }
  };

  const hasSelection = computed(() => selectedFolder.value !== null);

  return {
    tree,
    treeLoading,
    treeError,
    loadTree,
    loadFolderDetails,
    selectedFolder,
    childFolders,
    files,
    detailsLoading,
    detailsError,
    hasSelection,
    expandedIds,
    isExpanded,
    toggleExpanded,
    expand,
    collapse
  };
};
