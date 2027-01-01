const { test, expect } = require('@playwright/test');

const readStoredValue = (page, key) => page.evaluate((storageKey) => {
  const value = localStorage.getItem(storageKey);
  return value === null ? null : JSON.parse(value);
}, key);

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
    '開啟筆記本': '筆記本',
    '開啟備份與還原': '備份與還原',
    '開啟資料管理': '資料管理',
    '儲存空間管理': '儲存空間管理',
    '匯出 PDF 設定': '匯出 PDF 設定',
    '依目前設定下載完整記錄 PDF': '下載 PDF',
    '說明與特色': '說明與特色'
  };
  await page.getByRole('menuitem', { name: labels[title] || title, exact: true }).click();
};

test('saves a baby profile and growth measurement through the interface', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '自訂/修改' }).click();

  const profileModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '寶寶基本資料' })
  });
  await profileModal.getByPlaceholder('例如：小太陽').fill('瀏覽器測試寶寶');
  await profileModal.locator('select').selectOption('girl');
  await profileModal.getByPlaceholder('例如：30').fill('30');
  await profileModal.locator('input[type="date"]').nth(0).fill('2026-01-10');
  await profileModal.locator('input[type="date"]').nth(1).fill('2026-03-15');
  await profileModal.getByPlaceholder('1450').fill('1450');
  await profileModal.getByRole('button', { name: '儲存設定' }).click();

  await expect(page.getByRole('heading', { name: '瀏覽器測試寶寶 寶寶' })).toBeVisible();
  await expect.poll(() => readStoredValue(page, 'sun_baby_profile_v5')).toMatchObject({
    name: '瀏覽器測試寶寶',
    gender: 'girl',
    gestationalWeeks: '30',
    birthWeight: '1450',
    birthDate: '2026-01-10',
    dueDate: '2026-03-15'
  });

  await page.getByRole('button', { name: /矯正月齡生長曲線/ }).click();
  await page.getByRole('button', { name: '新增測量點' }).click();
  const growthModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '新增生長數據紀錄' })
  });
  await growthModal.locator('input[type="date"]').fill('2026-10-10');
  await growthModal.locator('input[type="number"]').nth(0).fill('5.2');
  await growthModal.locator('input[type="number"]').nth(1).fill('58');
  await growthModal.locator('input[type="number"]').nth(2).fill('39');
  await growthModal.getByRole('button', { name: '儲存數據' }).click();

  await expect.poll(() => readStoredValue(page, 'sun_baby_growth_history_v1')).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        date: '2026-10-10',
        weight: '5.2',
        height: '58',
        head: '39'
      })
    ])
  );
  await expect(page.getByText('5.2 kg', { exact: true }).first()).toBeVisible();
});

test('confirms care reminder deletion in the app modal', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('sun_baby_care_reminders_v1', JSON.stringify([{
      id: 'care-reminder-delete-test',
      title: '刪除確認測試提醒',
      dueAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      repeatIntervalMinutes: null
    }]));
  });
  await page.goto('/');
  await page.getByRole('button', { name: '刪除提醒：刪除確認測試提醒' }).click();

  const confirmation = page.getByRole('alertdialog');
  await expect(confirmation.getByRole('heading', { name: '照護提醒' })).toBeVisible();
  await expect(confirmation).toContainText('確定要刪除「刪除確認測試提醒」提醒嗎？');
  await confirmation.getByRole('button', { name: '取消' }).click();
  await expect.poll(() => readStoredValue(page, 'sun_baby_care_reminders_v1'))
    .toEqual([expect.objectContaining({ id: 'care-reminder-delete-test' })]);

  await page.getByRole('button', { name: '刪除提醒：刪除確認測試提醒' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: '確定' }).click();
  await expect.poll(() => readStoredValue(page, 'sun_baby_care_reminders_v1')).toEqual([]);
});

test('confirms care log deletion in the app modal', async ({ page }) => {
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const log = {
    id: 'care-log-delete-test',
    date: today,
    time: '10:00',
    type: 'feeding',
    detail: '瓶餵母乳/配方奶',
    amount: '60ml',
    notes: ''
  };
  await page.addInitScript(record => {
    localStorage.setItem('sun_baby_logs_v1', JSON.stringify([record]));
  }, log);
  await page.goto('/');
  await page.getByRole('button', { name: /照護日誌/ }).click();
  await page.getByTitle('刪除這筆照護紀錄').click();

  const confirmation = page.getByRole('alertdialog');
  await expect(confirmation.getByRole('heading', { name: '照護日誌' })).toBeVisible();
  await expect(confirmation).toContainText('確定要刪除這筆照護紀錄嗎？');
  await confirmation.getByRole('button', { name: '取消' }).click();
  await expect.poll(() => readStoredValue(page, 'sun_baby_logs_v1')).toEqual([log]);

  await page.getByTitle('刪除這筆照護紀錄').click();
  await page.getByRole('alertdialog').getByRole('button', { name: '確定' }).click();
  await expect.poll(() => readStoredValue(page, 'sun_baby_logs_v1')).toEqual([]);
});

test('adds care calendar events and shows existing care reminders in upcoming and month views', async ({ page }) => {
  await page.addInitScript(() => {
    const dueAt = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
    dueAt.setHours(10, 0, 0, 0);
    localStorage.setItem('sun_baby_care_reminders_v1', JSON.stringify([{
      id: 'calendar-reminder-test',
      title: '行事曆測試照護提醒',
      dueAt: dueAt.toISOString(),
      repeatIntervalMinutes: null
    }]));
  });
  await page.goto('/');
  await page.getByRole('button', { name: /照護日誌/ }).click();
  await page.getByRole('tab', { name: '照護行事曆' }).click();
  await expect(page.getByText('行事曆測試照護提醒')).toBeVisible();

  const eventDate = await page.evaluate(() => {
    const date = new Date();
    date.setDate(date.getDate() + 5);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  });
  await page.getByRole('button', { name: '新增安排' }).click();
  const eventForm = page.locator('form').filter({ has: page.getByPlaceholder('例如：早療評估、回診') });
  await eventForm.getByLabel('安排名稱').fill('早療評估');
  await eventForm.getByLabel('類別').selectOption('therapy');
  const eventTime = eventForm.getByPlaceholder('HH:mm');
  await eventForm.getByRole('button', { name: '設為現在' }).click();
  await expect(eventForm.getByLabel('日期')).toHaveValue(/^\d{4}-\d{2}-\d{2}$/);
  await expect(eventTime).toHaveValue(/^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/);
  await eventForm.getByLabel('日期').fill(eventDate);
  await expect(eventTime).toHaveAttribute('type', 'text');
  await expect(eventTime).toHaveAttribute('inputmode', 'numeric');
  await expect(eventTime).toHaveAttribute('placeholder', 'HH:mm');
  await expect(eventTime).toHaveAttribute('pattern', '(?:[01][0-9]|2[0-3]):[0-5][0-9]');
  await eventTime.fill('24:00');
  await expect.poll(() => eventTime.evaluate(element => element.validity.patternMismatch)).toBe(true);
  await eventForm.getByRole('button', { name: '儲存安排' }).click();
  await expect.poll(() => readStoredValue(page, 'sun_baby_care_calendar_events_v1')).toEqual([]);
  await eventTime.fill('23:45');
  await eventForm.getByLabel('備註（選填）').fill('攜帶近期評估資料');
  await eventForm.getByRole('button', { name: '儲存安排' }).click();

  await expect.poll(() => readStoredValue(page, 'sun_baby_care_calendar_events_v1')).toEqual([
    expect.objectContaining({
      title: '早療評估',
      category: 'therapy',
      date: eventDate,
      time: '23:45',
      notes: '攜帶近期評估資料'
    })
  ]);
  await expect.poll(() => readStoredValue(page, 'sun_baby_care_calendar_name_suggestions_v1')).toEqual(['早療評估']);
  await expect(page.getByText('早療評估', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: '新增安排' }).click();
  await expect(eventForm.getByLabel('安排名稱')).toHaveAttribute('list', 'care-calendar-event-name-suggestions');
  await expect(eventForm.locator('#care-calendar-event-name-suggestions option')).toHaveAttribute('value', '早療評估');
  await eventForm.getByRole('button', { name: '取消' }).click();

  await page.getByRole('button', { name: '月曆' }).click();
  const today = await page.evaluate(() => {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  });
  const todayMonth = await page.evaluate(() => new Date().toLocaleDateString('zh-TW', { year: 'numeric', month: 'long' }));
  await page.getByRole('button', { name: '下一個月' }).click();
  await page.getByRole('button', { name: '今天' }).click();
  await expect(page.getByRole('heading', { name: todayMonth, exact: true })).toBeVisible();
  await expect(page.locator(`button[aria-label^="${today}"]`)).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: `${eventDate}，1 項安排` }).click();
  const eventDateHeading = await page.evaluate(dateValue => {
    const date = new Date(`${dateValue}T00:00:00`);
    return `${date.toLocaleDateString('zh-TW', { year: 'numeric', month: 'long', day: 'numeric' })}（${date.toLocaleDateString('zh-TW', { weekday: 'long' })}）`;
  }, eventDate);
  await expect(page.getByRole('heading', { name: eventDateHeading, exact: true })).toBeVisible();
  await expect(page.getByText('早療評估', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: '編輯安排：早療評估' }).click();
  await eventForm.getByLabel('安排名稱').fill('早療評估（更新）');
  await eventForm.getByRole('button', { name: '更新安排' }).click();
  await expect.poll(() => readStoredValue(page, 'sun_baby_care_calendar_events_v1')).toEqual([
    expect.objectContaining({ title: '早療評估（更新）', date: eventDate })
  ]);

  await page.reload();
  await page.getByRole('button', { name: /照護日誌/ }).click();
  await page.getByRole('tab', { name: '照護行事曆' }).click();
  await expect(page.getByText('早療評估（更新）', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: '月曆' }).click();
  await page.getByRole('button', { name: `${eventDate}，1 項安排` }).click();
  await page.getByRole('button', { name: '刪除安排：早療評估（更新）' }).click();
  const confirmation = page.getByRole('alertdialog');
  await expect(confirmation.getByRole('heading', { name: '照護行事曆近期安排' })).toBeVisible();
  await expect(confirmation).toContainText('確定要刪除「早療評估（更新）」這項照護行事曆安排嗎？');
  await confirmation.getByRole('button', { name: '取消' }).click();
  await expect.poll(() => readStoredValue(page, 'sun_baby_care_calendar_events_v1')).toEqual([
    expect.objectContaining({ title: '早療評估（更新）', date: eventDate })
  ]);
  await page.getByRole('button', { name: '刪除安排：早療評估（更新）' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: '確定' }).click();
  await expect.poll(() => readStoredValue(page, 'sun_baby_care_calendar_events_v1')).toEqual([]);
});

