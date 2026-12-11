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

test('resets only automatic restore point settings and preserves existing data', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('sun_baby_auto_restore_on_startup_v1', 'false');
    localStorage.setItem('sun_baby_auto_restore_points_v1', JSON.stringify([{
      id: 'keep-restore-point',
      createdAt: '2026-12-10T00:00:00.000Z',
      data: { babyInfo: { name: '保留時間點' } }
    }]));
    localStorage.setItem('sun_baby_profile_v5', JSON.stringify({
      name: '保留寶寶資料',
      gender: 'girl',
      targetDailyMilk: '600'
    }));
    localStorage.setItem('sun_baby_logs_v1', JSON.stringify([{
      id: 'keep-feeding-log',
      type: 'feeding',
      date: '2026-12-11',
      amount: '120'
    }]));
    localStorage.setItem('sun_baby_theme_mode_v1', 'dark');
  });
  await page.goto('/');
  await page.getByTitle('開啟資料管理').click();
  await page.getByRole('button', { name: '重設自動還原點設定' }).click();

  const confirmation = page.getByRole('alertdialog');
  await expect(confirmation).toContainText('恢復為預設關閉');
  await expect(confirmation).toContainText('保留目前時間點');
  await confirmation.getByRole('button', { name: '確定' }).click();
  await expect(page.getByText('已將自動還原點恢復為預設關閉。')).toBeVisible();
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_auto_restore_on_startup_v1')
  ))).toBe('false');
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem('sun_baby_auto_restore_points_v1')).map(point => point.id)
  ))).toEqual(['keep-restore-point']);
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem('sun_baby_profile_v5')).name
  ))).toBe('保留寶寶資料');
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem('sun_baby_logs_v1')).map(log => log.id)
  ))).toEqual(['keep-feeding-log']);
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_theme_mode_v1')
  ))).toBe('dark');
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

  await page.getByRole('button', { name: '清除所有資料並還原預設設定' }).click();

  let confirmation = page.getByRole('alertdialog');
  await expect(confirmation.getByRole('heading', { name: '資料管理' })).toBeVisible();
  await expect(confirmation).toContainText('清除所有應用程式資料並還原預設設定');
  await confirmation.getByRole('button', { name: '確定' }).click();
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

  await page.getByRole('button', { name: '清除照護行事曆' }).click();

  let confirmation = page.getByRole('alertdialog');
  await expect(confirmation.getByRole('heading', { name: '資料管理' })).toBeVisible();
  await expect(confirmation).toContainText('不會刪除照護提醒或照護日誌');
  await confirmation.getByRole('button', { name: '取消' }).click();
  await expect.poll(() => page.evaluate(() => JSON.parse(
    localStorage.getItem('sun_baby_care_calendar_events_v1') || '[]'
  ))).toHaveLength(1);
  await page.getByRole('button', { name: '清除照護行事曆' }).click();
  confirmation = page.getByRole('alertdialog');
  await expect(confirmation.getByRole('heading', { name: '資料管理' })).toBeVisible();
  await confirmation.getByRole('button', { name: '確定' }).click();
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

  await modal.getByRole('button', { name: '重設首頁日期與時間設定' }).click();
  const confirmation = page.getByRole('alertdialog');
  await expect(confirmation.getByRole('heading', { name: '資料管理' })).toBeVisible();
  await confirmation.getByRole('button', { name: '確定' }).click();
  await expect(headerClock).toBeVisible();
  await expect(headerClock).toHaveAttribute('data-time-format', '24h');
  await expect(headerClock.locator('span').nth(1)).toHaveText(/^(?:[01]\d|2[0-3]):[0-5]\d$/);
  await expect.poll(() => page.evaluate(() => JSON.parse(
    localStorage.getItem('sun_baby_header_clock_settings_v1')
  ))).toEqual({ visible: true, timeFormat: '24h', showSeconds: false });
});

test('clears calculator history when clearing all app data', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('prematureBabyHelperCalculatorHistory', JSON.stringify([{
      id: 'calculator-history-reset-test'
    }]));
  });
  await page.goto('/');
  await page.getByTitle('開啟資料管理').click();

  await page.getByRole('button', { name: '清除所有資料並還原預設設定' }).click();

  const confirmation = page.getByRole('alertdialog');
  await expect(confirmation.getByRole('heading', { name: '資料管理' })).toBeVisible();
  await expect(confirmation).toContainText('清除所有應用程式資料');
  await confirmation.getByRole('button', { name: '確定' }).click();
  await expect(page.getByText('已清除應用程式所有資料並還原預設設定')).toBeVisible();
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('prematureBabyHelperCalculatorHistory')
  ))).toBe(null);
});

test('preserves automatic restore points when clearing all app data', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('sun_baby_auto_restore_on_startup_v1', 'true');
    localStorage.setItem('sun_baby_profile_v5', JSON.stringify({
      name: '清除前寶寶',
      gender: 'boy'
    }));
  });
  await page.goto('/');
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem('sun_baby_auto_restore_points_v1') || '[]').length
  ))).toBe(1);
  await page.getByTitle('開啟資料管理').click();
  await page.getByRole('button', { name: '清除所有資料並還原預設設定' }).click();

  const confirmation = page.getByRole('alertdialog');
  await confirmation.getByRole('button', { name: '確定' }).click();
  await expect(page.getByText('已清除應用程式所有資料並還原預設設定')).toBeVisible();
  await expect.poll(() => page.evaluate(() => {
    const points = JSON.parse(localStorage.getItem('sun_baby_auto_restore_points_v1') || '[]');
    return points.some(point => point.data.babyInfo.name === '清除前寶寶');
  })).toBe(true);
});

