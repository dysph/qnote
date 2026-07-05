export const NOTES_STORAGE_KEY = 'qnote.notes.v1'
export const NOTES_STORAGE_VERSION = 1
export const UNTITLED_NOTE = 'Untitled'

export function createNoteId({
  cryptoRef = globalThis.crypto,
  now = Date.now,
  random = Math.random,
} = {}) {
  if (typeof cryptoRef?.randomUUID === 'function') {
    return cryptoRef.randomUUID()
  }

  return `note-${now().toString(36)}-${random().toString(36).slice(2, 10)}`
}

export function createEmptyNote({ now = new Date().toISOString(), id = createNoteId() } = {}) {
  return {
    id,
    title: '',
    body: '',
    createdAt: now,
    updatedAt: now,
  }
}

export function getNoteDisplayTitle(note) {
  const title = note?.title?.trim()
  return title || UNTITLED_NOTE
}

export function saveNote(note, { title, body, now = new Date().toISOString() }) {
  return {
    ...note,
    title: title.trim(),
    body,
    updatedAt: now,
  }
}

export function applyDraftToNote(note) {
  return {
    title: note?.title ?? '',
    body: note?.body ?? '',
  }
}

export function hasDraftChanges(note, draft) {
  if (!note) return false

  return note.title !== draft.title || note.body !== draft.body
}

export function createNotesState(notes = []) {
  const sortedNotes = sortNotes(notes)

  return {
    notes: sortedNotes,
    selectedId: sortedNotes[0]?.id ?? null,
  }
}

export function sortNotes(notes) {
  return [...notes].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

export function filterNotes(notes, query) {
  const normalizedQuery = query.trim().toLowerCase()
  if (!normalizedQuery) return notes

  return notes.filter((note) => {
    return (
      getNoteDisplayTitle(note).toLowerCase().includes(normalizedQuery) ||
      note.body.toLowerCase().includes(normalizedQuery)
    )
  })
}

export function deleteNoteById(notes, id) {
  const nextNotes = sortNotes(notes.filter((note) => note.id !== id))

  return {
    notes: nextNotes,
    selectedId: nextNotes[0]?.id ?? null,
  }
}

export function loadNotes(payload) {
  try {
    const parsed = typeof payload === 'string' ? JSON.parse(payload) : payload
    if (parsed?.version !== NOTES_STORAGE_VERSION || !Array.isArray(parsed.notes)) {
      return []
    }

    return parsed.notes.filter(isValidNote)
  } catch {
    return []
  }
}

export function serializeNotes(notes) {
  return JSON.stringify({
    version: NOTES_STORAGE_VERSION,
    notes,
  })
}

function isValidNote(note) {
  return (
    note &&
    typeof note.id === 'string' &&
    typeof note.title === 'string' &&
    typeof note.body === 'string' &&
    typeof note.createdAt === 'string' &&
    typeof note.updatedAt === 'string'
  )
}