test('saves feeding, vaccination, and solid-food records through the care log', async ({ page }) => {
  await page.setViewportSize({ width: 440, height: 900 });
  await page.goto('/');
  await page.getByRole('button', { name: /照護日誌/ }).click();
  await expect(page.getByRole('combobox', { name: '類別' }).locator('option', { hasText: '其他' })).toHaveCount(0);
  await page.getByRole('button', { name: '新增紀錄' }).click();

  let logModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '新增照護日誌' })
  });
  const feedingAmount = logModal.getByPlaceholder('例如：60');
  await feedingAmount.fill('55');
  await logModal.getByRole('group', { name: '奶水種類' }).getByRole('button', { name: '自訂' }).click();
  await logModal.getByPlaceholder('輸入自訂奶水種類').fill('特殊奶水');
  await logModal.getByRole('group', { name: '餵養方式' }).getByRole('button', { name: '自訂' }).click();
  await logModal.getByPlaceholder('輸入自訂餵養方式').fill('特殊餵法');
  await logModal.getByRole('button', { name: '儲存紀錄' }).click();
  await expect(page.getByText('🍼 已新增照護紀錄！', { exact: true })).toBeVisible();
  await expect.poll(() => readStoredValue(page, 'sun_baby_logs_v1')).toEqual(
    expect.arrayContaining([expect.objectContaining({ type: 'feeding', amount: '55ml' })])
  );
  await expect.poll(() => readStoredValue(page, 'sun_baby_custom_milk_type_suggestions_v1')).toEqual(['特殊奶水']);
  await expect.poll(() => readStoredValue(page, 'sun_baby_custom_feeding_method_suggestions_v1')).toEqual(['特殊餵法']);
  await page.getByRole('button', { name: '新增紀錄' }).click();
  logModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '新增照護日誌' })
  });
  await logModal.getByRole('group', { name: '奶水種類' }).getByRole('button', { name: '自訂' }).click();
  await expect(logModal.locator('#custom-milk-type-suggestions option')).toHaveAttribute('value', '特殊奶水');
  await logModal.getByRole('group', { name: '餵養方式' }).getByRole('button', { name: '自訂' }).click();
  await expect(logModal.locator('#custom-feeding-method-suggestions option')).toHaveAttribute('value', '特殊餵法');
  await logModal.getByRole('button', { name: '取消' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: '放棄並清除' }).click();

  await page.getByTitle('編輯這筆照護紀錄').click();
  logModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '編輯照護紀錄' })
  });
  const editedFeedingAmount = logModal.getByPlaceholder('例如：60');
  await editedFeedingAmount.click();
  await editedFeedingAmount.press('Control+A');
  await editedFeedingAmount.pressSequentially('60');
  await expect(editedFeedingAmount).toHaveValue('60');
  await logModal.getByRole('button', { name: '儲存修改' }).click();
  await expect.poll(() => readStoredValue(page, 'sun_baby_logs_v1')).toEqual(
    expect.arrayContaining([expect.objectContaining({ type: 'feeding', amount: '60ml' })])
  );
  await expect(page.getByRole('main').getByText('60ml', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: '新增紀錄' }).click();
  logModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '新增照護日誌' })
  });

  await logModal.getByRole('button', { name: /疫苗/ }).click();
  await logModal.getByPlaceholder('例如：五合一、水痘').fill('瀏覽器測試疫苗');
  await logModal.locator('input[list="care-log-vaccination-location-suggestions"]').fill('兒科診所');
  await logModal.getByPlaceholder('例如：0.5').fill('0.5');
  await logModal.getByRole('button', { name: '自訂', exact: true }).click();
  await logModal.getByPlaceholder('例如：支、粒').fill('支');
  await logModal.getByRole('button', { name: '儲存紀錄' }).click();
  await expect.poll(() => readStoredValue(page, 'sun_baby_vaccination_logs_v1')).toEqual(
    expect.arrayContaining([expect.objectContaining({ vaccineName: '瀏覽器測試疫苗' })])
  );
  await expect.poll(() => readStoredValue(page, 'sun_baby_vaccine_name_suggestions_v1'))
    .toContain('瀏覽器測試疫苗');
  await expect.poll(() => readStoredValue(page, 'sun_baby_vaccination_location_suggestions_v1'))
    .toContain('兒科診所');
  await expect.poll(() => readStoredValue(page, 'sun_baby_custom_dose_unit_suggestions_v1'))
    .toContain('支');

  await page.getByRole('button', { name: '新增紀錄' }).click();
  logModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '新增照護日誌' })
  });
  await logModal.getByRole('button', { name: /疫苗/ }).click();
  await expect(logModal.locator('#care-log-vaccine-name-suggestions option'))
    .toHaveAttribute('value', '瀏覽器測試疫苗');
  await expect(logModal.locator('#care-log-vaccination-location-suggestions option'))
    .toHaveAttribute('value', '兒科診所');
  await logModal.getByRole('button', { name: '自訂', exact: true }).click();
  await expect(logModal.locator('#care-log-custom-dose-unit-suggestions option'))
    .toHaveAttribute('value', '支');
  await logModal.getByRole('button', { name: '取消' }).click();

  await page.getByRole('button', { name: '新增紀錄' }).click();
  logModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '新增照護日誌' })
  });
  await logModal.getByRole('button', { name: /副食品/ }).click();
  await logModal.getByPlaceholder('例如：南瓜泥').fill('瀏覽器測試南瓜泥');
  await logModal.locator('input[type="number"]').fill('2');
  await logModal.getByRole('button', { name: '儲存紀錄' }).click();
  await expect.poll(() => readStoredValue(page, 'sun_baby_solid_food_logs_v1')).toEqual(
    expect.arrayContaining([expect.objectContaining({
      foodName: '瀏覽器測試南瓜泥',
      amount: 2
    })])
  );
  await expect.poll(() => readStoredValue(page, 'sun_baby_food_name_suggestions_v1'))
    .toContain('瀏覽器測試南瓜泥');

  await page.getByRole('button', { name: '新增紀錄' }).click();
  logModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '新增照護日誌' })
  });
  await logModal.getByRole('button', { name: /副食品/ }).click();
  await expect(logModal.locator('#care-log-food-name-suggestions option'))
    .toHaveAttribute('value', '瀏覽器測試南瓜泥');
  await logModal.getByRole('button', { name: '取消' }).click();

  await page.getByRole('button', { name: '新增紀錄' }).click();
  logModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '新增照護日誌' })
  });
  await logModal.getByRole('button', { name: /體溫/ }).click();
  await logModal.getByRole('button', { name: '腋溫' }).click();
  await logModal.getByPlaceholder('例如：36.8').fill('36.8');
  await logModal.getByPlaceholder('輸入其他備註').fill('瀏覽器測試體溫備註');
  await logModal.getByRole('button', { name: '儲存紀錄' }).click();
  await expect.poll(() => readStoredValue(page, 'sun_baby_logs_v1')).toEqual(
    expect.arrayContaining([expect.objectContaining({
      type: 'temperature',
      temperatureC: '36.8',
      temperatureMethod: 'axillary',
      notes: '瀏覽器測試體溫備註'
    })])
  );
  const temperatureRow = page.getByRole('main')
    .getByText('36.8°C', { exact: true })
    .locator('xpath=../..');
  await expect(temperatureRow).toBeVisible();
  await expect(temperatureRow).toContainText('腋溫');
  await temperatureRow.getByTitle('編輯這筆照護紀錄').click();
  logModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '編輯照護紀錄' })
  });
  await expect(logModal.getByPlaceholder('例如：36.8')).toHaveValue('36.8');
  await expect(logModal.getByPlaceholder('輸入其他備註')).toHaveValue('瀏覽器測試體溫備註');
  await expect(logModal.getByRole('button', { name: '腋溫' })).toHaveAttribute('aria-pressed', 'true');
  await logModal.getByRole('button', { name: '其他（自訂）' }).click();
  await logModal.getByPlaceholder('輸入測量方式').fill('額耳兩用');
  await logModal.getByPlaceholder('例如：36.8').fill('37.2');
  await logModal.getByRole('button', { name: '儲存修改' }).click();
  await expect.poll(() => readStoredValue(page, 'sun_baby_logs_v1')).toEqual(
    expect.arrayContaining([expect.objectContaining({
      type: 'temperature',
      temperatureC: '37.2',
      temperatureMethod: 'custom',
      temperatureMethodCustom: '額耳兩用',
      notes: '瀏覽器測試體溫備註'
    })])
  );
  await expect.poll(() => readStoredValue(page, 'sun_baby_custom_temperature_method_suggestions_v1'))
    .toEqual(['額耳兩用']);
  await page.getByRole('button', { name: '新增紀錄' }).click();
  logModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '新增照護日誌' })
  });
  await logModal.getByRole('button', { name: /體溫/ }).click();
  await logModal.getByRole('button', { name: '其他（自訂）' }).click();
  await expect(logModal.locator('#custom-temperature-method-suggestions option'))
    .toHaveAttribute('value', '額耳兩用');
  await logModal.getByRole('button', { name: '取消' }).click();
  await expect(page.getByRole('main').getByText('37.2°C', { exact: true })).toBeVisible();
  const temperatureMethod = page.getByRole('main').getByText('額耳兩用', { exact: true });
  await expect(temperatureMethod).toBeVisible();
  await page.setViewportSize({ width: 1024, height: 900 });
  const updatedTemperatureRow = page.getByRole('main')
    .getByText('37.2°C', { exact: true })
    .locator('xpath=../..');
  const temperatureHeader = updatedTemperatureRow.locator('.flex.flex-wrap.items-center.gap-2').first();
  const wideDatePosition = await temperatureHeader.locator('span').first().boundingBox();
  const wideMethodPosition = await temperatureMethod.boundingBox();
  expect(Math.abs(wideDatePosition.y - wideMethodPosition.y)).toBeLessThan(2);
  await page.setViewportSize({ width: 320, height: 900 });
  const narrowDatePosition = await temperatureHeader.locator('span').first().boundingBox();
  const narrowMethodPosition = await temperatureMethod.boundingBox();
  expect(narrowMethodPosition.y).toBeGreaterThan(narrowDatePosition.y);
  await page.setViewportSize({ width: 440, height: 900 });
});

test('saves a bathing care log through the care log', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /照護日誌/ }).click();
  await page.getByRole('button', { name: '新增紀錄' }).click();
  const logModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '新增照護日誌' })
  });
  await logModal.getByRole('button', { name: /洗澡/ }).click();
  await logModal.getByPlaceholder('例如：水溫舒適 / 洗 10 分鐘').fill('水溫舒適');
  await logModal.getByPlaceholder('輸入其他備註').fill('洗後安撫');
  await logModal.getByRole('button', { name: '儲存紀錄' }).click();
  await expect.poll(() => readStoredValue(page, 'sun_baby_logs_v1')).toEqual(
    expect.arrayContaining([expect.objectContaining({
      type: 'bathing',
      detail: '水溫舒適',
      notes: '洗後安撫'
    })])
  );
});

test('saves and edits a medication care log with structured fields', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /照護日誌/ }).click();
  await page.getByRole('button', { name: '新增紀錄' }).click();

  const logModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '新增照護日誌' })
  });
  await logModal.getByRole('button', { name: '💊 用藥' }).click();
  await logModal.getByPlaceholder('例如：維他命 D').fill('維他命 D');
  await logModal.getByPlaceholder('例如：0.5').fill('0.5');
  await logModal.locator('select').nth(0).selectOption('custom');
  await logModal.getByPlaceholder('例如：支、粒').fill('支');
  await logModal.locator('select').nth(1).selectOption('自訂');
  await logModal.getByPlaceholder('輸入用藥方式').fill('鼻腔滴入');
  await logModal.locator('input[type="date"]').fill('2026-12-19');
  await logModal.getByPlaceholder('例如：09:14').fill('10:30');
  await logModal.getByPlaceholder('輸入其他備註').fill('飯後使用');
  await logModal.getByRole('button', { name: '儲存紀錄' }).click();

  await expect.poll(() => readStoredValue(page, 'sun_baby_logs_v1')).toEqual(
    expect.arrayContaining([expect.objectContaining({
      type: 'medication',
      detail: '維他命 D',
      amount: '0.5 支',
      medicineName: '維他命 D',
      medicationDose: '0.5',
      medicationUnit: '支',
      medicationRoute: '鼻腔滴入',
      notes: '飯後使用'
    })])
  );
  const medicationRow = page.getByRole('main').getByText(/維他命 D/).locator('xpath=../../..');
  await expect(medicationRow).toContainText('維他命 D');
  await expect(medicationRow).toContainText('0.5 支');
  await expect(medicationRow).toContainText('用藥方式：鼻腔滴入');

  await medicationRow.getByTitle('編輯這筆照護紀錄').click();
  const editModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '編輯照護紀錄' })
  });
  await editModal.getByPlaceholder('例如：0.5').fill('1');
  await editModal.getByRole('button', { name: '儲存修改' }).click();
  await expect.poll(() => readStoredValue(page, 'sun_baby_logs_v1')).toEqual(
    expect.arrayContaining([expect.objectContaining({
      type: 'medication',
      amount: '1 支',
      medicationDose: '1'
    })])
  );
});

