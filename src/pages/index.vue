<template>
  <q-layout view="hHh Lpr fFf" class="qnote-shell">
    <q-page-container>
      <q-page class="qnote-page">
        <aside v-show="showListPane" class="notes-sidebar" aria-label="Notes list">
          <div class="sidebar-header">
            <div>
              <p class="eyebrow">Local notes</p>
              <h1>QNote</h1>
            </div>
            <q-btn
              round
              unelevated
              color="secondary"
              text-color="dark"
              icon="add"
              aria-label="New note"
              data-testid="new-note"
              @click="createNote"
            />
          </div>

          <q-input
            v-model="store.searchQuery"
            dense
            borderless
            class="search-input"
            placeholder="Search notes"
            data-testid="search-input"
          >
            <template #prepend>
              <q-icon name="search" />
            </template>
          </q-input>

          <div class="notes-list">
            <q-list separator>
              <q-item
                v-for="note in store.filteredNotes"
                :key="note.id"
                clickable
                class="note-row"
                :active="note.id === store.selectedId"
                active-class="note-row--active"
                data-testid="note-row"
                @click="selectNote(note.id)"
              >
                <q-item-section>
                  <q-item-label class="note-title">{{ store.displayTitle(note) }}</q-item-label>
                  <q-item-label caption lines="2">{{ getNoteSnippet(note) }}</q-item-label>
                  <q-item-label caption class="note-date">{{
                    formatDate(note.updatedAt)
                  }}</q-item-label>
                </q-item-section>
              </q-item>
            </q-list>

            <div v-if="!store.hasNotes" class="empty-list">
              No notes yet. Create one to start writing.
            </div>
            <div v-else-if="store.filteredNotes.length === 0" class="empty-list">
              No matching notes
            </div>
          </div>
        </aside>

        <main v-show="showDetailPane" class="note-workspace">
          <header class="workspace-toolbar">
            <q-btn
              v-if="isMobileLayout"
              flat
              dense
              icon="chevron_left"
              label="Notes"
              no-caps
              class="back-button"
              @click="closeMobileDetail"
            />

            <div class="toolbar-spacer" />

            <span v-if="store.isDirty" class="dirty-state" data-testid="dirty-state">Unsaved</span>
            <span v-else-if="store.currentNote" class="saved-state">Saved</span>

            <q-btn
              flat
              dense
              icon="save"
              label="Save"
              no-caps
              :disable="!store.currentNote"
              data-testid="save-note"
              @click="store.saveCurrentNote"
            />
            <q-btn
              flat
              dense
              icon="download"
              label="Export .md"
              no-caps
              :disable="!store.currentNote"
              data-testid="export-note"
              @click="exportCurrentNote"
            />
            <q-btn
              flat
              dense
              icon="delete"
              color="negative"
              aria-label="Delete note"
              :disable="!store.currentNote"
              data-testid="delete-note"
              @click="confirmDelete"
            />
          </header>

          <section v-if="store.currentNote" class="editor-shell">
            <q-input
              v-model="store.draftTitle"
              borderless
              class="title-input"
              placeholder="Title"
              data-testid="title-input"
            />

            <div v-if="isMobileLayout" class="mobile-mode-toggle">
              <q-btn-toggle
                v-model="mobileMode"
                unelevated
                no-caps
                toggle-color="primary"
                color="paper"
                text-color="dark"
                :options="[
                  { label: 'Edit', value: 'edit' },
                  { label: 'Preview', value: 'preview' },
                ]"
              />
            </div>

            <div class="editor-grid" :class="{ 'editor-grid--preview-only': showPreviewOnly }">
              <q-input
                v-show="!showPreviewOnly"
                v-model="store.draftBody"
                type="textarea"
                borderless
                autogrow
                class="body-input"
                placeholder="Start writing in Markdown..."
                data-testid="body-input"
              />

              <article
                v-show="!showEditOnly"
                class="markdown-preview"
                data-testid="markdown-preview"
                v-html="renderedMarkdown"
              />
            </div>
          </section>

          <section v-else class="empty-detail">
            <q-icon name="sticky_note_2" />
            <h2>No note selected</h2>
            <p>Create a note to start writing.</p>
            <q-btn
              unelevated
              color="secondary"
              text-color="dark"
              icon="add"
              label="New note"
              no-caps
              @click="createNote"
            />
          </section>
        </main>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { Dialog, date } from 'quasar'
