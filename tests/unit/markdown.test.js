import { describe, expect, test } from 'vitest'
import { renderMarkdown } from '../../src/lib/markdown.js'

describe('renderMarkdown', () => {
  test('renders common Markdown and linkifies URLs', () => {
    const html = renderMarkdown('# Title\n\nVisit https://example.com\n\n> quoted')

    expect(html).toContain('<h1>Title</h1>')
    expect(html).toContain('<a href="https://example.com">https://example.com</a>')
    expect(html).toContain('<blockquote>')
  })

  test('does not render raw HTML from note content', () => {
    const html = renderMarkdown('<img src=x onerror=alert(1)>')

    expect(html).not.toContain('<img')
    expect(html).toContain('&lt;img')
  })
})