test('does not create an automatic restore point before clearing when disabled', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('sun_baby_profile_v5', JSON.stringify({
      name: '關閉時清除',
      gender: 'boy'
    }));
    localStorage.setItem('sun_baby_auto_restore_on_startup_v1', 'false');
  });
  await page.goto('/');
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_auto_restore_points_v1')
  ))).toBe(null);
  await page.getByTitle('開啟資料管理').click();
  await page.getByRole('button', { name: '清除所有資料並還原預設設定' }).click();

  const confirmation = page.getByRole('alertdialog');
  await confirmation.getByRole('button', { name: '確定' }).click();
  await expect(page.getByText('已清除應用程式所有資料並還原預設設定')).toBeVisible();
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem('sun_baby_profile_v5')).name
  ))).toBe('');
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_auto_restore_points_v1')
  ))).toBe(null);
});

test('blocks clearing all app data when a safety restore point cannot be saved', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('sun_baby_auto_restore_on_startup_v1', 'true');
    localStorage.setItem('sun_baby_profile_v5', JSON.stringify({
      name: '空間保留',
      gender: 'boy'
    }));
  });
  await page.goto('/');
  await page.evaluate(() => localStorage.setItem('restore-point-capacity-test', 'x'.repeat(4.3 * 1024 * 1024)));
  await page.getByTitle('開啟資料管理').click();
  await page.getByRole('button', { name: '清除所有資料並還原預設設定' }).click();

  const confirmation = page.getByRole('alertdialog');
  await confirmation.getByRole('button', { name: '確定' }).click();
  await expect(page.getByText(/無法安全建立還原點，清除已取消/)).toBeVisible();
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem('sun_baby_profile_v5')).name
  ))).toBe('空間保留');
});

test('does not overwrite unreadable automatic restore point data', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('sun_baby_auto_restore_on_startup_v1', 'true');
    localStorage.setItem('sun_baby_profile_v5', JSON.stringify({
      name: '損毀資料保留',
      gender: 'boy'
    }));
    localStorage.setItem('sun_baby_auto_restore_points_v1', '{invalid');
  });
  await page.goto('/');
  await page.getByTitle('開啟備份與還原').click();
  await expect(page.getByRole('alert')).toContainText('自動還原點資料無法讀取');
  await page.locator('input[type="file"]').setInputFiles({
    name: 'baby-backup.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({
      appId: 'sun-baby-helper',
      version: '1.3',
      exportTimestamp: '2026-12-10T00:00:00.000Z',
      babyInfo: { name: '不可覆蓋資料', gender: 'girl' },
      growthHistory: [],
      logs: []
    }))
  });
  const confirmation = page.getByRole('alertdialog').filter({
    has: page.getByRole('heading', { name: '備份與還原' })
  });
  await confirmation.getByRole('button', { name: '確定' }).click();
  await expect(page.getByRole('heading', { name: '儲存空間管理' })).toBeVisible();
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem('sun_baby_profile_v5')).name
  ))).toBe('損毀資料保留');
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_auto_restore_points_v1')
  ))).toBe('{invalid');
});

test('shows the welcome window on first use and allows profile setup to be deferred', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.removeItem('sun_baby_welcome_state_v1');
  });
  await page.goto('/');

  const welcome = page.getByRole('dialog', { name: '歡迎使用巴掌小太陽' });
  await expect(welcome).toBeVisible();
  await expect(welcome).toContainText('不會上傳至伺服器或自動同步');
  await expect(welcome).toContainText('建議定期使用本網頁的「備份與還原」功能匯出備份，並另存於安全的位置');
  await expect(welcome).toContainText('若清除瀏覽器網站資料');
  await expect(welcome).toContainText('重要提醒：本工具僅供紀錄與整理參考，不提供診斷或醫療建議，也不能取代醫療專業評估。若對生長曲線、發展里程碑或其他參考資訊有疑問，或擔心寶寶的健康與發展，請與寶寶的醫療團隊討論。');
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_welcome_state_v1')
  ))).toBe('pending');

  await welcome.getByRole('button', { name: '稍後建立' }).click();
  await expect(welcome).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_welcome_state_v1')
  ))).toBe('completed');

  await page.reload();
  await expect(page.getByRole('dialog', { name: '歡迎使用巴掌小太陽' })).toHaveCount(0);
});

test('opens the existing baby profile form from the welcome window', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.removeItem('sun_baby_welcome_state_v1');
  });
  await page.goto('/');

  await page.getByRole('dialog', { name: '歡迎使用巴掌小太陽' })
    .getByRole('button', { name: '建立寶寶基本資料' })
    .click();

  await expect(page.getByRole('dialog', { name: '歡迎使用巴掌小太陽' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: '寶寶基本資料' })).toBeVisible();
});

test('shows the welcome window again after clearing all app data', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('sun_baby_profile_v5', JSON.stringify({
      name: '重設前寶寶',
      gender: 'girl'
    }));
  });
  await page.goto('/');
  await expect(page.getByRole('dialog', { name: '歡迎使用巴掌小太陽' })).toHaveCount(0);
  await page.getByTitle('開啟資料管理').click();
  await page.getByRole('button', { name: '清除所有資料並還原預設設定' }).click();

  const confirmation = page.getByRole('alertdialog');
  await confirmation.getByRole('button', { name: '確定' }).click();

  const welcome = page.getByRole('dialog', { name: '歡迎使用巴掌小太陽' });
  await expect(welcome).toBeVisible();
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_welcome_state_v1')
  ))).toBe('pending');

  await page.reload();
  await expect(welcome).toBeVisible();
  await welcome.getByRole('button', { name: '稍後建立' }).click();
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_welcome_state_v1')
  ))).toBe('completed');
});