test('saves and edits a nutrition care log with structured fields', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /照護日誌/ }).click();
  await page.getByRole('button', { name: '新增紀錄' }).click();

  const logModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '新增照護日誌' })
  });
  await logModal.getByRole('button', { name: '🧴 營養品' }).click();
  await logModal.getByPlaceholder('例如：魚油、益生菌').fill('魚油');
  await logModal.getByPlaceholder('例如：0.5').fill('1');
  await logModal.locator('select').nth(0).selectOption('custom');
  await logModal.getByPlaceholder('例如：支、粒').fill('粒');
  await logModal.locator('select').nth(1).selectOption('自訂');
  await logModal.getByPlaceholder('輸入使用方式').fill('餐後吞服');
  await logModal.locator('input[type="date"]').fill('2026-12-19');
  await logModal.getByPlaceholder('例如：09:14').fill('11:30');
  await logModal.getByPlaceholder('輸入其他備註').fill('配合早餐');
  await logModal.getByRole('button', { name: '儲存紀錄' }).click();

  await expect.poll(() => readStoredValue(page, 'sun_baby_logs_v1')).toEqual(
    expect.arrayContaining([expect.objectContaining({
      type: 'nutrition',
      detail: '魚油',
      amount: '1 粒',
      nutritionName: '魚油',
      nutritionDose: '1',
      nutritionUnit: '粒',
      nutritionRoute: '餐後吞服',
      notes: '配合早餐'
    })])
  );
  const nutritionRow = page.getByRole('main').getByText(/魚油/).locator('xpath=../../..');
  await expect(nutritionRow).toContainText('魚油');
  await expect(nutritionRow).toContainText('1 粒');
  await expect(nutritionRow).toContainText('使用方式：餐後吞服');

  await nutritionRow.getByTitle('編輯這筆照護紀錄').click();
  const editModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '編輯照護紀錄' })
  });
  await editModal.getByPlaceholder('例如：0.5').fill('2');
  await editModal.getByRole('button', { name: '儲存修改' }).click();
  await expect.poll(() => readStoredValue(page, 'sun_baby_logs_v1')).toEqual(
    expect.arrayContaining([expect.objectContaining({
      type: 'nutrition',
      amount: '2 粒',
      nutritionDose: '2'
    })])
  );
});

test('clears only saved name suggestions without deleting records', async ({ page }) => {
  const vaccination = [{ id: 'vaccination-kept', vaccineName: '保留疫苗' }];
  const solidFood = [{ id: 'food-kept', foodName: '保留食材' }];
  const calendarEvents = [{
    id: 'calendar-event-kept',
    title: '保留行事曆安排',
    date: '2026-12-10',
    time: '',
    category: 'appointment',
    notes: ''
  }];
  const logs = [
    { id: 'vaccination-log-kept', type: 'vaccination', detail: '保留疫苗' },
    { id: 'food-log-kept', type: 'solidFood', detail: '保留食材' }
  ];
  const notebookNotes = [{
    id: 'note-kept',
    category: '保留的分類',
    title: '保留的筆記標題',
    content: '筆記內容'
  }];
  await page.addInitScript(({ vaccinationRecords, solidFoodRecords, calendarRecords, careLogs, notes }) => {
    localStorage.setItem('sun_baby_vaccination_logs_v1', JSON.stringify(vaccinationRecords));
    localStorage.setItem('sun_baby_solid_food_logs_v1', JSON.stringify(solidFoodRecords));
    localStorage.setItem('sun_baby_care_calendar_events_v1', JSON.stringify(calendarRecords));
    localStorage.setItem('sun_baby_logs_v1', JSON.stringify(careLogs));
    localStorage.setItem('sun_baby_notes_v1', JSON.stringify(notes));
    localStorage.setItem('sun_baby_vaccine_name_suggestions_v1', JSON.stringify(['疫苗建議']));
    localStorage.setItem('sun_baby_food_name_suggestions_v1', JSON.stringify(['食材建議']));
    localStorage.setItem('sun_baby_care_calendar_name_suggestions_v1', JSON.stringify(['行事曆建議']));
    localStorage.setItem('sun_baby_care_reminder_title_suggestions_v1', JSON.stringify(['提醒建議']));
    localStorage.setItem('sun_baby_custom_milk_type_suggestions_v1', JSON.stringify(['特殊奶水']));
    localStorage.setItem('sun_baby_custom_feeding_method_suggestions_v1', JSON.stringify(['特殊餵法']));
    localStorage.setItem('sun_baby_custom_temperature_method_suggestions_v1', JSON.stringify(['特殊測量']));
    localStorage.setItem('sun_baby_vaccination_location_suggestions_v1', JSON.stringify(['兒科診所']));
    localStorage.setItem('sun_baby_custom_dose_unit_suggestions_v1', JSON.stringify(['支']));
    localStorage.setItem('sun_baby_note_title_suggestions_v1', JSON.stringify(['筆記標題建議']));
    localStorage.setItem('sun_baby_note_category_suggestions_v1', JSON.stringify(['分類建議']));
  }, { vaccinationRecords: vaccination, solidFoodRecords: solidFood, calendarRecords: calendarEvents, careLogs: logs, notes: notebookNotes });

  await page.goto('/');
  await openHeaderTool(page, '開啟資料管理');
  const dataModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '資料管理' })
  });
  await dataModal.getByRole('button', { name: '清除所有輸入建議' }).click();

  let confirmation = page.getByRole('alertdialog');
  await expect(confirmation.getByRole('heading', { name: '資料管理' })).toBeVisible();
  await expect(confirmation).toContainText('所有已記住的輸入建議');
  await confirmation.getByRole('button', { name: '確定' }).click();
  await expect(page.getByText('已清除所有輸入建議，既有紀錄未受影響。')).toBeVisible();
  await expect.poll(() => readStoredValue(page, 'sun_baby_vaccine_name_suggestions_v1')).toEqual([]);
  await expect.poll(() => readStoredValue(page, 'sun_baby_food_name_suggestions_v1')).toEqual([]);
  await expect.poll(() => readStoredValue(page, 'sun_baby_care_calendar_name_suggestions_v1')).toEqual([]);
  await expect.poll(() => readStoredValue(page, 'sun_baby_care_reminder_title_suggestions_v1')).toEqual([]);
  await expect.poll(() => readStoredValue(page, 'sun_baby_custom_milk_type_suggestions_v1')).toEqual([]);
  await expect.poll(() => readStoredValue(page, 'sun_baby_custom_feeding_method_suggestions_v1')).toEqual([]);
  await expect.poll(() => readStoredValue(page, 'sun_baby_custom_temperature_method_suggestions_v1')).toEqual([]);
  await expect.poll(() => readStoredValue(page, 'sun_baby_vaccination_location_suggestions_v1')).toEqual([]);
  await expect.poll(() => readStoredValue(page, 'sun_baby_custom_dose_unit_suggestions_v1')).toEqual([]);
  await expect.poll(() => readStoredValue(page, 'sun_baby_note_title_suggestions_v1')).toEqual([]);
  await expect.poll(() => readStoredValue(page, 'sun_baby_note_category_suggestions_v1')).toEqual([]);
  await expect.poll(() => readStoredValue(page, 'sun_baby_vaccination_logs_v1')).toEqual(vaccination);
  await expect.poll(() => readStoredValue(page, 'sun_baby_solid_food_logs_v1')).toEqual(solidFood);
  await expect.poll(() => readStoredValue(page, 'sun_baby_care_calendar_events_v1')).toEqual(calendarEvents);
  await expect.poll(() => readStoredValue(page, 'sun_baby_logs_v1')).toEqual(logs);
  await expect.poll(() => readStoredValue(page, 'sun_baby_notes_v1')).toEqual(notebookNotes);
  await expect.poll(() => readStoredValue(page, 'sun_baby_note_categories_v1')).toContain('保留的分類');
  await dataModal.locator('button').first().click();
  await openHeaderTool(page, '開啟筆記本');
  const notebookModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '筆記本' })
  });
  await notebookModal.locator('#notebook-category-select').selectOption('');
  await expect(notebookModal.getByRole('combobox', { name: '自訂標籤分類' })).toBeVisible();
  await expect(notebookModal.locator('#notebook-note-category-suggestions option')).toHaveCount(0);
  await expect(notebookModal.locator('#notebook-note-title-suggestions option')).toHaveCount(0);
  await expect(notebookModal).toContainText('保留的筆記標題');
});

test('creates and completes a repeating care reminder', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '設定提醒' }).click();
  await expect(page.getByText('提醒日期', { exact: true })).toBeVisible();
  await expect(page.getByText('提醒時間', { exact: true })).toBeVisible();
  const reminderTitleInput = page.getByPlaceholder('例如：餵奶、尿布（可留空）');
  await expect(reminderTitleInput).toHaveAttribute('list', 'care-reminder-title-suggestions');
  await reminderTitleInput.fill('瀏覽器測試提醒');
  const dueDate = await page.evaluate(() => {
    const date = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  });
  await page.getByLabel('提醒日期').fill(dueDate);
  await page.getByLabel('提醒時間（24 小時制）').fill('10:00');
  await page.getByLabel('重複提醒').check();
  await page.getByRole('spinbutton', { name: '重複提醒間隔' }).fill('15');
  await page.getByLabel('重複提醒間隔單位').selectOption('minutes');
  await page.getByRole('button', { name: '儲存', exact: true }).click();

  await expect(page.getByText('瀏覽器測試提醒', { exact: true })).toBeVisible();
  await expect.poll(() => readStoredValue(page, 'sun_baby_care_reminders_v1')).toEqual(
    expect.arrayContaining([expect.objectContaining({
      title: '瀏覽器測試提醒',
      repeatIntervalMinutes: 15
    })])
  );
  await expect.poll(() => readStoredValue(page, 'sun_baby_care_reminder_title_suggestions_v1'))
    .toEqual(['瀏覽器測試提醒']);
  const createdReminder = (await readStoredValue(page, 'sun_baby_care_reminders_v1'))
    .find(reminder => reminder.title === '瀏覽器測試提醒');
  expect(createdReminder).not.toHaveProperty('showRemainingTime');
  await page.getByRole('button', { name: '設定提醒' }).click();
  await expect(page.locator('#care-reminder-title-suggestions option'))
    .toHaveAttribute('value', '瀏覽器測試提醒');
  await page.getByRole('button', { name: '收起' }).click();

  await page.getByRole('button', { name: '完成本次提醒：瀏覽器測試提醒' }).click();
  await expect.poll(async () => {
    const reminders = await readStoredValue(page, 'sun_baby_care_reminders_v1');
    return Date.parse(reminders[0].dueAt) > Date.now();
  }).toBe(true);
  await expect.poll(() => page.evaluate(() => localStorage.getItem('sun_baby_care_reminder_form_draft_v1'))).toBe(null);
});

test('removes remaining-time countdown while retaining legacy reminder data', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('sun_baby_care_reminders_v1', JSON.stringify([{
      id: 'legacy-countdown-reminder',
      title: '既有倒數提醒',
      dueAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
      repeatIntervalMinutes: null,
      showRemainingTime: true
    }]));
  });
  await page.goto('/');

  await expect(page.getByText('既有倒數提醒', { exact: true })).toBeVisible();
  await expect(page.getByText(/後提醒/)).toHaveCount(0);
  await page.getByRole('button', { name: '設定提醒' }).click();
  await expect(page.getByRole('checkbox', { name: '顯示提醒剩餘時間' })).toHaveCount(0);
  await expect.poll(() => readStoredValue(page, 'sun_baby_care_reminders_v1')).toEqual([
    expect.objectContaining({
      id: 'legacy-countdown-reminder',
      showRemainingTime: true
    })
  ]);
});

test('pausing care reminders retains reminders and pauses due alerts', async ({ page }) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem('care-reminder-toggle-seeded')) return;
    sessionStorage.setItem('care-reminder-toggle-seeded', 'true');
    localStorage.setItem('sun_baby_care_reminders_enabled_v1', 'false');
    localStorage.setItem('sun_baby_care_reminders_v1', JSON.stringify([{
      id: 'paused-reminder',
      title: '暫停期間的到期提醒',
      dueAt: '2026-12-01T10:00:00.000Z',
      repeatIntervalMinutes: null,
      nextRepeatToastAt: null
    }]));
  });
  await page.goto('/');

  const enableButton = page.getByRole('button', { name: '開啟照護提醒' });
  await expect(enableButton).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByText('暫停期間的到期提醒', { exact: true })).toBeVisible();
  await expect(page.getByText('☀️ 照護提醒：暫停期間的到期提醒', { exact: true })).toHaveCount(0);

  await enableButton.click();
  const enableDialog = page.getByRole('alertdialog');
  await expect(enableDialog.getByRole('heading', { name: '要開啟照護提醒嗎？' })).toBeVisible();
  await expect(enableDialog).toContainText('依醫療團隊建議安排照護');
  await enableDialog.getByRole('button', { name: '取消' }).click();
  await expect(page.getByRole('button', { name: '開啟照護提醒' })).toHaveAttribute('aria-pressed', 'false');

  await page.getByRole('button', { name: '開啟照護提醒' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: '開啟提醒' }).click();
  const disableButton = page.getByRole('button', { name: '關閉照護提醒' });
  await expect(disableButton).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('☀️ 照護提醒：暫停期間的到期提醒', { exact: true })).toBeVisible();
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_care_reminders_enabled_v1')
  ))).toBe('true');

  await disableButton.click();
  const disableDialog = page.getByRole('alertdialog');
  await expect(disableDialog.getByRole('heading', { name: '要關閉照護提醒嗎？' })).toBeVisible();
  await expect(disableDialog).toContainText('已設定的提醒資料會保留');
  await disableDialog.getByRole('button', { name: '取消' }).click();
  await expect(page.getByRole('button', { name: '關閉照護提醒' })).toHaveAttribute('aria-pressed', 'true');

  await page.getByRole('button', { name: '關閉照護提醒' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: '關閉提醒' }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: '開啟照護提醒' })).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByText('暫停期間的到期提醒', { exact: true })).toBeVisible();
  await expect.poll(() => readStoredValue(page, 'sun_baby_care_reminders_v1')).toEqual(
    expect.arrayContaining([expect.objectContaining({ id: 'paused-reminder' })])
  );
});

