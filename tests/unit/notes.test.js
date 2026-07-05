import { describe, expect, test } from 'vitest'
import {
  applyDraftToNote,
  createEmptyNote,
  createNoteId,
  createNotesState,
  deleteNoteById,
  filterNotes,
  getNoteDisplayTitle,
  hasDraftChanges,
  loadNotes,
  saveNote,
  serializeNotes,
} from '../../src/lib/notes.js'

describe('notes helpers', () => {
  test('creates a new note with an untitled display fallback', () => {
    const note = createEmptyNote({ now: '2026-07-05T10:00:00.000Z', id: 'note-1' })

    expect(note).toMatchObject({
      id: 'note-1',
      title: '',
      body: '',
      createdAt: '2026-07-05T10:00:00.000Z',
      updatedAt: '2026-07-05T10:00:00.000Z',
    })
    expect(getNoteDisplayTitle(note)).toBe('Untitled')
  })

  test('creates ids when crypto.randomUUID is unavailable', () => {
    const id = createNoteId({
      cryptoRef: {},
      now: () => 1783260000000,
      random: () => 0.123456789,
    })

    expect(id).toBe('note-mr7uym80-4fzzzxjy')
  })

  test('saves a draft and updates the modified timestamp without changing creation time', () => {
    const note = createEmptyNote({ now: '2026-07-05T10:00:00.000Z', id: 'note-1' })

    const saved = saveNote(note, {
      title: ' Project ideas ',
      body: '# Hello',
      now: '2026-07-05T10:10:00.000Z',
    })

    expect(saved).toMatchObject({
      id: 'note-1',
      title: 'Project ideas',
      body: '# Hello',
      createdAt: '2026-07-05T10:00:00.000Z',
      updatedAt: '2026-07-05T10:10:00.000Z',
    })
  })

  test('detects dirty drafts and applies saved data back to a note', () => {
    const note = saveNote(createEmptyNote({ now: '2026-07-05T10:00:00.000Z', id: 'note-1' }), {
      title: 'Reading list',
      body: '- Book',
      now: '2026-07-05T10:01:00.000Z',
    })

    expect(hasDraftChanges(note, { title: 'Reading list', body: '- Book' })).toBe(false)
    expect(hasDraftChanges(note, { title: 'Reading list', body: '- Book\n- Article' })).toBe(true)
    expect(applyDraftToNote(note, { title: 'Reading list', body: '- Book' })).toEqual({
      title: 'Reading list',
      body: '- Book',
    })
  })

  test('loads only valid notes and serializes in the storage envelope', () => {
    const valid = createEmptyNote({ now: '2026-07-05T10:00:00.000Z', id: 'note-1' })
    const payload = JSON.stringify({ version: 1, notes: [valid, { title: 'missing id' }] })

    expect(loadNotes(payload)).toEqual([valid])
    expect(loadNotes('not json')).toEqual([])
    expect(serializeNotes([valid])).toBe(JSON.stringify({ version: 1, notes: [valid] }))
  })

  test('creates state, filters notes, and deletes the selected note predictably', () => {
    const notes = [
      saveNote(createEmptyNote({ now: '2026-07-05T10:00:00.000Z', id: 'a' }), {
        title: 'Project ideas',
        body: 'Launch notes',
        now: '2026-07-05T10:01:00.000Z',
      }),
      saveNote(createEmptyNote({ now: '2026-07-05T10:02:00.000Z', id: 'b' }), {
        title: 'Reading',
        body: 'Markdown guide',
        now: '2026-07-05T10:03:00.000Z',
      }),
    ]

    expect(createNotesState(notes)).toMatchObject({ selectedId: 'b' })
    expect(filterNotes(notes, 'mark')).toHaveLength(1)
    expect(filterNotes(notes, 'ideas')[0].id).toBe('a')
    expect(deleteNoteById(notes, 'b')).toMatchObject({ notes: [notes[0]], selectedId: 'a' })
    expect(deleteNoteById([notes[0]], 'a')).toMatchObject({ notes: [], selectedId: null })
  })
})
