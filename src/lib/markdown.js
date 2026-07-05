import markdownit from 'markdown-it'

const markdown = markdownit({
  html: false,
  linkify: true,
  typographer: true,
})

export function renderMarkdown(source = '') {
  return markdown.render(source)
}