test('shows a toast after confirming care reminder setting changes', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: '關閉照護提醒' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: '取消' }).click();
  await expect(page.getByText('⏸️ 已關閉照護提醒；已設定的提醒資料仍會保留。', { exact: true })).toHaveCount(0);

  await page.getByRole('button', { name: '關閉照護提醒' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: '關閉提醒' }).click();
  await expect(page.getByText('⏸️ 已關閉照護提醒；已設定的提醒資料仍會保留。', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: '開啟照護提醒' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: '開啟提醒' }).click();
  await expect(page.getByText('🔔 已開啟照護提醒。', { exact: true })).toBeVisible();
});

test('confirms before discarding unsaved care reminder changes', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '設定提醒' }).click();
  await page.getByRole('button', { name: '收起' }).click();
  await expect(page.getByRole('button', { name: '設定提醒' })).toBeVisible();
  await expect(page.getByRole('alertdialog')).toHaveCount(0);

  await page.getByRole('button', { name: '設定提醒' }).click();
  await page.getByPlaceholder('例如：餵奶、尿布（可留空）').fill('尚未儲存的提醒');
  await page.getByRole('button', { name: '收起' }).click();

  const discardDialog = page.getByRole('alertdialog');
  await expect(discardDialog.getByRole('heading', { name: '備份與還原' })).toBeVisible();
  await discardDialog.getByRole('button', { name: '繼續編輯' }).click();
  await expect(page.getByPlaceholder('例如：餵奶、尿布（可留空）')).toHaveValue('尚未儲存的提醒');
  await page.getByRole('button', { name: '收起' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: '放棄並清除' }).click();

  await expect(page.getByRole('button', { name: '設定提醒' })).toBeVisible();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('sun_baby_care_reminder_form_draft_v1'))).toBe(null);
  await expect.poll(() => readStoredValue(page, 'sun_baby_care_reminders_v1')).toEqual([]);
});

test('confirms before discarding edits to a saved care reminder', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '設定提醒' }).click();
  await page.getByPlaceholder('例如：餵奶、尿布（可留空）').fill('已儲存的提醒');
  const dueDate = await page.evaluate(() => {
    const date = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  });
  await page.getByLabel('提醒日期').fill(dueDate);
  await page.getByLabel('提醒時間（24 小時制）').fill('10:00');
  await page.getByRole('button', { name: '儲存', exact: true }).click();

  await page.getByRole('button', { name: '編輯提醒：已儲存的提醒' }).click();
  await page.getByPlaceholder('例如：餵奶、尿布（可留空）').fill('修改後未儲存');
  await page.getByRole('button', { name: '取消' }).click();

  const discardDialog = page.getByRole('alertdialog');
  await expect(discardDialog.getByRole('heading', { name: '備份與還原' })).toBeVisible();
  await discardDialog.getByRole('button', { name: '放棄並清除' }).click();
  await expect(page.getByRole('button', { name: '設定提醒' })).toBeVisible();
  await expect.poll(() => readStoredValue(page, 'sun_baby_care_reminders_v1')).toEqual(
    expect.arrayContaining([expect.objectContaining({ title: '已儲存的提醒' })])
  );
});

test('persists an unfinished reminder form across reload and clears its draft with reminders', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '設定提醒' }).click();
  await page.getByPlaceholder('例如：餵奶、尿布（可留空）').fill('尚未儲存的回診提醒');
  await page.getByLabel('提醒日期').fill('2026-12-10');
  await page.getByLabel('提醒時間（24 小時制）').fill('09:30');
  await page.getByLabel('重複提醒').check();
  await page.getByRole('spinbutton', { name: '重複提醒間隔' }).fill('2');
  await page.getByLabel('重複提醒間隔單位').selectOption('hours');

  await expect.poll(() => readStoredValue(page, 'sun_baby_care_reminder_form_draft_v1')).toMatchObject({
    title: '尚未儲存的回診提醒',
    dateTime: '2026-12-10T09:30',
    repeatReminder: true,
    repeatIntervalValue: '2',
    repeatIntervalUnit: 'hours',
    showReminderForm: true
  });

  await page.reload();
  await expect(page.getByRole('button', { name: '收起' })).toBeVisible();
  await expect(page.getByPlaceholder('例如：餵奶、尿布（可留空）')).toHaveValue('尚未儲存的回診提醒');
  await expect(page.getByLabel('提醒日期')).toHaveValue('2026-12-10');
  await expect(page.getByLabel('提醒時間（24 小時制）')).toHaveValue('09:30');
  await expect(page.getByRole('checkbox', { name: '重複提醒' })).toBeChecked();
  await expect(page.getByRole('spinbutton', { name: '重複提醒間隔' })).toHaveValue('2');
  await expect(page.getByLabel('重複提醒間隔單位')).toHaveValue('hours');

  await openHeaderTool(page, '開啟資料管理');
  const dataModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '資料管理' })
  });
  await dataModal.getByRole('button', { name: '清除照護提醒' }).click();
  let confirmation = page.getByRole('alertdialog');
  await expect(confirmation.getByRole('heading', { name: '資料管理' })).toBeVisible();
  await confirmation.getByRole('button', { name: '確定' }).click();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('sun_baby_care_reminder_form_draft_v1'))).toBe(null);

  await page.reload();
  await page.getByRole('button', { name: '設定提醒' }).click();
  await expect(page.getByPlaceholder('例如：餵奶、尿布（可留空）')).toHaveValue('');
  const repeatReminderCheckbox = page.getByRole('checkbox', { name: '重複提醒' });
  await expect(repeatReminderCheckbox).not.toBeChecked();
  await repeatReminderCheckbox.check();
  await expect(page.getByRole('spinbutton', { name: '重複提醒間隔' })).toHaveValue('1');
  await expect(page.getByLabel('重複提醒間隔單位')).toHaveValue('hours');
});

test('clearing all data removes the saved care reminder form draft', async ({ page }) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem('reminder-draft-seeded')) return;
    sessionStorage.setItem('reminder-draft-seeded', 'true');
    localStorage.setItem('sun_baby_care_reminders_enabled_v1', 'false');
    localStorage.setItem('sun_baby_notebook_form_draft_v1', JSON.stringify({
      category: '回診提問',
      isCustomNoteCategory: false,
      title: '應清除的筆記草稿',
      content: '尚未完成的筆記內容'
    }));
    localStorage.setItem('sun_baby_care_reminder_form_draft_v1', JSON.stringify({
      title: '應清除的提醒草稿',
      dateTime: '2026-12-10T09:30',
      editingReminderId: null,
      repeatReminder: true,
      repeatIntervalValue: '2',
      repeatIntervalUnit: 'hours',
      showReminderForm: true
    }));
  });
  await page.goto('/');
  await openHeaderTool(page, '開啟資料管理');
  const dataModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '資料管理' })
  });
  await dataModal.getByRole('button', { name: '清除所有資料並還原預設設定' }).click();
  const confirmation = page.getByRole('alertdialog');
  await expect(confirmation.getByRole('heading', { name: '資料管理' })).toBeVisible();
  await confirmation.getByRole('button', { name: '確定' }).click();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('sun_baby_care_reminder_form_draft_v1'))).toBe(null);
  await expect.poll(() => page.evaluate(() => localStorage.getItem('sun_baby_notebook_form_draft_v1'))).toBe(null);
  await expect.poll(() => page.evaluate(() => localStorage.getItem('sun_baby_care_reminders_enabled_v1'))).toBe('true');

  await page.reload();
  await page.getByRole('dialog', { name: '歡迎使用巴掌小太陽' })
    .getByRole('button', { name: '稍後建立' })
    .click();
  await expect(page.getByRole('button', { name: '關閉照護提醒' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: '設定提醒' }).click();
  await expect(page.getByPlaceholder('例如：餵奶、尿布（可留空）')).toHaveValue('');
  const repeatReminderCheckbox = page.getByRole('checkbox', { name: '重複提醒' });
  await expect(repeatReminderCheckbox).not.toBeChecked();
  await repeatReminderCheckbox.check();
  await expect(page.getByRole('spinbutton', { name: '重複提醒間隔' })).toHaveValue('1');
  await expect(page.getByLabel('重複提醒間隔單位')).toHaveValue('hours');
  await openHeaderTool(page, '開啟筆記本');
  const notebookModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '筆記本' })
  });
  await expect(notebookModal.getByPlaceholder('在此輸入筆記細節...')).toHaveValue('');
});

test('keeps notebook content full-width on mobile and right-aligns voice controls', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  await openHeaderTool(page, '開啟筆記本');

  const notebookModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '筆記本' })
  });
  const contentInput = notebookModal.getByPlaceholder('在此輸入筆記細節...');
  const voiceInputButton = notebookModal.getByRole('button', { name: '開始語音輸入至目前選取欄位' });
  const microphoneTestButton = notebookModal.getByRole('button', { name: '測試麥克風' });
  const templateToggle = notebookModal.getByRole('button', { name: '快速套用範本' });
  await expect(notebookModal.getByRole('button', { name: '智慧推薦' })).toHaveCount(0);
  await expect(contentInput).toHaveAttribute('rows', '5');
  const mobileContentBox = await contentInput.boundingBox();
  const mobileVoiceButtonBox = await voiceInputButton.boundingBox();
  const mobileMicrophoneTestBox = await microphoneTestButton.boundingBox();
  const mobileTemplateToggleBox = await templateToggle.boundingBox();
  expect(mobileContentBox.width).toBeGreaterThan(375 * 0.65);
  expect(mobileTemplateToggleBox.width).toBeLessThan(mobileContentBox.width * 0.6);
  expect(mobileTemplateToggleBox.y).toBeGreaterThanOrEqual(mobileContentBox.y + mobileContentBox.height);
  expect(mobileTemplateToggleBox.x + mobileTemplateToggleBox.width).toBe(mobileContentBox.x + mobileContentBox.width);
  expect(mobileVoiceButtonBox.x).toBe(mobileTemplateToggleBox.x);
  expect(mobileMicrophoneTestBox.x).toBe(mobileTemplateToggleBox.x);
  expect(mobileVoiceButtonBox.y).toBeGreaterThanOrEqual(mobileTemplateToggleBox.y + mobileTemplateToggleBox.height);
  expect(mobileMicrophoneTestBox.y).toBeGreaterThanOrEqual(mobileVoiceButtonBox.y + mobileVoiceButtonBox.height);
  await expect(templateToggle).toHaveCSS('border-radius', await voiceInputButton.evaluate(button => getComputedStyle(button).borderRadius));
  await expect(templateToggle).toHaveCSS('border-color', await voiceInputButton.evaluate(button => getComputedStyle(button).borderColor));

  await page.setViewportSize({ width: 1024, height: 900 });
  const desktopContentBox = await contentInput.boundingBox();
  const desktopVoiceButtonBox = await voiceInputButton.boundingBox();
  const desktopTemplateToggleBox = await templateToggle.boundingBox();
  expect(desktopVoiceButtonBox.y).toBeLessThan(desktopContentBox.y + desktopContentBox.height);
  expect(desktopTemplateToggleBox.x).toBeGreaterThanOrEqual(desktopContentBox.x + desktopContentBox.width);
});

