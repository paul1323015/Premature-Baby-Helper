const { test, expect } = require('@playwright/test');

test('separates data clearing from resetting default settings', async ({ page }) => {
  await page.goto('/');
  await page.getByTitle('開啟資料管理').click();

  const modal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '資料管理' })
  });
  const dataClearingHeading = modal.getByText('資料清除', { exact: true });
  const milestoneButton = modal.getByRole('button', { name: '清除發展里程碑' });
  const resetHeading = modal.getByText('還原預設設定', { exact: true });
  const resetButton = modal.getByRole('button', { name: '重設奶量設定/目標' });

  await expect(dataClearingHeading).toBeVisible();
  await expect(resetHeading).toBeVisible();
  expect(await dataClearingHeading.evaluate((heading, button) => (
    Boolean(heading.compareDocumentPosition(button) & Node.DOCUMENT_POSITION_FOLLOWING)
  ), await milestoneButton.elementHandle())).toBe(true);
  expect(await milestoneButton.evaluate((button, heading) => (
    Boolean(button.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING)
  ), await resetHeading.elementHandle())).toBe(true);
  expect(await resetHeading.evaluate((heading, button) => (
    Boolean(heading.compareDocumentPosition(button) & Node.DOCUMENT_POSITION_FOLLOWING)
  ), await resetButton.elementHandle())).toBe(true);
});

test('confirms clearing all data and restoring default settings', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('sun_baby_header_clock_settings_v1', JSON.stringify({
      visible: false,
      timeFormat: '12h'
    }));
    localStorage.setItem('sun_baby_note_categories_v1', JSON.stringify(['回診提問', '成長大事記', '其他備忘']));
    localStorage.setItem('sun_baby_note_category_v1', '成長大事記');
    localStorage.setItem('sun_baby_doctor_note_category_v1', '看診備忘');
    localStorage.setItem('sun_baby_care_calendar_events_v1', JSON.stringify([{
      id: 'calendar-clear-test',
      title: '清除測試安排',
      date: '2026-12-10',
      time: '',
      category: 'appointment',
      notes: ''
    }]));
  });
  await page.goto('/');
  await page.getByTitle('開啟資料管理').click();

  let confirmationMessage = '';
  page.once('dialog', async (dialog) => {
    confirmationMessage = dialog.message();
    await dialog.accept();
  });
  await page.getByRole('button', { name: '清除所有資料並還原預設設定' }).click();

  expect(confirmationMessage).toContain('清除所有應用程式資料並還原預設設定');
  await expect(page.getByText('已清除應用程式所有資料並還原預設設定')).toBeVisible();
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_note_category_v1')
  ))).toBe('回診提問');
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_doctor_note_category_v1')
  ))).toBe('門診提問');
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem('sun_baby_care_calendar_events_v1') || '[]')
  ))).toEqual([]);
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_header_clock_settings_v1')
  ))).toBe(null);
  const headerClock = page.locator('header time[aria-label="本機日期與時間"]');
  await expect(headerClock).toBeVisible();
  await expect(headerClock).toHaveAttribute('data-time-format', '24h');
  await expect(headerClock.locator('span').nth(1)).toHaveText(/^(?:[01]\d|2[0-3]):[0-5]\d$/);
  const expectedLocalDate = await page.evaluate(() => {
    const now = new Date();
    return `${now.getFullYear()}/${now.getMonth() + 1}/${now.getDate()} ${new Intl.DateTimeFormat('zh-TW', {
      weekday: 'long'
    }).format(now)}`;
  });
  await expect(headerClock.locator('span').nth(0)).toHaveText(expectedLocalDate);
  await expect(headerClock.locator('span').nth(1)).toHaveText(/^(?:[01]\d|2[0-3]):[0-5]\d$/);
});

test('clears only care calendar events from data management', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('sun_baby_care_calendar_events_v1', JSON.stringify([{
      id: 'calendar-to-clear',
      title: '要清除的行事曆安排',
      date: '2026-12-10',
      time: '',
      category: 'appointment',
      notes: ''
    }]));
    localStorage.setItem('sun_baby_care_reminders_v1', JSON.stringify([{
      id: 'reminder-to-keep',
      title: '要保留的照護提醒',
      dueAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      repeatIntervalMinutes: null
    }]));
    localStorage.setItem('sun_baby_logs_v1', JSON.stringify([{
      id: 'log-to-keep',
      type: 'feeding',
      date: '2026-12-04',
      amount: '60'
    }]));
  });
  await page.goto('/');
  await page.getByTitle('開啟資料管理').click();

  let confirmationMessage = '';
  page.once('dialog', async dialog => {
    confirmationMessage = dialog.message();
    await dialog.accept();
  });
  await page.getByRole('button', { name: '清除照護行事曆' }).click();

  expect(confirmationMessage).toContain('不會刪除照護提醒或照護日誌');
  await expect(page.getByText('已清除照護行事曆安排')).toBeVisible();
  await expect.poll(() => page.evaluate(() => JSON.parse(
    localStorage.getItem('sun_baby_care_calendar_events_v1') || '[]'
  ))).toEqual([]);
  await expect.poll(() => page.evaluate(() => JSON.parse(
    localStorage.getItem('sun_baby_care_reminders_v1') || '[]'
  ))).toEqual([expect.objectContaining({ id: 'reminder-to-keep' })]);
  await expect.poll(() => page.evaluate(() => JSON.parse(
    localStorage.getItem('sun_baby_logs_v1') || '[]'
  ))).toEqual([expect.objectContaining({ id: 'log-to-keep' })]);
});

