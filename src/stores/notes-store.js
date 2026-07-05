import { defineStore, acceptHMRUpdate } from 'pinia'
import { LocalStorage } from 'quasar'
import {
  NOTES_STORAGE_KEY,
  applyDraftToNote,
  createEmptyNote,
  createNotesState,
  deleteNoteById,
  filterNotes,
  getNoteDisplayTitle,
  hasDraftChanges,
  loadNotes,
  saveNote,
  serializeNotes,
  sortNotes,
} from '@/lib/notes.js'

export const useNotesStore = defineStore('notes', {
  state: () => {
    const loadedNotes = loadNotes(LocalStorage.getItem(NOTES_STORAGE_KEY))
    const { notes, selectedId } = createNotesState(loadedNotes)
    const selectedNote = notes.find((note) => note.id === selectedId)
    const draft = applyDraftToNote(selectedNote)

    return {
      notes,
      selectedId,
      searchQuery: '',
      draftTitle: draft.title,
      draftBody: draft.body,
    }
  },

  getters: {
    currentNote: (state) => state.notes.find((note) => note.id === state.selectedId) ?? null,
    filteredNotes: (state) => filterNotes(state.notes, state.searchQuery),
    hasNotes: (state) => state.notes.length > 0,
    isDirty(state) {
      const note = state.notes.find((item) => item.id === state.selectedId)
      return hasDraftChanges(note, { title: state.draftTitle, body: state.draftBody })
    },
  },

  actions: {
    createNote() {
      const note = createEmptyNote()

      this.notes = sortNotes([note, ...this.notes])
      this.selectedId = note.id
      this.loadDraft(note)
      this.persist()
    },

    selectNote(id) {
      const note = this.notes.find((item) => item.id === id)
      if (!note) return

      this.selectedId = id
      this.loadDraft(note)
    },

    saveCurrentNote() {
      if (!this.currentNote) {
        this.createNote()
      }

      const note = this.currentNote
      const saved = saveNote(note, {
        title: this.draftTitle,
        body: this.draftBody,
      })

      this.notes = sortNotes(this.notes.map((item) => (item.id === saved.id ? saved : item)))
      this.selectedId = saved.id
      this.loadDraft(saved)
      this.persist()
    },

    discardDraft() {
      this.loadDraft(this.currentNote)
    },

    deleteCurrentNote() {
      if (!this.currentNote) return

      const { notes, selectedId } = deleteNoteById(this.notes, this.currentNote.id)
      this.notes = notes
      this.selectedId = selectedId
      this.loadDraft(this.currentNote)
      this.persist()
    },

    loadDraft(note) {
      const draft = applyDraftToNote(note)

      this.draftTitle = draft.title
      this.draftBody = draft.body
    },

    persist() {
      LocalStorage.set(NOTES_STORAGE_KEY, serializeNotes(this.notes))
    },

    displayTitle(note) {
      return getNoteDisplayTitle(note)
    },
  },
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useNotesStore, import.meta.hot))
}
