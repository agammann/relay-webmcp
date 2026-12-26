import { expect, test } from '@playwright/test';

test('browser-memory practice is isolated, handles the real approval rules, and resets', async ({
  page,
}) => {
  const workspaceRequests: string[] = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname === '/api/workspace')
      workspaceRequests.push(request.method());
  });
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/practice');
  await expect(
    page.getByRole('heading', { name: 'Practice workspace' }),
  ).toBeVisible();
  await expect(
    page.getByText('Locked until the topic is approved.'),
  ).toBeVisible();
  await page
    .getByRole('button', { name: 'Try claiming locked outline' })
    .click();
  await expect(page.getByRole('alert')).toContainText(
    'dependency RP-101 is incomplete',
  );
  await page.getByRole('button', { name: 'Claim topic' }).click();
  await page.getByRole('button', { name: 'Submit sample deliverable' }).click();
  await expect(page.getByLabel('Topic status')).toHaveText('Human review');
  await page
    .getByRole('button', { name: 'Try claiming locked outline' })
    .click();
  await expect(page.getByRole('alert')).toContainText(
    'awaiting human approval',
  );
  const feedback = page.getByLabel('Revision feedback');
  const revise = page.getByRole('button', { name: 'Request revision' });
  await feedback.fill(' ? ');
  await expect(revise).toBeDisabled();
  await expect(feedback).toHaveAttribute('maxlength', '1000');
  await feedback.fill('OK');
  await expect(revise).toBeEnabled();
  await feedback.fill('Please add timing.');
  await revise.click();
  await expect(page.getByLabel('Topic status')).toHaveText('In progress');
  await expect(
    page.getByText('Please add timing.', { exact: false }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Submit scripted revision' }).click();
  await expect(
    page.getByText('Sample supplies:', { exact: false }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Approve and complete' }).click();
  await expect(page.getByLabel('Topic status')).toHaveText('Completed');
  await expect(page.getByLabel('Outline status')).toHaveText('Ready');
  await page.getByRole('button', { name: 'Claim unlocked outline' }).click();
  await expect(page.getByLabel('Outline status')).toHaveText('In progress');
  await page.getByRole('button', { name: 'Reset practice' }).click();
  await expect(page.getByLabel('Topic status')).toHaveText('Ready');
  await expect(page.getByLabel('Outline status')).toHaveText('Backlog');
  await page.getByRole('button', { name: 'Claim topic' }).click();
  await page.reload();
  await expect(page.getByLabel('Topic status')).toHaveText('Ready');
  expect(workspaceRequests).toEqual([]);
  expect(errors).toEqual([]);
  expect(
    await page.evaluate(() => [localStorage.length, sessionStorage.length]),
  ).toEqual([0, 0]);
  await page.setViewportSize({ width: 320, height: 700 });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
});

test('practice entry does not replace the saved workspace', async ({
  page,
}) => {
  await page.goto('/');
  await expect(
    page.getByRole('button', { name: 'Add task', exact: true }),
  ).toBeEnabled();
  const before = await (await page.request.get('/api/workspace')).json();
  await page.getByRole('link', { name: 'Try private practice' }).click();
  await expect(
    page.getByRole('heading', { name: 'Practice workspace' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Claim topic' }).click();
  await page.getByRole('button', { name: 'Submit sample deliverable' }).click();
  await page.getByRole('button', { name: 'Approve and complete' }).click();
  await page.getByRole('link', { name: 'Return to saved workspace' }).click();
  await expect(
    page.getByRole('button', { name: 'Add task', exact: true }),
  ).toBeEnabled();
  const after = await (await page.request.get('/api/workspace')).json();
  expect(after.workspace).toEqual(before.workspace);
});