test('keeps the notebook form layout stable while voice input is active', async ({ page }) => {
  await page.addInitScript(() => {
    window.SpeechRecognition = class {
      start() {}
      stop() {}
      abort() {}
    };
  });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  await openHeaderTool(page, '開啟筆記本');

  const notebookModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '筆記本' })
  });
  const microphoneHelp = notebookModal.getByText('麥克風測試錄音最長 5 秒，只暫存在此裝置供播放確認，不會上傳。');
  const addNoteButton = notebookModal.getByRole('button', { name: '➕ 新增筆記' });
  const initialMicrophoneHelpY = (await microphoneHelp.boundingBox()).y;
  const initialAddNoteButtonY = (await addNoteButton.boundingBox()).y;

  await notebookModal.getByRole('button', { name: '開始語音輸入至目前選取欄位' }).click();
  await expect(notebookModal.getByRole('status')).toContainText('正在聆聽');
  await expect(notebookModal.getByRole('button', { name: '停止筆記內容語音輸入' })).toBeVisible();
  expect((await microphoneHelp.boundingBox()).y).toBe(initialMicrophoneHelpY);
  expect((await addNoteButton.boundingBox()).y).toBe(initialAddNoteButtonY);
});

test('saves notebook and doctor notes and persists night-mode preference', async ({ page }) => {
  await page.goto('/');
  await openHeaderTool(page, '開啟筆記本');
  const notebookModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '筆記本' })
  });
  const titleInput = notebookModal.getByPlaceholder('留白時會使用筆記內容第一行');
  const contentInput = notebookModal.getByPlaceholder('在此輸入筆記細節...');
  await expect(titleInput).toHaveAttribute('list', 'notebook-note-title-suggestions');
  await expect(titleInput).toHaveAttribute('autocomplete', 'off');
  const templatePicker = page.getByRole('dialog', { name: '快速套用範本' });
  const templateOptions = templatePicker.getByRole('radio');
  await notebookModal.getByRole('button', { name: '快速套用範本' }).click();
  await expect(templatePicker).toBeVisible();
  await expect(templateOptions).toHaveCount(4);
  await templatePicker.getByRole('button', { name: '關閉範本選擇' }).click();
  await titleInput.click();
  await expect.poll(() => titleInput.evaluate(input => getComputedStyle(input).boxShadow))
    .toBe('none');
  await titleInput.fill('瀏覽器測試筆記');
  await page.keyboard.press('Tab');
  await expect(contentInput).toBeFocused();
  await expect.poll(() => contentInput.evaluate(input => getComputedStyle(input).boxShadow))
    .not.toBe('none');
  await page.keyboard.press('Tab');
  await expect(notebookModal.getByRole('button', { name: '快速套用範本' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(notebookModal.getByRole('button', { name: '開始語音輸入至目前選取欄位' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(notebookModal.getByRole('button', { name: '測試麥克風' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(notebookModal.getByRole('button', { name: '➕ 新增筆記' })).toBeFocused();
  await contentInput.fill('記錄一項重要觀察');
  const searchInput = notebookModal.getByPlaceholder('搜尋筆記標題或內容...');
  const searchBorderColor = await searchInput.evaluate(input => getComputedStyle(input).borderColor);
  await searchInput.click();
  await expect.poll(() => searchInput.evaluate(input => getComputedStyle(input).borderColor))
    .toBe(searchBorderColor);
  await expect.poll(() => searchInput.evaluate(input => getComputedStyle(input).boxShadow))
    .toBe('none');
  await page.keyboard.press('Tab');
  await expect.poll(() => page.locator(':focus').evaluate(element => getComputedStyle(element).outlineStyle))
    .not.toBe('none');
  await notebookModal.getByRole('button', { name: '➕ 新增筆記' }).click();
  await expect.poll(() => readStoredValue(page, 'sun_baby_notes_v1')).toEqual(
    expect.arrayContaining([expect.objectContaining({
      title: '瀏覽器測試筆記',
      content: '記錄一項重要觀察'
    })])
  );
  await expect.poll(() => readStoredValue(page, 'sun_baby_note_title_suggestions_v1'))
    .toEqual(['瀏覽器測試筆記']);
  await expect(notebookModal.locator('#notebook-note-title-suggestions option'))
    .toHaveAttribute('value', '瀏覽器測試筆記');
  await notebookModal.getByRole('button').first().click();

  const doctorTabButton = page.getByRole('button', { name: '🏥 門診提問與看診備忘' });
  await expect(doctorTabButton).toBeVisible();
  await doctorTabButton.click();
  await expect(page.getByRole('heading', { name: '門診提問與看診備忘' })).toBeVisible();
  const doctorNoteForm = page.locator('form').filter({
    has: page.getByPlaceholder('寫下想問新生兒加護病房或主治醫師的問題...')
  });
  await page.getByPlaceholder('寫下想問新生兒加護病房或主治醫師的問題...').fill('瀏覽器測試回診問題');
  await doctorNoteForm.getByRole('button', { name: '新增紀錄' }).click();
  await expect.poll(() => readStoredValue(page, 'sun_baby_doctor_notes_v1')).toEqual(
    expect.arrayContaining([expect.objectContaining({ question: '瀏覽器測試回診問題' })])
  );

  await page.getByRole('button', { name: '夜間模式：關閉' }).click();
  await page.getByRole('menuitemradio', { name: '開啟' }).click();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('sun_baby_theme_mode_v1'))).toBe('dark');
  await page.reload();
  await expect(page.getByRole('button', { name: '夜間模式：開啟' })).toBeVisible();
});

test('suggests notebook categories saved through category management', async ({ page }) => {
  await page.goto('/');
  await openHeaderTool(page, '開啟筆記本');
  const notebookModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '筆記本' })
  });
  await notebookModal.getByRole('button', { name: '管理分類' }).click();
  await notebookModal.getByLabel('新增分類名稱').fill('早療紀錄');
  await notebookModal.getByRole('button', { name: '新增', exact: true }).click();
  await expect.poll(() => readStoredValue(page, 'sun_baby_note_category_suggestions_v1'))
    .toEqual(['早療紀錄']);
  const newCategoryInput = notebookModal.getByLabel('新增分類名稱');
  await expect(newCategoryInput).toHaveAttribute('list', 'notebook-note-category-management-suggestions');
  await expect(newCategoryInput).toHaveAttribute('autocomplete', 'off');
  await expect(notebookModal.locator('#notebook-note-category-management-suggestions option'))
    .toHaveAttribute('value', '早療紀錄');

  await notebookModal.getByRole('button', { name: '收起分類管理' }).click();
  await notebookModal.locator('#notebook-category-select').selectOption('');
  const categoryInput = notebookModal.getByRole('combobox', { name: '自訂標籤分類' });
  await expect(categoryInput).toHaveAttribute('list', 'notebook-note-category-suggestions');
  await expect(categoryInput).toHaveAttribute('autocomplete', 'off');
  await expect(notebookModal.locator('#notebook-note-category-suggestions option'))
    .toHaveAttribute('value', '早療紀錄');
  await categoryInput.fill('早療紀錄');
  await notebookModal.getByPlaceholder('留白時會使用筆記內容第一行').fill('分類建議測試');
  await notebookModal.getByPlaceholder('在此輸入筆記細節...').fill('筆記內容');
  await notebookModal.getByRole('button', { name: '➕ 新增筆記' }).click();
  await expect.poll(() => readStoredValue(page, 'sun_baby_notes_v1')).toEqual(
    expect.arrayContaining([expect.objectContaining({ category: '早療紀錄' })])
  );

  await page.reload();
  await openHeaderTool(page, '開啟筆記本');
  const reloadedNotebookModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '筆記本' })
  });
  await reloadedNotebookModal.locator('#notebook-category-select').selectOption('');
  await expect(reloadedNotebookModal.locator('#notebook-note-category-suggestions option'))
    .toHaveAttribute('value', '早療紀錄');
});

test('removes notebook category recommendations while keeping manual category selection', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('sun_baby_note_categories_v1', JSON.stringify([
      '回診提問',
      '成長大事記',
      '其他備忘',
      '餵奶紀錄'
    ]));
  });
  await page.goto('/');
  await openHeaderTool(page, '開啟筆記本');

  const notebookModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '筆記本' })
  });
  const categorySelect = notebookModal.locator('form select').first();
  await expect(categorySelect).toBeVisible();
  await expect(notebookModal.getByRole('button', { name: '智慧推薦' })).toHaveCount(0);
  await expect(notebookModal.getByText('建議分類：', { exact: false })).toHaveCount(0);
  await categorySelect.selectOption('餵奶紀錄');
  await expect(categorySelect).toHaveValue('餵奶紀錄');
});

test('allows 2000 notebook entries and 2000 characters per note', async ({ page }) => {
  await page.addInitScript((initialNotes) => {
    localStorage.setItem('sun_baby_notes_v1', JSON.stringify(initialNotes));
  }, Array.from({ length: 1999 }, (_, index) => ({
    id: `notebook-limit-${index}`,
    title: `現有筆記 ${index}`,
    content: '',
    category: '其他備忘',
    createdAt: '2026-12-10'
  })));
  await page.goto('/');
  await openHeaderTool(page, '開啟筆記本');

  const notebookModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '筆記本' })
  });
  await expect(notebookModal).toContainText('筆記 1999 / 2000 則');
  const contentInput = notebookModal.getByPlaceholder('在此輸入筆記細節...');
  await expect(contentInput).toHaveAttribute('maxlength', '2000');
  await contentInput.fill('字'.repeat(2000));
  await expect(notebookModal.getByText('2000/2000')).toBeVisible();
  await notebookModal.getByPlaceholder('留白時會使用筆記內容第一行').fill('上限測試筆記');
  await notebookModal.getByRole('button', { name: '➕ 新增筆記' }).click();
  await expect.poll(() => page.evaluate(() => {
    const savedNotes = JSON.parse(localStorage.getItem('sun_baby_notes_v1') || '[]');
    const newNote = savedNotes.find(note => note.title === '上限測試筆記');
    return { count: savedNotes.length, contentLength: newNote?.content.length };
  })).toEqual({ count: 2000, contentLength: 2000 });
  await expect(notebookModal).toContainText('筆記 2000 / 2000 則');

  await notebookModal.getByPlaceholder('留白時會使用筆記內容第一行').fill('超出上限測試');
  await contentInput.fill('不應新增');
  await notebookModal.getByRole('button', { name: '➕ 新增筆記' }).click();
  await expect(page.getByText('⚠️ 筆記總數已達 2000 則上限，請先刪除舊筆記！')).toBeVisible();
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem('sun_baby_notes_v1') || '[]').length
  ))).toBe(2000);
});

test('autosaves unfinished notebook drafts across close and reload and clears them on request', async ({ page }) => {
  await page.goto('/');
  await openHeaderTool(page, '開啟筆記本');
  let notebookModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '筆記本' })
  });
  const titleInput = notebookModal.getByPlaceholder('留白時會使用筆記內容第一行');
  const contentInput = notebookModal.getByPlaceholder('在此輸入筆記細節...');
  await notebookModal.locator('form select').first().selectOption('成長大事記');
  await titleInput.fill('自動暫存的草稿');
  await contentInput.fill('這段內容重新開啟後仍會保留');
  await expect.poll(() => readStoredValue(page, 'sun_baby_notebook_form_draft_v1')).toMatchObject({
    category: '成長大事記',
    title: '自動暫存的草稿',
    content: '這段內容重新開啟後仍會保留'
  });

  await notebookModal.getByRole('button', { name: '關閉筆記本' }).click();
  await expect(page.getByRole('alertdialog', { name: '筆記尚未儲存' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: '筆記本' })).toHaveCount(0);

  await page.reload();
  await openHeaderTool(page, '開啟筆記本');
  notebookModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '筆記本' })
  });
  await expect(notebookModal.locator('form select').first()).toHaveValue('成長大事記');
  await expect(notebookModal.getByPlaceholder('留白時會使用筆記內容第一行')).toHaveValue('自動暫存的草稿');
  await expect(notebookModal.getByPlaceholder('在此輸入筆記細節...')).toHaveValue('這段內容重新開啟後仍會保留');
  await notebookModal.getByRole('button', { name: '清除草稿' }).click();
  await expect(notebookModal.getByPlaceholder('留白時會使用筆記內容第一行')).toHaveValue('');
  await expect(notebookModal.getByPlaceholder('在此輸入筆記細節...')).toHaveValue('');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('sun_baby_notebook_form_draft_v1'))).toBe(null);
  await notebookModal.getByRole('button', { name: '關閉筆記本' }).click();

  await openHeaderTool(page, '開啟筆記本');
  notebookModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '筆記本' })
  });
  await notebookModal.getByPlaceholder('在此輸入筆記細節...').fill('新增後應清除的草稿');
  await notebookModal.getByRole('button', { name: '➕ 新增筆記' }).click();
  await expect.poll(() => readStoredValue(page, 'sun_baby_notes_v1')).toEqual(
    expect.arrayContaining([expect.objectContaining({ content: '新增後應清除的草稿' })])
  );
  await expect.poll(() => page.evaluate(() => localStorage.getItem('sun_baby_notebook_form_draft_v1'))).toBe(null);
});