import { downloadMarkdownNote } from '@/lib/export.js'
import { renderMarkdown } from '@/lib/markdown.js'
import { useNotesStore } from '@/stores/notes-store.js'

const store = useNotesStore()
const mobileDetailOpen = ref(false)
const mobileMode = ref('edit')
const isMobileLayout = ref(false)
let mobileMediaQuery

const showListPane = computed(() => !isMobileLayout.value || !mobileDetailOpen.value)
const showDetailPane = computed(() => !isMobileLayout.value || mobileDetailOpen.value)
const showEditOnly = computed(() => isMobileLayout.value && mobileMode.value === 'edit')
const showPreviewOnly = computed(() => isMobileLayout.value && mobileMode.value === 'preview')
const renderedMarkdown = computed(() => renderMarkdown(store.draftBody))
const draftNoteForExport = computed(() => {
  if (!store.currentNote) return null

  return {
    ...store.currentNote,
    title: store.draftTitle,
    body: store.draftBody,
  }
})

onMounted(() => {
  mobileMediaQuery = window.matchMedia('(max-width: 1023px)')
  syncMobileLayout(mobileMediaQuery)
  if (typeof mobileMediaQuery.addEventListener === 'function') {
    mobileMediaQuery.addEventListener('change', syncMobileLayout)
  } else {
    mobileMediaQuery.addListener(syncMobileLayout)
  }
})

onUnmounted(() => {
  if (typeof mobileMediaQuery?.removeEventListener === 'function') {
    mobileMediaQuery.removeEventListener('change', syncMobileLayout)
  } else {
    mobileMediaQuery?.removeListener(syncMobileLayout)
  }
})

async function createNote() {
  if (!(await resolveDirtyChanges())) return

  store.createNote()
  mobileDetailOpen.value = true
  mobileMode.value = 'edit'
}

async function selectNote(id) {
  if (id === store.selectedId) {
    mobileDetailOpen.value = true
    return
  }

  if (!(await resolveDirtyChanges())) return

  store.selectNote(id)
  mobileDetailOpen.value = true
  mobileMode.value = 'edit'
}

async function closeMobileDetail() {
  if (!(await resolveDirtyChanges())) return

  mobileDetailOpen.value = false
}

function confirmDelete() {
  Dialog.create({
    title: 'Delete note?',
    message: 'This permanently removes the current note from this browser.',
    ok: { label: 'Delete', color: 'negative', unelevated: true },
    cancel: { label: 'Cancel', flat: true },
  }).onOk(() => {
    store.deleteCurrentNote()
    if (!store.currentNote) {
      mobileDetailOpen.value = false
    }
  })
}

function exportCurrentNote() {
  if (!draftNoteForExport.value) return

  downloadMarkdownNote(draftNoteForExport.value)
}

function resolveDirtyChanges() {
  if (!store.isDirty) return Promise.resolve(true)

  return new Promise((resolve) => {
    let resolved = false

    Dialog.create({
      title: 'Unsaved changes',
      message: 'Save this note before leaving it?',
      ok: { label: 'Save', color: 'primary', unelevated: true },
      cancel: { label: 'Discard', flat: true },
    })
      .onOk(() => {
        resolved = true
        store.saveCurrentNote()
        resolve(true)
      })
      .onCancel(() => {
        resolved = true
        store.discardDraft()
        resolve(true)
      })
      .onDismiss(() => {
        if (!resolved) resolve(false)
      })
  })
}

function getNoteSnippet(note) {
  return note.body.trim().split('\n').find(Boolean) || 'No additional text'
}

function formatDate(value) {
  return date.formatDate(value, 'MMM D, HH:mm')
}

function syncMobileLayout(event) {
  isMobileLayout.value = event.matches
  if (!event.matches) {
    mobileDetailOpen.value = false
  }
}
</script>
