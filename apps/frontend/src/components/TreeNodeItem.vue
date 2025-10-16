<script setup lang="ts">
import { computed } from "vue";
import type { FolderTreeNode } from "@infokes/types";

defineOptions({ name: "TreeNodeItem" });

type TreeItem = FolderTreeNode & {
  children: TreeItem[];
};

const dateFormatter = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });

const props = defineProps<{
  node: TreeItem;
  level: number;
  openedIds: string[];
  activeId: string | null;
  highlightTerm: string;
}>();

const emits = defineEmits<{
  (event: "toggle", id: string): void;
  (event: "select", id: string): void;
}>();

const isOpen = computed(() => props.openedIds.includes(props.node.id));
const isActive = computed(() => props.activeId === props.node.id);
const hasChildren = computed(() => props.node.children.length > 0);

const indentStyle = computed(() => ({
  paddingLeft: `${props.level * 12}px`
}));

const nodeStyle = computed(() => ({
  "--tree-level": `${props.level}`
}));

const handleToggle = () => {
  if (!hasChildren.value) {
    return;
  }
  emits("toggle", props.node.id);
};

const handleSelect = () => {
  emits("select", props.node.id);
};

const hasFolderChildren = computed(() => props.node.childCount > 0);
const hasFileChildren = computed(() => props.node.fileCount > 0);

const metaSummary = computed(() => {
  const parts: string[] = [];
  if (hasFolderChildren.value) {
    const count = props.node.childCount;
    parts.push(`${count} folder${count === 1 ? "" : "s"}`);
  }
  if (hasFileChildren.value) {
    const count = props.node.fileCount;
    parts.push(`${count} file${count === 1 ? "" : "s"}`);
  }
  if (parts.length === 0) {
    return "Empty folder";
  }
  return parts.join(" · ");
});

const nameSegments = computed(() => {
  const term = props.highlightTerm.trim().toLowerCase();
  const value = props.node.name;
  if (!term) {
    return [{ text: value, highlight: false }];
  }

  const segments: Array<{ text: string; highlight: boolean }> = [];
  const lowerValue = value.toLowerCase();
  let searchIndex = 0;

  while (searchIndex < value.length) {
    const matchIndex = lowerValue.indexOf(term, searchIndex);
    if (matchIndex === -1) {
      segments.push({
        text: value.slice(searchIndex),
        highlight: false
      });
      break;
    }

    if (matchIndex > searchIndex) {
      segments.push({
        text: value.slice(searchIndex, matchIndex),
        highlight: false
      });
    }

    segments.push({
      text: value.slice(matchIndex, matchIndex + term.length),
      highlight: true
    });

    searchIndex = matchIndex + term.length;
  }

  return segments;
});

const ariaExpanded = computed(() =>
  hasChildren.value ? String(isOpen.value) : undefined
);

const updatedLabel = computed(() => dateFormatter.format(new Date(props.node.updatedAt)));

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    handleSelect();
    return;
  }

  if (!hasChildren.value) {
    return;
  }

  if (event.key === "ArrowRight" && !isOpen.value) {
    event.preventDefault();
    handleToggle();
  } else if (event.key === "ArrowLeft" && isOpen.value) {
    event.preventDefault();
    handleToggle();
  }
};
</script>

<template>
  <div class="tree-node" :style="nodeStyle">
    <v-list-item
      rounded="lg"
      density="comfortable"
      :active="isActive"
      color="primary"
      lines="two"
      class="tree-item"
      :style="indentStyle"
      @click="handleSelect"
      @keydown="handleKeydown"
      tabindex="0"
      role="treeitem"
      :aria-level="props.level + 1"
      :aria-selected="isActive ? 'true' : 'false'"
      :aria-expanded="ariaExpanded"
      :data-has-children="hasChildren ? 'true' : 'false'"
    >
      <template #prepend>
        <div class="tree-prepend">
          <v-btn
            v-if="hasChildren"
            icon
            variant="text"
            size="x-small"
            color="primary"
            class="tree-toggle"
            @click.stop="handleToggle"
          >
            <v-icon :icon="isOpen ? 'mdi-menu-down' : 'mdi-menu-right'" size="18" />
          </v-btn>
          <span v-else class="toggle-placeholder" />

          <v-icon
            :icon="isOpen ? 'mdi-folder-open' : 'mdi-folder-outline'"
            size="20"
            class="text-medium-emphasis tree-folder-icon"
          />
        </div>
      </template>

      <template #title>
        <div class="tree-title text-body-2 font-weight-medium">
          <template v-for="(segment, index) in nameSegments" :key="index">
            <span :class="{ 'tree-highlight': segment.highlight }">
              {{ segment.text }}
            </span>
          </template>
        </div>
      </template>

      <template #subtitle>
        <div class="tree-subtitle text-caption text-medium-emphasis">
          <span
            class="tree-meta"
            :class="{ 'tree-meta-empty': !hasFolderChildren && !hasFileChildren }"
          >
            {{ metaSummary }}
          </span>
          <span class="tree-separator" aria-hidden="true">•</span>
          <span class="tree-updated">Updated {{ updatedLabel }}</span>
        </div>
      </template>
    </v-list-item>

    <v-expand-transition>
      <v-list
        v-if="isOpen && hasChildren"
        variant="plain"
        density="compact"
        class="tree-children"
        role="group"
      >
        <TreeNodeItem
          v-for="child in props.node.children"
          :key="child.id"
          :node="child"
          :level="props.level + 1"
          :opened-ids="props.openedIds"
          :active-id="props.activeId"
          :highlight-term="props.highlightTerm"
          @toggle="emits('toggle', $event)"
          @select="emits('select', $event)"
        />
      </v-list>
    </v-expand-transition>
  </div>
</template>

<style scoped>
.tree-item {
  cursor: pointer;
  position: relative;
  transition: background-color 0.2s ease, color 0.2s ease;
  min-height: 52px;
}

.tree-item:hover {
  background-color: rgba(var(--v-theme-primary), 0.08);
}

.tree-item:focus-visible {
  outline: 2px solid rgba(var(--v-theme-primary), 0.6);
  outline-offset: 2px;
}

.tree-title {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 2px;
}

.tree-highlight {
  color: rgb(var(--v-theme-primary));
}

.tree-subtitle {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px;
}

.tree-meta-empty {
  opacity: 0.7;
  font-style: italic;
}

.tree-separator {
  color: rgba(var(--v-theme-on-surface), 0.35);
}

.tree-updated {
  color: rgba(var(--v-theme-on-surface), 0.45);
}

.tree-prepend {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-width: 48px;
}

.tree-toggle {
  margin-inline-end: -6px;
}

.toggle-placeholder {
  width: 28px;
  display: inline-flex;
  height: 28px;
  justify-content: center;
  align-items: center;
}

.tree-folder-icon {
  transition: transform 0.2s ease;
  color: rgba(var(--v-theme-on-surface), 0.62);
}

.tree-node :deep(.v-list-item--active) {
  background-color: rgba(var(--v-theme-primary), 0.18) !important;
  color: rgb(var(--v-theme-on-primary)) !important;
}

.tree-children {
  padding-top: 4px;
  padding-bottom: 4px;
}

.v-expand-transition-enter-active,
.v-expand-transition-leave-active {
  transition: all 0.2s ease;
}

.v-expand-transition-enter-from,
.v-expand-transition-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
