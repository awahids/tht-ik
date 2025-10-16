<script setup lang="ts">
import { computed } from "vue";
import type { FileNode, FolderNode } from "@infokes/types";

const props = defineProps<{
  selectedFolder: FolderNode | null;
  childFolders: FolderNode[];
  files: FileNode[];
  loading: boolean;
  error: string | null;
}>();

const totalItems = computed(() => props.childFolders.length + props.files.length);

const dateFormatter = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });
const formatDate = (value: string) => dateFormatter.format(new Date(value));
</script>

<template>
  <v-sheet class="content-root d-flex flex-column gap-5">
    <v-skeleton-loader v-if="props.loading" type="text@2, list-item@4" />

    <v-alert v-else-if="props.error" type="error">
      {{ props.error }}
    </v-alert>

    <v-alert v-else-if="!props.selectedFolder" type="info">
      Pilih folder di panel kiri untuk melihat isinya.
    </v-alert>

    <template v-else>
      <section class="content-section">
        <header class="section-header">
          <div class="section-heading">
            <h2 class="section-title">{{ props.selectedFolder.name }}</h2>
            <p class="section-subtitle">
              Updated {{ formatDate(props.selectedFolder.updatedAt) }} · Created
              {{ formatDate(props.selectedFolder.createdAt) }}
            </p>
          </div>
          <div class="section-chips">
            <v-chip size="small" variant="tonal" color="primary">
              {{ props.childFolders.length }} subfolders
            </v-chip>
            <v-chip size="small" variant="tonal" color="secondary">
              {{ props.files.length }} files
            </v-chip>
            <v-chip size="small" variant="tonal" color="success">
              {{ totalItems }} items
            </v-chip>
          </div>
        </header>
      </section>

      <section class="content-section">
        <header class="section-header">
          <span class="section-label">Subfolders</span>
          <v-chip size="x-small" variant="tonal" color="primary">
            {{ props.childFolders.length }}
          </v-chip>
        </header>

        <v-alert v-if="props.childFolders.length === 0" type="info" variant="tonal" class="text-body-2">
          Tidak ada subfolder pada folder ini.
        </v-alert>

        <v-list
          v-else
          density="comfortable"
          class="list-surface"
        >
          <v-list-item
            v-for="folder in props.childFolders"
            :key="folder.id"
            lines="two"
          >
            <template #prepend>
              <v-avatar color="primary" variant="tonal" size="32">
                <v-icon icon="mdi-folder-outline" size="18" />
              </v-avatar>
            </template>
            <v-list-item-title>{{ folder.name }}</v-list-item-title>
            <v-list-item-subtitle>
              {{ folder.childCount }} subfolders · {{ folder.fileCount }} files
            </v-list-item-subtitle>
          </v-list-item>
        </v-list>
      </section>

      <section class="content-section">
        <header class="section-header">
          <span class="section-label">Files</span>
          <v-chip size="x-small" variant="tonal" color="secondary">
            {{ props.files.length }}
          </v-chip>
        </header>

        <v-alert v-if="props.files.length === 0" type="info" variant="tonal" class="text-body-2">
          Tidak ada file di folder ini.
        </v-alert>

        <v-list
          v-else
          density="comfortable"
          class="list-surface"
        >
          <v-list-item
            v-for="file in props.files"
            :key="file.id"
            lines="two"
          >
            <template #prepend>
              <v-avatar color="secondary" variant="tonal" size="32">
                <v-icon icon="mdi-file-outline" size="18" />
              </v-avatar>
            </template>
            <v-list-item-title>{{ file.name }}</v-list-item-title>
            <v-list-item-subtitle class="text-medium-emphasis">
              Updated {{ formatDate(file.updatedAt) }}
            </v-list-item-subtitle>
          </v-list-item>
        </v-list>
      </section>
    </template>
  </v-sheet>
</template>

<style scoped>
.content-root {
  min-height: 360px;
}

.content-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.section-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.section-heading {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.section-title {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
}

.section-subtitle {
  margin: 0;
  font-size: 0.875rem;
  color: rgba(var(--v-theme-on-surface), 0.6);
}

.section-chips {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
}

.section-label {
  font-weight: 600;
}

.list-surface {
  border-radius: 12px;
  border: 1px solid rgba(var(--v-theme-on-surface), 0.08);
  background-color: rgba(var(--v-theme-surface), 0.4);
}
</style>
