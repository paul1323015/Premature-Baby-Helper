const { test, expect } = require('@playwright/test');

test('estimates selected PDF sections and total pages for the chosen date range', async ({ page }) => {
  const logs = Array.from({ length: 30 }, (_, index) => ({
    id: index + 1,
    date: index < 15 ? '2026-11-10' : '2026-11-20',
    time: '12:00',
    type: 'feeding',
    detail: '配方奶',
    amount: '46ml',
    notes: ''
  }));
  await page.addInitScript((initialLogs) => {
    localStorage.setItem('sun_baby_logs_v1', JSON.stringify(initialLogs));
    localStorage.setItem('sun_baby_pdf_export_options_v1', JSON.stringify({
      profile: false,
      growthRecords: false,
      growthChart: false,
      milestones: false,
      todayMilkProgress: false,
      careReminders: false,
      careLogs: true,
      doctor: false,
      notes: false,
      encryptPdf: false,
      showExportTime: false,
      range: 'all',
      startDate: '',
      endDate: ''
    }));
  }, logs);

  await page.goto('/');
  await page.getByTitle('匯出 PDF 設定').click();
  const modal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '匯出 PDF 設定' })
  });
  await expect(modal.getByText('匯出設定', { exact: true })).toBeVisible();
  const careLogsOption = modal.locator('label').filter({ hasText: '照護日誌' });
  const pageEstimate = modal.getByRole('status');
  const estimatedPageCountOption = modal.getByRole('checkbox', { name: '顯示預估頁數' });
  await expect(estimatedPageCountOption).not.toBeChecked();
  await expect(pageEstimate).toHaveCount(0);
  await expect(careLogsOption).not.toContainText('約 2 頁');
  await estimatedPageCountOption.check();
  await expect(careLogsOption).toContainText('約 2 頁');
  await expect(pageEstimate).toContainText('預估總頁數：約 2 頁');

  await modal.locator('select').selectOption('custom');
  await expect(pageEstimate).toContainText('設定有效日期範圍後顯示');
  await modal.locator('input[type="date"]').nth(0).fill('2026-11-01');
  await modal.locator('input[type="date"]').nth(1).fill('2026-11-15');
  await expect(careLogsOption).toContainText('約 1 頁');
  await expect(pageEstimate).toContainText('預估總頁數：約 1 頁');

  await modal.locator('input[type="date"]').nth(1).fill('2026-11-30');
  await expect(careLogsOption).toContainText('約 2 頁');
  await expect(pageEstimate).toContainText('預估總頁數：約 2 頁');

  await careLogsOption.getByRole('checkbox').uncheck();
  await expect(careLogsOption).toContainText('未選取');
  await expect(pageEstimate).toContainText('預估總頁數：約 1 頁');
  await modal.getByRole('button', { name: '儲存設定' }).click();
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem('sun_baby_pdf_export_options_v1')).showEstimatedPageCount
  ))).toBe(true);
});

test('adds PDF page numbers only when the option is enabled', async ({ page }) => {
  await page.goto('/');
  await page.getByTitle('匯出 PDF 設定').click();
  const modal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '匯出 PDF 設定' })
  });
  const pageNumbersOption = modal.getByRole('checkbox', { name: '顯示頁碼' });
  await expect(pageNumbersOption).not.toBeChecked();
  await modal.getByRole('button', { name: '取消' }).click();

  await page.evaluate(() => {
    window.__pdfFooterValues = [];
    window.__originalPdfCreate = window.pdfMake.createPdf;
    window.pdfMake.createPdf = (definition) => {
      const footer = definition.footer;
      window.__pdfFooterValues.push(typeof footer === 'function' ? footer(2, 5) : null);
      return { download: (_filename, callback) => callback() };
    };
  });
  await page.getByTitle('依目前設定下載完整記錄 PDF').click();
  await expect.poll(() => page.evaluate(() => window.__pdfFooterValues[0])).toBeNull();

  await page.getByTitle('匯出 PDF 設定').click();
  await modal.getByRole('checkbox', { name: '顯示頁碼' }).check();
  await modal.getByRole('button', { name: '儲存設定' }).click();
  await page.getByTitle('依目前設定下載完整記錄 PDF').click();
  await expect.poll(() => page.evaluate(() => ({
    text: window.__pdfFooterValues[1]?.text,
    alignment: window.__pdfFooterValues[1]?.alignment
  }))).toEqual({
    text: '第 2 頁，共 5 頁',
    alignment: 'center'
  });

  await page.evaluate(() => {
    window.pdfMake.createPdf = window.__originalPdfCreate;
  });
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByTitle('依目前設定下載完整記錄 PDF').click()
  ]);
  expect(download.suggestedFilename()).toMatch(/\.pdf$/i);
});