test('changing notebook category without writing does not create an empty draft', async ({ page }) => {
  await page.goto('/');
  await openHeaderTool(page, '開啟筆記本');
  const notebookModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '筆記本' })
  });

  await notebookModal.locator('form select').first().selectOption('成長大事記');

  await expect(notebookModal.getByRole('status')).toHaveCount(0);
  await expect(notebookModal.getByRole('button', { name: '清除草稿' })).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => localStorage.getItem('sun_baby_notebook_form_draft_v1'))).toBe(null);
  await expect.poll(() => page.evaluate(() => localStorage.getItem('sun_baby_note_category_v1')))
    .toBe('成長大事記');
});

test('applies notebook templates and confirms before replacing existing draft content', async ({ page }) => {
  await page.goto('/');
  await openHeaderTool(page, '開啟筆記本');
  const notebookModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '筆記本' })
  });
  const titleInput = notebookModal.getByPlaceholder('留白時會使用筆記內容第一行');
  const contentInput = notebookModal.getByPlaceholder('在此輸入筆記細節...');
  const templatePicker = page.getByRole('dialog', { name: '快速套用範本' });
  const templates = templatePicker.getByRole('radiogroup', { name: '快速筆記範本' });
  const toggleTemplates = notebookModal.getByRole('button', { name: '快速套用範本' });
  await expect(templates).toBeHidden();
  const selectAndApplyTemplate = async title => {
    await toggleTemplates.click();
    await expect(templatePicker).toBeVisible();
    await templatePicker.getByRole('radio', { name: title }).check();
    await templatePicker.getByRole('button', { name: '套用範本' }).click();
  };

  await toggleTemplates.click();
  await expect(templatePicker).toBeVisible();
  await expect(templates.getByRole('radio')).toHaveCount(4);
  await expect(templatePicker.getByRole('radio', { name: '回診想問的問題' })).toBeChecked();
  await expect(templatePicker.getByRole('button', { name: '套用範本' })).toBeEnabled();
  await templatePicker.getByRole('radio', { name: '回診想問的問題' }).check();
  await templatePicker.getByRole('button', { name: '套用範本' }).click();
  await expect(titleInput).toHaveValue('回診想問的問題');
  await expect(contentInput).toHaveValue('想詢問的問題：\n\n目前觀察到的情況：\n\n補充資訊：');
  await expect(notebookModal.locator('form select').first()).toHaveValue('回診提問');

  await selectAndApplyTemplate('醫師交代與待追蹤事項');
  let templateDialog = page.getByRole('alertdialog');
  await expect(templateDialog.getByRole('heading', { name: '要套用筆記範本嗎？' })).toBeVisible();
  await templateDialog.getByRole('button', { name: '保留草稿' }).click();
  await expect(titleInput).toHaveValue('回診想問的問題');

  await selectAndApplyTemplate('日常觀察');
  templateDialog = page.getByRole('alertdialog');
  await templateDialog.getByRole('button', { name: '套用範本' }).click();
  await expect(titleInput).toHaveValue('日常觀察');
  await expect(contentInput).toHaveValue('日期／時間：\n\n觀察內容：\n\n後續想記錄：');

  await selectAndApplyTemplate('成長里程碑');
  templateDialog = page.getByRole('alertdialog');
  await templateDialog.getByRole('button', { name: '套用範本' }).click();
  await expect(titleInput).toHaveValue('成長里程碑');
  await expect(contentInput).toHaveValue('日期：\n矯正月齡／實際月齡：\n新發現的能力或變化：\n補充觀察：');

  await selectAndApplyTemplate('日常觀察');
  templateDialog = page.getByRole('alertdialog');
  await templateDialog.getByRole('button', { name: '套用範本' }).click();
  await expect(titleInput).toHaveValue('日常觀察');
  await contentInput.fill('日期／時間：\n\n觀察內容：寶寶今天精神不錯。\n\n後續想記錄：');
  await notebookModal.getByRole('button', { name: '➕ 新增筆記' }).click();

  await expect.poll(() => readStoredValue(page, 'sun_baby_notes_v1')).toEqual(
    expect.arrayContaining([expect.objectContaining({
      title: '日常觀察',
      content: '日期／時間：\n\n觀察內容：寶寶今天精神不錯。\n\n後續想記錄：'
    })])
  );
  await expect.poll(() => page.evaluate(() => localStorage.getItem('sun_baby_notebook_form_draft_v1'))).toBe(null);
});

test('allows an empty notebook title and uses the first content line as its display title', async ({ page }) => {
  await page.goto('/');
  await openHeaderTool(page, '開啟筆記本');
  const notebookModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '筆記本' })
  });
  const titleInput = notebookModal.getByPlaceholder('留白時會使用筆記內容第一行');
  const contentInput = notebookModal.getByPlaceholder('在此輸入筆記細節...');
  await notebookModal.getByRole('button', { name: '➕ 新增筆記' }).click();
  await expect(page.getByText('⚠️ 請輸入標題或筆記內容！')).toBeVisible();
  await expect.poll(() => readStoredValue(page, 'sun_baby_notes_v1')).toEqual([]);

  await contentInput.fill('\n寶寶今天狀況穩定，吃奶量也有進步\n持續觀察');
  await notebookModal.getByRole('button', { name: '➕ 新增筆記' }).click();
  await expect.poll(() => readStoredValue(page, 'sun_baby_notes_v1')).toEqual([
    expect.objectContaining({
      title: '',
      content: '寶寶今天狀況穩定，吃奶量也有進步\n持續觀察'
    })
  ]);
  await expect(notebookModal.getByRole('heading', { name: '寶寶今天狀況穩定，吃奶量也有進步' })).toBeVisible();
  await expect(titleInput).toHaveValue('');
  await notebookModal.getByTitle('編輯筆記').click();
  await expect(titleInput).toHaveValue('寶寶今天狀況穩定，吃奶量也有進步');
  await expect(notebookModal.getByText('16/30')).toBeVisible();
  await notebookModal.getByRole('button', { name: '💾 儲存修改' }).click();
  await expect.poll(() => readStoredValue(page, 'sun_baby_notes_v1')).toEqual([
    expect.objectContaining({
      title: '',
      content: '寶寶今天狀況穩定，吃奶量也有進步\n持續觀察'
    })
  ]);
  await expect(titleInput).toHaveValue('');
  await notebookModal.getByRole('button', { name: '關閉筆記本' }).click();
});

test('notebook confirmations keep their messages and defer actions until confirmed', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('sun_baby_notes_v1', JSON.stringify([{
      id: 'notebook-confirmation-note',
      title: '確認視窗測試筆記',
      content: '原始筆記內容',
      category: '自訂分類',
      createdAt: '2026-12-10'
    }]));
    localStorage.setItem('sun_baby_note_categories_v1', JSON.stringify([
      '回診提問',
      '成長大事記',
      '其他備忘',
      '自訂分類',
      '空分類'
    ]));
  });
  await page.goto('/');
  await openHeaderTool(page, '開啟筆記本');
  const notebookModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '筆記本' })
  });

  await notebookModal.getByTitle('編輯筆記').click();
  await notebookModal.getByPlaceholder('在此輸入筆記細節...').fill('修改後內容');
  await notebookModal.getByRole('button', { name: '取消', exact: true }).click();
  let confirmation = page.getByRole('alertdialog', { name: '筆記本' });
  await expect(confirmation).toContainText('放棄後會清除這次尚未儲存的筆記修改，已儲存的筆記不受影響。確定要放棄嗎？');
  await confirmation.getByRole('button', { name: '取消' }).click();
  await expect(notebookModal.getByPlaceholder('在此輸入筆記細節...')).toHaveValue('修改後內容');

  await notebookModal.getByRole('button', { name: '取消', exact: true }).click();
  confirmation = page.getByRole('alertdialog', { name: '筆記本' });
  await confirmation.getByRole('button', { name: '確定' }).click();
  await expect(notebookModal.getByText('原始筆記內容')).toBeVisible();

  await notebookModal.getByRole('button', { name: '管理分類' }).click();
  const emptyCategory = notebookModal.locator('span').filter({ hasText: '空分類' }).locator('..');
  await emptyCategory.getByRole('button', { name: '刪除' }).click();
  confirmation = page.getByRole('alertdialog', { name: '筆記本' });
  await expect(confirmation).toContainText('確定刪除「空分類」分類嗎？');
  await confirmation.getByRole('button', { name: '取消' }).click();
  await expect(emptyCategory).toBeVisible();

  await emptyCategory.getByRole('button', { name: '刪除' }).click();
  confirmation = page.getByRole('alertdialog', { name: '筆記本' });
  await confirmation.getByRole('button', { name: '確定' }).click();
  await expect(emptyCategory).toHaveCount(0);

  await notebookModal.getByRole('button', { name: '還原預設分類' }).click();
  confirmation = page.getByRole('alertdialog', { name: '筆記本' });
  await expect(confirmation).toContainText('還原預設分類並刪除所有自訂分類？使用自訂分類的筆記會保留，並改歸「未分類」。');
  await confirmation.getByRole('button', { name: '確定' }).click();
  await expect.poll(() => readStoredValue(page, 'sun_baby_notes_v1')).toEqual([
    expect.objectContaining({ category: '未分類' })
  ]);

  await notebookModal.getByTitle('刪除筆記').click();
  confirmation = page.getByRole('alertdialog', { name: '筆記本' });
  await expect(confirmation).toContainText('刪除這則筆記？');
  await expect(confirmation).toContainText('確定要刪除「確認視窗測試筆記」嗎？刪除後將無法復原。');
  await confirmation.getByRole('button', { name: '取消' }).click();
  await expect(notebookModal.getByText('確認視窗測試筆記')).toBeVisible();
  await notebookModal.getByTitle('刪除筆記').click();
  confirmation = page.getByRole('alertdialog', { name: '筆記本' });
  await confirmation.getByRole('button', { name: '確定' }).click();
  await expect.poll(() => readStoredValue(page, 'sun_baby_notes_v1')).toEqual([]);
});

test('persists the selected notebook category and resets it when clearing the notebook', async ({ page }) => {
  await page.goto('/');
  await openHeaderTool(page, '開啟筆記本');
  let notebookModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '筆記本' })
  });
  const categorySelect = notebookModal.locator('form select').first();
  await categorySelect.selectOption('成長大事記');
  await notebookModal.getByRole('button', { name: '關閉筆記本' }).click();
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_note_category_v1')
  ))).toBe('成長大事記');

  await page.reload();
  await openHeaderTool(page, '開啟筆記本');
  notebookModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '筆記本' })
  });
  await expect(notebookModal.locator('form select').first()).toHaveValue('成長大事記');
  await notebookModal.getByRole('button', { name: '關閉筆記本' }).click();

  await openHeaderTool(page, '開啟資料管理');
  await page.getByRole('button', { name: '清除筆記本' }).click();
  const confirmation = page.getByRole('alertdialog');
  await expect(confirmation.getByRole('heading', { name: '資料管理' })).toBeVisible();
  await confirmation.getByRole('button', { name: '確定' }).click();
  await expect.poll(() => page.evaluate(() => localStorage.getItem('sun_baby_notebook_form_draft_v1'))).toBe(null);
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_note_category_v1')
  ))).toBe('回診提問');
  const dataManagementModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '資料管理' })
  });
  await dataManagementModal.locator('button').first().click();

  await openHeaderTool(page, '開啟筆記本');
  notebookModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '筆記本' })
  });
  await expect(notebookModal.locator('form select').first()).toHaveValue('回診提問');
});

