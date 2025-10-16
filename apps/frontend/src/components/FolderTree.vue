<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type { FolderTreeNode } from '@infokes/types';

import TreeNodeItem from './TreeNodeItem.vue';

const props = defineProps<{
  nodes: FolderTreeNode[];
  loading: boolean;
  error: string | null;
  selectedId: string | null;
  expandedIds: string[];
}>();

const emits = defineEmits<{
  (event: 'select', id: string): void;
  (event: 'toggle', id: string): void;
  (event: 'retry'): void;
}>();

const searchTerm = ref('');

const opened = ref<string[]>([...props.expandedIds]);
const active = ref<string[]>(props.selectedId ? [props.selectedId] : []);

watch(
  () => props.expandedIds,
  (value) => {
    if (searchTerm.value.trim().length > 0) {
      return;
    }
    opened.value = [...value];
  }
);

watch(
  () => props.selectedId,
  (value) => {
    active.value = value ? [value] : [];
  }
);

type TreeItem = FolderTreeNode & {
  children: TreeItem[];
};

const cloneNode = (node: FolderTreeNode): FolderTreeNode => ({
  ...node,
  children: node.children.map(cloneNode),
  files: node.files ? [...node.files] : undefined,
});

const filterTree = (
  nodes: FolderTreeNode[],
  term: string
): FolderTreeNode[] => {
  if (!term) {
    return nodes.map(cloneNode);
  }

  return nodes
    .map((node) => {
      const matches = node.name.toLowerCase().includes(term);
      const filteredChildren = filterTree(node.children, term);

      if (matches) {
        return cloneNode(node);
      }

      if (filteredChildren.length > 0) {
        return {
          ...node,
          children: filteredChildren,
          files: node.files ? [...node.files] : undefined,
        };
      }

      return null;
    })
    .filter((node): node is FolderTreeNode => node !== null);
};

const filteredTree = computed(() => {
  const term = searchTerm.value.trim().toLowerCase();
  if (term.length === 0) {
    return props.nodes;
  }
  return filterTree(props.nodes, term);
});

const buildTreeItems = (nodes: FolderTreeNode[]): TreeItem[] =>
  nodes.map<TreeItem>((node) => ({
    ...node,
    children: buildTreeItems(node.children),
  }));

const treeItems = computed<TreeItem[]>(() =>
  buildTreeItems(filteredTree.value)
);

const collectIds = (nodes: FolderTreeNode[]): string[] => {
  const ids: string[] = [];
  for (const node of nodes) {
    ids.push(node.id);
    ids.push(...collectIds(node.children));
  }
  return Array.from(new Set(ids));
};

const clearSearch = () => {
  if (searchTerm.value.length > 0) {
    searchTerm.value = '';
  }
};

const handleToggle = (id: string) => {
  if (opened.value.includes(id)) {
    opened.value = opened.value.filter((value) => value !== id);
  } else {
    opened.value = [...opened.value, id];
  }
  emits('toggle', id);
};

const handleSelect = (id: string) => {
  active.value = [id];
  emits('select', id);
};

const activeId = computed(() => active.value[0] ?? null);

watch(searchTerm, (value) => {
  const term = value.trim();
  if (term.length > 0) {
    opened.value = collectIds(filteredTree.value);
  } else {
    opened.value = [...props.expandedIds];
  }
});

watch(filteredTree, (value) => {
  if (searchTerm.value.trim().length > 0) {
    opened.value = collectIds(value);
  }
});
</script>

<template>
  <v-sheet class="tree-root d-flex flex-column gap-3">
    <v-skeleton-loader
      v-if="props.loading"
      type="list-item-two-line@4"
      class="rounded-lg"
    />

    <v-alert v-else-if="props.error">
      <div class="d-flex align-center justify-space-between w-100">
        <span>{{ props.error }}</span>
        <v-btn
          color="error"
          variant="tonal"
          size="small"
          @click="emits('retry')"
          >Retry</v-btn
        >
      </div>
    </v-alert>

    <div v-else class="tree-wrapper">
      <div class="tree-search" role="search">
        <v-icon icon="mdi-magnify" class="tree-search-icon" />
        <input
          v-model="searchTerm"
          type="search"
          class="tree-search-input"
          placeholder="Cari folder..."
          aria-label="Cari folder"
        />
        <v-btn
          v-if="searchTerm"
          icon
          variant="text"
          size="x-small"
          color="primary"
          class="tree-search-clear"
          @click="clearSearch"
        >
          <v-icon icon="mdi-close" size="16" />
        </v-btn>
      </div>

      <v-alert
        v-if="treeItems.length === 0"
        type="info"
        variant="tonal"
        class="tree-empty"
      >
        Tidak ada folder yang cocok dengan pencarian.
      </v-alert>

      <v-list
        v-else
        variant="tonal"
        rounded="lg"
        class="tree-list"
        role="tree"
        aria-label="Folder tree"
      >
        <TreeNodeItem
          v-for="item in treeItems"
          :key="item.id"
          :node="item"
          :level="0"
          :opened-ids="opened"
          :active-id="activeId"
          :highlight-term="searchTerm"
          @toggle="handleToggle"
          @select="handleSelect"
        />
      </v-list>
    </div>
  </v-sheet>
</template>

<style scoped>
.tree-root {
  height: 100%;
  min-height: 0;
}

.tree-wrapper {
  display: flex;
  flex-direction: column;
  gap: 12px;
  flex: 1;
  min-height: 0;
}

 .tree-search {
   display: flex;
   align-items: center;
   gap: 8px;
   padding: 8px 12px;
   border-radius: 12px;
   background-color: rgba(var(--v-theme-surface), 0.6);
   border: 1px solid rgba(var(--v-theme-on-surface), 0.08);
 }

 .tree-search-icon {
   color: rgba(var(--v-theme-on-surface), 0.5);
 }

 .tree-search-input {
   flex: 1;
   border: none;
   background: transparent;
   color: inherit;
   font: inherit;
   padding: 4px 0;
   outline: none;
 }

 .tree-search-input::placeholder {
   color: rgba(var(--v-theme-on-surface), 0.5);
 }

 .tree-search-clear {
   margin-inline-start: -4px;
 }

.tree-list {
  flex: 1;
  min-height: 0;
  padding: 4px 0;
  overflow-y: auto;
  border-radius: 12px;
  border: 1px solid rgba(var(--v-theme-on-surface), 0.08);
}

.tree-empty {
  border-radius: 12px;
}
</style>
