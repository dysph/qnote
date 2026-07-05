import { getNoteDisplayTitle } from './notes.js'

export function buildMarkdownExport(note) {
  const body = note.body.trimEnd()
  const hasHeading = /^#\s+/m.test(body)
  const content = hasHeading ? body : `# ${getNoteDisplayTitle(note)}\n\n${body}`.trimEnd()

  return `${content}\n`
}

export function getExportFilename(note) {
  const sanitizedTitle = getNoteDisplayTitle(note)
    .replace(/[<>:"/\\|?*]/g, '-')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')

  return `${sanitizedTitle || 'Untitled'}.md`
}

export function downloadMarkdownNote(note) {
  const blob = new Blob([buildMarkdownExport(note)], { type: 'text/markdown;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = getExportFilename(note)
  link.click()

  URL.revokeObjectURL(url)
}
