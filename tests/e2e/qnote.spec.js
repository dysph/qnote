import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => window.localStorage.clear())
  await page.reload()
})

test('creates, saves, reloads, searches, previews, exports, and deletes a note', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'desktop workflow uses the two-pane preview layout')

  await page.getByTestId('new-note').click()
  await page.getByPlaceholder('Title').fill('Project ideas')
  await page
    .getByPlaceholder('Start writing in Markdown...')
    .fill('# Hello\n\nVisit https://example.com')
  await expect(page.getByTestId('dirty-state')).toBeVisible()

  await page.getByTestId('save-note').click()
  await expect(page.getByTestId('dirty-state')).toBeHidden()
  await expect(page.getByTestId('note-row').filter({ hasText: 'Project ideas' })).toBeVisible()
  await expect(page.getByTestId('markdown-preview').locator('h1')).toHaveText('Hello')
  await expect(page.getByTestId('markdown-preview').locator('a')).toHaveAttribute(
    'href',
    'https://example.com',
  )

  await page.reload()
  await expect(page.getByTestId('note-row').filter({ hasText: 'Project ideas' })).toBeVisible()

  await page.getByPlaceholder('Search notes').fill('example')
  await expect(page.getByTestId('note-row')).toHaveCount(1)
  await page.getByPlaceholder('Search notes').fill('missing')
  await expect(page.getByText('No matching notes')).toBeVisible()
  await page.getByPlaceholder('Search notes').fill('')

  const downloadPromise = page.waitForEvent('download')
  await page.getByTestId('export-note').click()
  const download = await downloadPromise
  expect(download.suggestedFilename()).toBe('Project-ideas.md')

  await page.getByTestId('delete-note').click()
  await page.getByRole('button', { name: 'Delete', exact: true }).click()
  await expect(page.getByText('No note selected')).toBeVisible()
})

test('uses a list-first mobile flow with edit and preview modes', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile-only behavior')

  await expect(page.getByRole('complementary', { name: 'Notes list' })).toBeVisible()
  await expect(page.getByTestId('search-input')).toBeVisible()
  await expect(page.getByTestId('new-note')).toBeVisible()
  await expect(page.getByText('No notes yet. Create one to start writing.')).toBeVisible()
  await expect(page.getByText('No note selected')).toBeHidden()
  await expect(page.getByTestId('save-note')).toBeHidden()

  await page.getByTestId('new-note').click()
  await expect(page.getByRole('button', { name: 'Notes' })).toBeVisible()
  await page.getByPlaceholder('Title').fill('Mobile note')
  await page.getByPlaceholder('Start writing in Markdown...').fill('## Preview me')

  await page.getByRole('button', { name: 'Preview' }).click()
  await expect(page.getByTestId('markdown-preview').locator('h2')).toHaveText('Preview me')

  await page.getByRole('button', { name: 'Notes' }).click()
  await page.getByRole('button', { name: 'Discard' }).click()
  await expect(page.getByTestId('note-row').filter({ hasText: 'Untitled' })).toBeVisible()
})