test('persists the selected doctor-note category and resets it when clearing doctor notes', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /看診備忘/ }).click();
  let doctorNoteForm = page.locator('form').filter({
    has: page.getByPlaceholder('寫下想問新生兒加護病房或主治醫師的問題...')
  });
  const categorySelect = doctorNoteForm.locator('select').first();
  await categorySelect.selectOption('看診備忘');
  await doctorNoteForm.getByPlaceholder('寫下想問新生兒加護病房或主治醫師的問題...')
    .fill('記錄一項看診備忘');
  await doctorNoteForm.getByRole('button', { name: '新增紀錄' }).click();
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_doctor_note_category_v1')
  ))).toBe('看診備忘');
  await expect(categorySelect).toHaveValue('看診備忘');

  await page.reload();
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_doctor_note_category_v1')
  ))).toBe('看診備忘');
  await page.getByRole('button', { name: /看診備忘/ }).click();
  doctorNoteForm = page.locator('form').filter({
    has: page.getByPlaceholder('寫下想問新生兒加護病房或主治醫師的問題...')
  });
  await expect(doctorNoteForm.locator('select').first()).toHaveValue('看診備忘');

  await openHeaderTool(page, '開啟資料管理');
  await page.getByRole('button', { name: '清除看診備忘' }).click();
  const confirmation = page.getByRole('alertdialog');
  await expect(confirmation.getByRole('heading', { name: '資料管理' })).toBeVisible();
  await confirmation.getByRole('button', { name: '確定' }).click();
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_doctor_note_category_v1')
  ))).toBe('門診提問');
});

test('exports a readable PDF report from the browser', async ({ page }) => {
  await page.goto('/');

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    openHeaderTool(page, '依目前設定下載完整記錄 PDF')
  ]);
  const filePath = await download.path();
  const pdfContents = require('node:fs').readFileSync(filePath);

  expect(download.suggestedFilename()).toMatch(/\.pdf$/i);
  expect(pdfContents.subarray(0, 5).toString()).toBe('%PDF-');
  await expect(page.getByText('PDF 報告已順利匯出下載！')).toBeVisible();
});

test('shows storage usage with categories whose totals match the progress bar total', async ({ page }) => {
  await page.goto('/');
  await openHeaderTool(page, '儲存空間管理');

  const modal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '儲存空間管理' })
  });
  const usageText = modal.getByText(/\d+\.\d+ KB \/ 5 MB（使用率約 .*%）/);
  await expect(usageText).toBeVisible();
  expect(await usageText.textContent()).not.toContain('約 <');
  const progressBar = modal.getByRole('progressbar', { name: '本機儲存空間使用率' });
  await expect(progressBar).toHaveAttribute('aria-valuemin', '0');
  await expect(progressBar).toHaveAttribute('aria-valuemax', '100');
  await expect(progressBar).toHaveAttribute('aria-valuenow', /^\d+(?:\.\d+)?$/);
  await expect(progressBar.locator('div')).toHaveAttribute('style', /width:\s*\d+(?:\.\d+)?%/);

  await modal.getByText('各類資料用量', { exact: true }).click();
  const categoryValues = await modal.locator('[data-storage-category-bytes]').evaluateAll(elements => (
    elements.map(element => Number(element.getAttribute('data-storage-category-bytes')))
  ));
  const categoryTotal = Number(await modal.locator('[data-storage-total-bytes]').getAttribute('data-storage-total-bytes'));
  await expect(modal.locator('[data-storage-total-bytes]')).toContainText('字元（估算）');
  await expect(modal.locator('[data-storage-category-bytes]').first()).toContainText('字元（估算）');
  const localStorageTotal = await page.evaluate(() => {
    let total = 0;
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (!key) continue;
      total += key.length + (localStorage.getItem(key) || '').length;
    }
    return total;
  });
  expect(categoryValues.length).toBeGreaterThan(0);
  expect(categoryValues.reduce((total, value) => total + value, 0)).toBe(categoryTotal);
  expect(categoryTotal).toBe(localStorageTotal);
});

test('shows a toast when a development milestone is completed or unchecked', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('sun_baby_milestones_v1', JSON.stringify([
      { id: 'toast-test', text: 'Toast verification milestone', done: false }
    ]));
  });
  await page.goto('/');
  await page.getByRole('button', { name: '📈 矯正月齡生長曲線' }).click();

  const milestone = page.getByText('Toast verification milestone', { exact: true });
  await milestone.click();
  await expect(page.getByText('✅ 已完成發展里程碑', { exact: true })).toBeVisible();
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem('sun_baby_milestones_v1'))[0].done
  ))).toBe(true);

  await milestone.click();
  await expect(page.getByText('↩️ 已取消完成發展里程碑', { exact: true })).toBeVisible();
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem('sun_baby_milestones_v1'))[0].done
  ))).toBe(false);
});

test('saves blessing card settings and downloads a JPEG without saving unsaved edits', async ({ page }) => {
  await page.goto('/');
  const storageBefore = await page.evaluate(() => JSON.stringify(
    Object.fromEntries(Array.from({ length: localStorage.length }, (_, index) => {
      const key = localStorage.key(index);
      return [key, key === null ? null : localStorage.getItem(key)];
    }))
  ));
  await page.getByRole('button', { name: /今日快照/ }).click();
  await page.getByRole('button', { name: '開始製作' }).click();

  const modal = page.getByRole('dialog', { name: '祝福卡片製作' });
  await expect(modal).toBeVisible();
  const canvas = modal.getByLabel('祝福卡片預覽');
  const originalPreview = await canvas.evaluate(element => element.toDataURL());
  await modal.getByLabel('卡片樣式').selectOption('blossom');
  await expect.poll(() => canvas.evaluate(element => element.toDataURL())).not.toBe(originalPreview);
  await modal.getByLabel('寶寶暱稱（選填）').fill('小太陽');
  await modal.getByLabel('想對寶寶說的話').fill('願你平安長大');
  await modal.getByRole('button', { name: '關閉祝福卡片製作' }).click();
  const discardConfirmation = page.getByRole('alertdialog');
  await expect(discardConfirmation).toContainText('尚未儲存的祝福卡片內容');
  await discardConfirmation.getByRole('button', { name: '繼續編輯' }).click();
  await expect(modal).toBeVisible();
  expect(await page.evaluate(() => JSON.stringify(
    Object.fromEntries(Array.from({ length: localStorage.length }, (_, index) => {
      const key = localStorage.key(index);
      return [key, key === null ? null : localStorage.getItem(key)];
    }))
  ))).toBe(storageBefore);
  await modal.getByRole('button', { name: '儲存並關閉' }).click();
  await expect(modal).toHaveCount(0);
  await expect(page.getByText('✅ 祝福卡片內容已儲存。')).toBeVisible();
  const savedDraft = await page.evaluate(() => JSON.parse(localStorage.getItem('sun_baby_blessing_card_draft_v1')));
  expect(savedDraft).toEqual({
    theme: 'blossom',
    babyName: '小太陽',
    message: '願你平安長大'
  });
  const storageAfterSave = await page.evaluate(() => JSON.stringify(
    Object.fromEntries(Array.from({ length: localStorage.length }, (_, index) => {
      const key = localStorage.key(index);
      return [key, key === null ? null : localStorage.getItem(key)];
    }))
  ));
  await page.getByRole('button', { name: '開始製作' }).click();
  const reopenedModal = page.getByRole('dialog', { name: '祝福卡片製作' });
  await expect(reopenedModal.getByLabel('卡片樣式')).toHaveValue('blossom');
  await expect(reopenedModal.getByLabel('寶寶暱稱（選填）')).toHaveValue('小太陽');
  await expect(reopenedModal.getByLabel('想對寶寶說的話')).toHaveValue('願你平安長大');

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    reopenedModal.getByRole('button', { name: '下載 JPG' }).click()
  ]);
  const fileContents = require('node:fs').readFileSync(await download.path());
  expect(download.suggestedFilename()).toMatch(/^巴掌小太陽-祝福卡片-\d{4}-\d{2}-\d{2}\.jpg$/);
  expect(fileContents.subarray(0, 2)).toEqual(Buffer.from([0xFF, 0xD8]));
  expect(fileContents.length).toBeGreaterThan(1000);
  expect(await page.evaluate(() => JSON.stringify(
    Object.fromEntries(Array.from({ length: localStorage.length }, (_, index) => {
      const key = localStorage.key(index);
      return [key, key === null ? null : localStorage.getItem(key)];
    }))
  ))).toBe(storageAfterSave);
});

test('shows only a failure message when saving encounters a storage quota error', async ({ page }) => {
  await page.addInitScript(() => {
    const originalSetItem = Storage.prototype.setItem;
    window.__blockAppLogSave = false;
    Storage.prototype.setItem = function (key, value) {
      if (this === window.localStorage && key === 'sun_baby_logs_v1' && window.__blockAppLogSave) {
        throw new DOMException('Storage quota exceeded', 'QuotaExceededError');
      }
      return originalSetItem.call(this, key, value);
    };
  });
  const downloads = [];
  page.on('download', download => downloads.push(download));
  await page.goto('/');
  await page.evaluate(() => {
    window.__blockAppLogSave = true;
  });
  await page.getByRole('button', { name: /照護日誌/ }).click();
  await page.getByRole('button', { name: '新增紀錄' }).click();
  const logModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '新增照護日誌' })
  });
  await logModal.getByPlaceholder('例如：60').fill('90');
  await logModal.getByRole('button', { name: '儲存紀錄' }).click();

  await expect(page.getByText('❌ 本機儲存空間不足，資料未儲存。請釋出空間後再試。')).toBeVisible();
  await expect(page.getByRole('button', { name: '\u5176\u4ed6\u65b9\u6848' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: '\u6e05\u7406', exact: true })).toHaveCount(0);
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  expect(downloads).toHaveLength(0);
});

test('keeps the main page and profile form within a mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');

  await page.getByTitle('開啟工具選單').click();
  await expect(page.getByRole('menu', { name: '工具選單' })).toBeVisible();
  await expect(page.getByRole('menu', { name: '工具選單' })).toHaveCSS('width', '375px');
  await page.getByRole('button', { name: '關閉工具選單' }).click();
  await expect(page.getByRole('menu', { name: '工具選單' })).toHaveCount(0);
  await page.getByTitle('開啟工具選單').click();
  await expect(page.getByRole('menuitem', { name: '備份與還原', exact: true })).toBeVisible();
  await expect.poll(() => page.evaluate(() => (
    document.documentElement.scrollWidth <= window.innerWidth
  ))).toBe(true);
  await page.getByRole('button', { name: '關閉工具選單' }).click();

  await page.getByRole('button', { name: '自訂/修改' }).click();
  await expect(page.getByRole('heading', { name: '寶寶基本資料' })).toBeVisible();
  const profileDates = await page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '寶寶基本資料' })
  }).locator('input[type="date"]').evaluateAll(inputs => inputs.map(input => input.getBoundingClientRect().top));
  expect(profileDates[1]).toBeGreaterThan(profileDates[0]);
  await expect.poll(() => page.evaluate(() => (
    document.documentElement.scrollWidth <= window.innerWidth
  ))).toBe(true);
});

test('confirms discarding an unsaved care log and clears the form', async ({ page }) => {
  await page.addInitScript(() => {
    const now = new Date();
    const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    localStorage.setItem('sun_baby_logs_v1', JSON.stringify([{
      id: 'existing-care-log',
      date,
      time: '10:00',
      type: 'feeding',
      detail: '配方奶',
      amount: '40ml',
      notes: ''
    }]));
  });
  await page.goto('/');
  await page.getByRole('button', { name: /照護日誌/ }).click();
  await page.getByRole('button', { name: '新增紀錄' }).click();
  let logModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '新增照護日誌' })
  });
  const feedingAmount = logModal.getByPlaceholder('例如：60');
  await feedingAmount.fill('42');
  await logModal.getByRole('button', { name: '取消' }).click();

  let discardDialog = page.getByRole('alertdialog', { name: '備份與還原' });
  await expect(discardDialog).toBeVisible();
  await expect(discardDialog).toContainText('尚未儲存的照護紀錄，已儲存的紀錄不受影響。');
  await discardDialog.getByRole('button', { name: '繼續編輯' }).click();
  await expect(feedingAmount).toHaveValue('42');

  await logModal.getByRole('button', { name: '取消' }).click();
  discardDialog = page.getByRole('alertdialog', { name: '備份與還原' });
  await discardDialog.getByRole('button', { name: '放棄並清除' }).click();
  await expect(page.getByRole('heading', { name: '新增照護日誌' })).toHaveCount(0);

  await page.getByRole('button', { name: '新增紀錄' }).click();
  logModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '新增照護日誌' })
  });
  await expect(logModal.getByPlaceholder('例如：60')).toHaveValue('');
  await logModal.getByRole('button', { name: '關閉照護日誌' }).click();
  await expect(page.getByRole('alertdialog', { name: '備份與還原' })).toHaveCount(0);

  await page.getByTitle('編輯這筆照護紀錄').click();
  logModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '編輯照護紀錄' })
  });
  const editedAmount = logModal.getByPlaceholder('例如：60');
  await editedAmount.fill('45');
  await logModal.getByRole('button', { name: '取消' }).click();
  discardDialog = page.getByRole('alertdialog', { name: '備份與還原' });
  await discardDialog.getByRole('button', { name: '放棄並清除' }).click();
  await expect.poll(() => readStoredValue(page, 'sun_baby_logs_v1')).toEqual([
    expect.objectContaining({ id: 'existing-care-log', amount: '40ml' })
  ]);
});

