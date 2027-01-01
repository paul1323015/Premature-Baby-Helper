const { test, expect } = require('@playwright/test');

const openHeaderTool = async (page, title) => {
  const isDesktop = await page.evaluate(() => window.innerWidth >= 640);
  if (isDesktop) {
    await page.getByTitle(title).click();
    return;
  }
  if (await page.getByRole('menu', { name: '工具選單' }).count() === 0) {
    await page.getByTitle('開啟工具選單').click();
  }
  const labels = {
    '開啟資料管理': '資料管理'
  };
  await page.getByRole('menuitem', { name: labels[title] || title, exact: true }).click();
};

test('separates data clearing from resetting default settings', async ({ page }) => {
  await page.goto('/');
  await openHeaderTool(page, '開啟資料管理');

  const modal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '資料管理' })
  });
  const dataClearingHeading = modal.getByText('資料清除', { exact: true });
  const milestoneButton = modal.getByRole('button', { name: '清除發展里程碑' });
  const resetHeading = modal.getByText('還原預設設定', { exact: true });
  const resetButton = modal.getByRole('button', { name: '重設奶量設定/目標' });

  await expect(dataClearingHeading).toBeVisible();
  await expect(resetHeading).toBeVisible();
  await expect(modal.getByRole('button', { name: '\u91cd\u8a2d\u81ea\u52d5\u9084\u539f\u9ede\u8a2d\u5b9a' })).toHaveCount(0);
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

test('resets only saved blessing card settings from data management', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('sun_baby_blessing_card_draft_v1', JSON.stringify({
      theme: 'blossom',
      babyName: '保留前測試',
      message: '這段祝福內容先保存'
    }));
    localStorage.setItem('sun_baby_profile_v5', JSON.stringify({ name: '保留的寶寶', gender: 'girl' }));
    localStorage.setItem('sun_baby_logs_v1', JSON.stringify([{
      id: 'preserved-care-log',
      type: 'feeding',
      date: '2026-12-31',
      amount: '60'
    }]));
    localStorage.setItem('sun_baby_theme_mode_v1', 'dark');
  });
  await page.goto('/');
  await openHeaderTool(page, '開啟資料管理');

  await page.getByRole('button', { name: '還原祝福卡片預設設定' }).click();
  let confirmation = page.getByRole('alertdialog');
  await expect(confirmation).toContainText('祝福卡片樣式、暱稱與祝福文字還原預設');
  await confirmation.getByRole('button', { name: '取消' }).click();
  await expect.poll(() => page.evaluate(() => JSON.parse(
    localStorage.getItem('sun_baby_blessing_card_draft_v1')
  ).babyName)).toBe('保留前測試');

  await page.getByRole('button', { name: '還原祝福卡片預設設定' }).click();
  confirmation = page.getByRole('alertdialog');
  await confirmation.getByRole('button', { name: '確定' }).click();
  await expect(page.getByText('💌 已還原祝福卡片預設設定。')).toBeVisible();
  await expect.poll(() => page.evaluate(() => JSON.parse(
    localStorage.getItem('sun_baby_blessing_card_draft_v1')
  ))).toEqual({
    theme: 'sunshine',
    babyName: '',
    message: '願你在自己的步調中安心長大，\n每一天都被愛與溫柔守護。'
  });
  await expect.poll(() => page.evaluate(() => JSON.parse(
    localStorage.getItem('sun_baby_profile_v5')
  ).name)).toBe('保留的寶寶');
  await expect.poll(() => page.evaluate(() => JSON.parse(
    localStorage.getItem('sun_baby_logs_v1')
  )[0].id)).toBe('preserved-care-log');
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
    localStorage.setItem('sun_baby_blessing_card_draft_v1', JSON.stringify({
      theme: 'sky',
      babyName: '全清除測試',
      message: '這張卡片資料也要清除'
    }));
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
  await openHeaderTool(page, '開啟資料管理');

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
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_blessing_card_draft_v1')
  ))).toBe(null);
  const headerClock = page.locator('header time[aria-label="本機日期與時間"]');
  await expect(headerClock).toHaveCount(0);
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
  await openHeaderTool(page, '開啟資料管理');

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

test('removes legacy header date and time settings without clearing other data', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('sun_baby_header_clock_settings_v1', JSON.stringify({
      visible: true,
      timeFormat: '12h',
      showSeconds: true
    }));
    localStorage.setItem('sun_baby_note_category_v1', '成長大事記');
    localStorage.setItem('sun_baby_logs_v1', JSON.stringify([{
      id: 'log-to-keep',
      type: 'feeding',
      date: '2026-12-04',
      amount: '60'
    }]));
  });
  await page.goto('/');
  const headerClock = page.locator('header time[aria-label="本機日期與時間"]');
  await expect(headerClock).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_header_clock_settings_v1')
  ))).toBe(null);

  await openHeaderTool(page, '開啟資料管理');
  const modal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '資料管理' })
  });
  await expect(modal.getByText('首頁日期與時間', { exact: true })).toHaveCount(0);
  await expect(modal.getByRole('checkbox', { name: '顯示首頁日期與時間' })).toHaveCount(0);
  await expect(modal.getByRole('button', { name: '重設首頁日期與時間設定' })).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_note_category_v1')
  ))).toBe('成長大事記');
  await expect.poll(() => page.evaluate(() => JSON.parse(
    localStorage.getItem('sun_baby_logs_v1') || '[]'
  ))).toEqual([expect.objectContaining({ id: 'log-to-keep' })]);
});

test('clears calculator history when clearing all app data', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('prematureBabyHelperCalculatorHistory', JSON.stringify([{
      id: 'calculator-history-reset-test'
    }]));
  });
  await page.goto('/');
  await openHeaderTool(page, '開啟資料管理');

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
  await openHeaderTool(page, '開啟資料管理');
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