test('configures header date and time display and restores its defaults independently', async ({ page }) => {
  await page.goto('/');
  const headerClock = page.locator('header time[aria-label="本機日期與時間"]');
  await expect(headerClock).toBeVisible();
  await expect(headerClock).toHaveAttribute('data-time-format', '24h');

  await page.getByTitle('開啟資料管理').click();
  const modal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '資料管理' })
  });
  const showClock = modal.getByRole('checkbox', { name: '顯示首頁日期與時間' });
  const showSeconds = modal.getByRole('checkbox', { name: '顯示秒數' });
  const timeFormat = modal.getByLabel('時間格式');
  await expect(showClock).toBeChecked();
  await expect(showSeconds).not.toBeChecked();
  await expect(headerClock.locator('span').nth(1)).toHaveText(/^(?:[01]\d|2[0-3]):[0-5]\d$/);
  await timeFormat.selectOption('12h');
  await expect(headerClock).toHaveAttribute('data-time-format', '12h');
  await expect(headerClock.locator('span').nth(1)).toContainText(/上午|下午/);
  await expect.poll(() => page.evaluate(() => JSON.parse(
    localStorage.getItem('sun_baby_header_clock_settings_v1')
  ))).toEqual({ visible: true, timeFormat: '12h', showSeconds: false });

  await showSeconds.check();
  await expect(headerClock.locator('span').nth(1)).toHaveText(/(?:上午|下午).*[0-9]:[0-5]\d:[0-5]\d/);
  await expect.poll(() => page.evaluate(() => JSON.parse(
    localStorage.getItem('sun_baby_header_clock_settings_v1')
  ))).toEqual({ visible: true, timeFormat: '12h', showSeconds: true });
  await showSeconds.uncheck();
  await showClock.uncheck();
  await expect(headerClock).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => JSON.parse(
    localStorage.getItem('sun_baby_header_clock_settings_v1')
  ))).toEqual({ visible: false, timeFormat: '12h', showSeconds: false });

  page.once('dialog', dialog => dialog.accept());
  await modal.getByRole('button', { name: '重設首頁日期與時間設定' }).click();
  await expect(headerClock).toBeVisible();
  await expect(headerClock).toHaveAttribute('data-time-format', '24h');
  await expect(headerClock.locator('span').nth(1)).toHaveText(/^(?:[01]\d|2[0-3]):[0-5]\d$/);
  await expect.poll(() => page.evaluate(() => JSON.parse(
    localStorage.getItem('sun_baby_header_clock_settings_v1')
  ))).toEqual({ visible: true, timeFormat: '24h', showSeconds: false });
});

test('clears calculator history from its individual data management button', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('prematureBabyHelperCalculatorHistory', JSON.stringify([{
      id: 'calculator-history-clear-test'
    }]));
  });
  await page.goto('/');
  await page.getByTitle('開啟資料管理').click();

  const modal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '資料管理' })
  });
  let confirmationMessage = '';
  page.once('dialog', async (dialog) => {
    confirmationMessage = dialog.message();
    await dialog.accept();
  });
  await modal.getByRole('button', { name: '清除計算機紀錄' }).click();

  expect(confirmationMessage).toContain('清除所有計算機紀錄');
  await expect(page.getByText('已清除計算機紀錄')).toBeVisible();
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('prematureBabyHelperCalculatorHistory')
  ))).toBe(null);
});

test('clears calculator history when clearing all app data', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('prematureBabyHelperCalculatorHistory', JSON.stringify([{
      id: 'calculator-history-reset-test'
    }]));
  });
  await page.goto('/');
  await page.getByTitle('開啟資料管理').click();

  let confirmationMessage = '';
  page.once('dialog', async (dialog) => {
    confirmationMessage = dialog.message();
    await dialog.accept();
  });
  await page.getByRole('button', { name: '清除所有資料並還原預設設定' }).click();

  expect(confirmationMessage).toContain('清除所有應用程式資料');
  await expect(page.getByText('已清除應用程式所有資料並還原預設設定')).toBeVisible();
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('prematureBabyHelperCalculatorHistory')
  ))).toBe(null);
});
