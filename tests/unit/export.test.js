import { describe, expect, test } from 'vitest'
import { buildMarkdownExport, getExportFilename } from '../../src/lib/export.js'

describe('export helpers', () => {
  test('builds Markdown content with title heading when body does not start with a heading', () => {
    const note = { title: 'Project ideas', body: 'First line' }

    expect(buildMarkdownExport(note)).toBe('# Project ideas\n\nFirst line\n')
  })

  test('does not duplicate a heading body and uses untitled fallback', () => {
    const note = { title: '', body: '# Existing\n\nBody' }

    expect(buildMarkdownExport(note)).toBe('# Existing\n\nBody\n')
    expect(getExportFilename(note)).toBe('Untitled.md')
  })

  test('sanitizes filenames', () => {
    expect(getExportFilename({ title: 'Plan: QNote / MVP?', body: '' })).toBe('Plan-QNote-MVP.md')
  })
})