test('confirms discarding an unsaved growth measurement and clears the form', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /矯正月齡生長曲線/ }).click();
  await page.getByRole('button', { name: '新增測量點' }).click();
  let growthModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '新增生長數據紀錄' })
  });
  const weightInput = growthModal.locator('input[type="number"]').nth(0);
  await weightInput.fill('5.2');
  await growthModal.getByRole('button', { name: '取消' }).click();

  let discardDialog = page.getByRole('alertdialog', { name: '備份與還原' });
  await expect(discardDialog).toBeVisible();
  await expect(discardDialog).toContainText('尚未儲存的生長測量紀錄，已儲存的紀錄不受影響。');
  await discardDialog.getByRole('button', { name: '繼續編輯' }).click();
  await expect(weightInput).toHaveValue('5.2');

  await growthModal.getByRole('button', { name: '取消' }).click();
  discardDialog = page.getByRole('alertdialog', { name: '備份與還原' });
  await discardDialog.getByRole('button', { name: '放棄並清除' }).click();
  await expect(page.getByRole('heading', { name: '新增生長數據紀錄' })).toHaveCount(0);

  await page.getByRole('button', { name: '新增測量點' }).click();
  growthModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '新增生長數據紀錄' })
  });
  await expect(growthModal.locator('input[type="number"]').nth(0)).not.toHaveValue('5.2');
  await growthModal.getByRole('button', { name: '關閉生長測量視窗' }).click();
  await expect(page.getByRole('alertdialog', { name: '備份與還原' })).toHaveCount(0);

  await page.getByRole('button', { name: '新增測量點' }).click();
  growthModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '新增生長數據紀錄' })
  });
  await growthModal.locator('input[type="number"]').nth(0).fill('4.5');
  await growthModal.getByRole('button', { name: '儲存數據' }).click();
  await expect.poll(() => readStoredValue(page, 'sun_baby_growth_history_v1')).toEqual(
    expect.arrayContaining([expect.objectContaining({ weight: '4.5' })])
  );
  await page.getByRole('button', { name: '編輯紀錄' }).first().click();
  growthModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '編輯生長數據紀錄' })
  });
  const editedWeight = growthModal.locator('input[type="number"]').nth(0);
  await editedWeight.fill('4.8');
  await growthModal.getByRole('button', { name: '取消' }).click();
  discardDialog = page.getByRole('alertdialog', { name: '備份與還原' });
  await expect(discardDialog).toBeVisible();
  await discardDialog.getByRole('button', { name: '繼續編輯' }).click();
  await expect(editedWeight).toHaveValue('4.8');
  await growthModal.getByRole('button', { name: '取消' }).click();
  discardDialog = page.getByRole('alertdialog', { name: '備份與還原' });
  await discardDialog.getByRole('button', { name: '放棄並清除' }).click();
  await expect.poll(() => readStoredValue(page, 'sun_baby_growth_history_v1')).toEqual(
    expect.arrayContaining([expect.objectContaining({ weight: '4.5' })])
  );
});

test('confirms discarding unsaved doctor notes and visit summaries', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /看診備忘/ }).click();
  const questionInput = page.getByPlaceholder('寫下想問新生兒加護病房或主治醫師的問題...');
  await questionInput.fill('尚未儲存的回診問題');
  await page.getByRole('button', { name: '清除草稿' }).click();

  let discardDialog = page.getByRole('alertdialog', { name: '備份與還原' });
  await expect(discardDialog).toBeVisible();
  await expect(discardDialog).toContainText('尚未儲存的看診備忘或門診提問，已儲存的紀錄不受影響。');
  await discardDialog.getByRole('button', { name: '繼續編輯' }).click();
  await expect(questionInput).toHaveValue('尚未儲存的回診問題');
  await page.getByRole('button', { name: '清除草稿' }).click();
  discardDialog = page.getByRole('alertdialog', { name: '備份與還原' });
  await discardDialog.getByRole('button', { name: '放棄並清除' }).click();
  await expect(questionInput).toHaveValue('');

  await questionInput.fill('已儲存的回診問題');
  await page.getByRole('button', { name: '新增紀錄' }).click();
  await expect.poll(() => readStoredValue(page, 'sun_baby_doctor_notes_v1')).toEqual(
    expect.arrayContaining([expect.objectContaining({ question: '已儲存的回診問題' })])
  );
  await page.getByRole('button', { name: '編輯', exact: true }).click();
  await questionInput.fill('尚未儲存的修改');
  await page.getByRole('button', { name: '取消' }).click();
  discardDialog = page.getByRole('alertdialog', { name: '備份與還原' });
  await expect(discardDialog).toBeVisible();
  await expect(discardDialog).toContainText('尚未儲存的看診備忘或門診提問，已儲存的紀錄不受影響。');
  await discardDialog.getByRole('button', { name: '繼續編輯' }).click();
  await expect(questionInput).toHaveValue('尚未儲存的修改');
  await page.getByRole('button', { name: '取消' }).click();
  discardDialog = page.getByRole('alertdialog', { name: '備份與還原' });
  await discardDialog.getByRole('button', { name: '放棄並清除' }).click();
  await expect.poll(() => readStoredValue(page, 'sun_baby_doctor_notes_v1')).toEqual(
    expect.arrayContaining([expect.objectContaining({ question: '已儲存的回診問題' })])
  );

  await page.getByRole('button', { name: '新增看診摘要' }).click();
  const summaryInput = page.locator('#doctor-visit-summary');
  await summaryInput.fill('尚未儲存的摘要');
  await page.getByRole('button', { name: '取消' }).click();
  discardDialog = page.getByRole('alertdialog', { name: '備份與還原' });
  await expect(discardDialog).toBeVisible();
  await expect(discardDialog).toContainText('尚未儲存的看診摘要，已儲存的摘要不受影響。');
  await discardDialog.getByRole('button', { name: '繼續編輯' }).click();
  await expect(summaryInput).toHaveValue('尚未儲存的摘要');
  await page.getByRole('button', { name: '取消' }).click();
  discardDialog = page.getByRole('alertdialog', { name: '備份與還原' });
  await discardDialog.getByRole('button', { name: '放棄並清除' }).click();
  await expect(page.locator('#doctor-visit-summary')).toHaveCount(0);
});

test('shows local system information and copies it only when requested', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'userAgent', {
      configurable: true,
      value: 'Mozilla/5.0 (Linux; Android 14; Pixel 8 Build/UP1A) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'
    });
    Object.defineProperty(navigator, 'userAgentData', {
      configurable: true,
      value: {
        platform: 'Android',
        model: '',
        getHighEntropyValues: async () => ({
          model: 'Pixel 8',
          platformVersion: '14.0.0',
          fullVersionList: [
            { brand: 'Google Chrome', version: '131.0.6778.0' },
            { brand: 'Chromium', version: '131.0.0.0' }
          ]
        })
      }
    });
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async text => {
          window.__copiedSystemInfo = text;
        }
      }
    });
  });
  await page.goto('/');
  await openHeaderTool(page, '說明與特色');

  const systemInfo = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '📖 「巴掌小太陽」說明與特色' })
  }).getByText('💻 系統資訊').locator('..');
  await expect(systemInfo).toContainText('裝置型號：Pixel 8');
  await expect(systemInfo).toContainText('作業系統：Android 14');
  await expect(systemInfo).toContainText('瀏覽器：Google Chrome 131.0.6778.0');
  await expect.poll(() => page.evaluate(() => window.__copiedSystemInfo)).toBeUndefined();

  const copySystemInfoButton = systemInfo.getByRole('button', { name: '複製裝置資訊' });
  const copyButtonBox = await copySystemInfoButton.boundingBox();
  const copyButtonRowBox = await copySystemInfoButton.locator('..').boundingBox();
  expect(copyButtonBox.x + copyButtonBox.width).toBeCloseTo(copyButtonRowBox.x + copyButtonRowBox.width, 1);
  await copySystemInfoButton.click();
  await expect(page.getByText('📋 裝置資訊已複製到剪貼簿！')).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.__copiedSystemInfo)).toBe(
    '巴掌小太陽裝置資訊\n裝置型號：Pixel 8\n作業系統：Android 14\n瀏覽器：Google Chrome 131.0.6778.0'
  );
});

test('formats Windows platform information without exposing the raw Client Hints version', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'userAgent', {
      configurable: true,
      value: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36'
    });
    Object.defineProperty(navigator, 'userAgentData', {
      configurable: true,
      value: {
        platform: 'Windows',
        model: '',
        getHighEntropyValues: async () => ({
          model: '',
          platformVersion: '19.0.0',
          fullVersionList: [
            { brand: 'Google Chrome', version: '158.0.8127.108' },
            { brand: 'Chromium', version: '158.0.0.0' }
          ]
        })
      }
    });
  });
  await page.goto('/');
  await openHeaderTool(page, '說明與特色');

  const systemInfo = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '📖 「巴掌小太陽」說明與特色' })
  }).getByText('💻 系統資訊').locator('..');
  await expect(systemInfo).toContainText('裝置型號：無法取得（瀏覽器未提供）');
  await expect(systemInfo).toContainText('作業系統：Windows 11');
  await expect(systemInfo).not.toContainText('19.0.0');
  await expect(systemInfo).toContainText('瀏覽器：Google Chrome 158.0.8127.108');
});

test('shows the centered LINE contact QR code below the privacy notice in the about modal', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: '聯絡方式' })).toHaveCount(0);
  await openHeaderTool(page, '說明與特色');

  const modal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '📖 「巴掌小太陽」說明與特色' })
  });
  await expect(modal).toContainText('支援對齊【預產期】之矯正月齡（亦稱矯正年齡）');
  const contactHeading = modal.getByRole('heading', { name: '聯絡方式' });
  await expect(contactHeading).toBeVisible();
  await expect(page.getByRole('heading', { name: '聯絡方式' })).toHaveCount(1);
  await expect(modal).toContainText('使用巴掌小太陽應用程式時若有任何問題，歡迎透過 LINE 與我聯絡。');
  const copyrightHeading = modal.getByText('© 著作權聲明', { exact: true });
  await expect(copyrightHeading).toBeVisible();
  await expect(modal).toContainText('「巴掌小太陽」由蘇亮愷開發。本人原創之程式碼、介面設計及文字內容，其著作權依法受保護；第三方元件與素材則依各自授權使用。免費提供不代表放棄著作權。');
  const lineQrCode = modal.getByRole('img', { name: 'LINE 聯絡 QR Code' });
  await expect(lineQrCode).toBeVisible();
  await expect(lineQrCode).toHaveClass(/mx-auto/);
  await expect(modal.getByText('LINE', { exact: true })).toHaveCount(0);
  await expect(modal.getByRole('img', { name: 'Facebook 個人檔案 QR Code' })).toHaveCount(0);

  const contactFollowsPrivacy = await modal.evaluate(modalElement => {
    const privacyHeading = Array.from(modalElement.querySelectorAll('div'))
      .find(element => element.textContent.trim() === '🔒 隱私權與資料安全保護聲明');
    const copyright = Array.from(modalElement.querySelectorAll('div'))
      .find(element => element.textContent.trim() === '© 著作權聲明');
    const contact = Array.from(modalElement.querySelectorAll('h4'))
      .find(element => element.textContent.trim() === '聯絡方式');
    return Boolean(
      privacyHeading
      && copyright
      && contact
      && (privacyHeading.compareDocumentPosition(contact) & Node.DOCUMENT_POSITION_FOLLOWING)
      && (privacyHeading.compareDocumentPosition(copyright) & Node.DOCUMENT_POSITION_FOLLOWING)
      && (copyright.compareDocumentPosition(contact) & Node.DOCUMENT_POSITION_FOLLOWING)
    );
  });
  expect(contactFollowsPrivacy).toBe(true);
});
