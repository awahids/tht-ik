<script setup lang="ts">
import { computed, onMounted } from "vue";

import FolderContent from "./components/FolderContent.vue";
import FolderTree from "./components/FolderTree.vue";
import { useExplorer } from "./composables/useExplorer";

const {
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
  expandedIds,
  toggleExpanded
} = useExplorer();

onMounted(() => {
  loadTree();
});

const totalFolderCount = computed(() => {
  const countDescendants = (nodes: typeof tree.value): number =>
    nodes.reduce((acc, node) => acc + 1 + countDescendants(node.children), 0);

  return countDescendants(tree.value);
});

const handleSelect = (id: string) => {
  loadFolderDetails(id);
};

const handleToggle = (id: string) => {
  toggleExpanded(id);
};
</script>

<template>
  <v-app>
    <v-app-bar flat color="surface" height="64">
      <v-toolbar-title class="text-h5 font-weight-medium">Infokes Explorer</v-toolbar-title>
      <v-spacer />
      <v-chip variant="tonal" color="primary" prepend-icon="mdi-folder-outline">
        {{ totalFolderCount }} folders
      </v-chip>
    </v-app-bar>

    <v-main>
      <v-container fluid class="explorer-container py-6 px-4 px-md-8">
        <v-row class="g-6" align="stretch">
          <v-col cols="12" md="4" lg="3">
            <v-card class="pane-card h-100" variant="outlined">
              <v-card-title class="d-flex align-center justify-space-between">
                <span class="text-subtitle-1 font-weight-medium">Folder Tree</span>
                <div class="d-flex align-center" style="gap: 8px">
                  <v-chip size="x-small" variant="tonal" color="primary" class="text-caption">
                    {{ tree.length }} root
                  </v-chip>
                  <v-btn size="small" variant="text" icon="mdi-refresh" @click="loadTree" />
                </div>
              </v-card-title>
              <v-card-subtitle class="text-medium-emphasis">Pilih folder untuk melihat isinya</v-card-subtitle>
              <v-divider />
              <v-card-text class="pane-content">
                <FolderTree
                  :nodes="tree"
                  :loading="treeLoading"
                  :error="treeError"
                  :selected-id="selectedFolder?.id ?? null"
                  :expanded-ids="expandedIds"
                  @select="handleSelect"
                  @toggle="handleToggle"
                  @retry="loadTree"
                />
              </v-card-text>
            </v-card>
          </v-col>
          <v-col cols="12" md="8" lg="9">
            <div class="pane-sticky">
              <v-card class="pane-card" variant="outlined">
                <v-card-title class="text-subtitle-1 font-weight-medium">
                  Folder Details
                </v-card-title>
                <v-card-subtitle class="text-medium-emphasis">
                  Lihat subfolder dan file secara cepat.
                </v-card-subtitle>
                <v-divider />
                <v-card-text class="pane-content">
                  <FolderContent
                    :selected-folder="selectedFolder ?? null"
                    :child-folders="childFolders"
                    :files="files"
                    :loading="detailsLoading"
                    :error="detailsError"
                  />
                </v-card-text>
              </v-card>
            </div>
          </v-col>
        </v-row>
      </v-container>
    </v-main>
  </v-app>
</template>

<style scoped>
.explorer-container {
  min-height: calc(100vh - 64px);
}

.pane-card {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.pane-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding-top: 16px;
}

.pane-content :deep(.tree-root) {
  flex: 1;
}

.pane-sticky {
  position: sticky;
  top: calc(64px + 24px);
  display: flex;
  flex-direction: column;
  gap: 0;
}

@media (max-width: 960px) {
  .pane-sticky {
    position: static;
  }
}
</style>
