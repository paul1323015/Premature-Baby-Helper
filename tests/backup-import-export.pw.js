const { test, expect } = require('@playwright/test');

const readStoredSuggestions = (page, key) => page.evaluate((storageKey) => (
  JSON.parse(localStorage.getItem(storageKey) || '[]')
), key);

const backupFile = (data) => ({
  name: 'baby-backup.json',
  mimeType: 'application/json',
  buffer: Buffer.from(JSON.stringify(data))
});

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

const calculatorHistoryRecord = {
  id: 'calculator-history-test',
  savedAt: '2026-12-08T09:30:00.000Z',
  inputs: {
    birthDate: '2025-01-01',
    gestationalWeeks: 30,
    gestationalDays: 4,
    asOfDate: '2026-12-08'
  },
  values: {
    dueDate: '2025/03/08',
    correctedAge: '21 個月 0 天',
    correctedDetail: '',
    chronologicalAge: '23 個月 7 天'
  }
};
const localCalculatorHistoryRecord = {
  ...calculatorHistoryRecord,
  id: 'local-calculator-history-test'
};

const openBackupModal = async (page) => {
  await page.goto('/');
  await openHeaderTool(page, '開啟備份與還原');
  await expect(page.getByRole('heading', { name: '備份與還原' })).toBeVisible();
};

const confirmBackupImport = async (page) => {
  const dialog = page.getByRole('alertdialog').filter({
    has: page.getByRole('heading', { name: '備份與還原' })
  });
  await expect(dialog).toBeVisible();
  const confirmationMessage = dialog.locator('#unsaved-change-description');
  await expect(confirmationMessage).toContainText('此動作會覆蓋目前所有資料，請確認是否繼續？');
  expect(await confirmationMessage.textContent()).not.toContain('\n請確認是否繼續？');
  await expect(confirmationMessage).toHaveClass(/whitespace-pre-wrap/);
  await dialog.getByRole('button', { name: '確定' }).click();
};

const confirmBackupExport = async (page) => {
  const dialog = page.getByRole('alertdialog').filter({
    has: page.getByRole('heading', { name: '備份與還原' })
  });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('即將下載備份檔案');
  await expect(dialog).toContainText(/建立時間：\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}/);
  const confirmationMessage = dialog.locator('#unsaved-change-description');
  expect(await confirmationMessage.textContent()).toContain('\n\n請確認是否繼續？');
  await expect(confirmationMessage).toHaveClass(/whitespace-pre-wrap/);
  await dialog.getByRole('button', { name: '確定' }).click();
};

test('exports a downloadable backup containing the app data', async ({ page }) => {
  await page.addInitScript((calculatorHistory) => {
    localStorage.setItem('sun_baby_auto_restore_on_startup_v1', 'false');
    localStorage.setItem('prematureBabyHelperCalculatorHistory', JSON.stringify(calculatorHistory));
    localStorage.setItem('sun_baby_vaccine_name_suggestions_v1', JSON.stringify(['五合一']));
    localStorage.setItem('sun_baby_food_name_suggestions_v1', JSON.stringify(['南瓜泥']));
    localStorage.setItem('sun_baby_care_calendar_name_suggestions_v1', JSON.stringify(['回診追蹤']));
    localStorage.setItem('sun_baby_care_reminder_title_suggestions_v1', JSON.stringify(['餵奶提醒']));
    localStorage.setItem('sun_baby_custom_milk_type_suggestions_v1', JSON.stringify(['特殊奶水']));
    localStorage.setItem('sun_baby_custom_feeding_method_suggestions_v1', JSON.stringify(['特殊餵法']));
    localStorage.setItem('sun_baby_custom_temperature_method_suggestions_v1', JSON.stringify(['特殊測量']));
    localStorage.setItem('sun_baby_vaccination_location_suggestions_v1', JSON.stringify(['兒科診所']));
    localStorage.setItem('sun_baby_custom_dose_unit_suggestions_v1', JSON.stringify(['支']));
    localStorage.setItem('sun_baby_note_title_suggestions_v1', JSON.stringify(['備份筆記標題']));
    localStorage.setItem('sun_baby_note_category_suggestions_v1', JSON.stringify(['備份分類建議']));
    localStorage.setItem('sun_baby_note_categories_v1', JSON.stringify(['回診提問', '成長大事記', '其他備忘']));
    localStorage.setItem('sun_baby_note_category_v1', '成長大事記');
    localStorage.setItem('sun_baby_doctor_note_category_v1', '看診備忘');
    localStorage.setItem('sun_baby_blessing_card_draft_v1', JSON.stringify({
      theme: 'blossom',
      babyName: '備份寶寶',
      message: '願你平安長大'
    }));
    localStorage.setItem('sun_baby_care_calendar_events_v1', JSON.stringify([{
      id: 'calendar-export-test',
      title: '備份行事曆安排',
      date: '2026-12-10',
      time: '09:30',
      category: 'appointment',
      notes: ''
    }]));
    localStorage.setItem('sun_baby_care_reminders_enabled_v1', 'false');
    localStorage.setItem('sun_baby_care_reminder_form_draft_v1', JSON.stringify({
      title: '備份中的提醒草稿',
      dateTime: '2026-12-20T09:30',
      editingReminderId: null,
      repeatReminder: true,
      repeatIntervalValue: '2',
      repeatIntervalUnit: 'hours',
      showReminderForm: true
    }));
    localStorage.setItem('sun_baby_notebook_form_draft_v1', JSON.stringify({
      category: '成長大事記',
      isCustomNoteCategory: false,
      title: '備份中的筆記草稿',
      content: '尚未完成的筆記內容'
    }));
  }, [calculatorHistoryRecord]);
  await openBackupModal(page);

  const exportConfirmation = page.getByRole('alertdialog').filter({
    has: page.getByRole('heading', { name: '備份與還原' })
  });
  await page.getByRole('button', { name: '下載備份檔案' }).click();
  await expect(exportConfirmation).toBeVisible();
  await exportConfirmation.getByRole('button', { name: '取消' }).click();
  await expect(exportConfirmation).not.toBeVisible();

  await page.getByRole('button', { name: '下載備份檔案' }).click();
  await expect(exportConfirmation).toBeVisible();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    confirmBackupExport(page)
  ]);
  const backup = JSON.parse(require('node:fs').readFileSync(await download.path(), 'utf8'));

  expect(backup).toMatchObject({
    appId: 'sun-baby-helper',
    version: '1.3',
    babyInfo: expect.any(Object),
    growthHistory: expect.any(Array),
    logs: expect.any(Array),
    vaccineNameSuggestions: ['五合一'],
    foodNameSuggestions: ['南瓜泥'],
    careCalendarNameSuggestions: ['回診追蹤'],
    careReminderTitleSuggestions: ['餵奶提醒'],
    customMilkTypeSuggestions: ['特殊奶水'],
    customFeedingMethodSuggestions: ['特殊餵法'],
    customTemperatureMethodSuggestions: ['特殊測量'],
    vaccinationLocationSuggestions: ['兒科診所'],
    customDoseUnitSuggestions: ['支'],
    notebookTitleSuggestions: ['備份筆記標題'],
    noteCategorySuggestions: ['備份分類建議'],
    noteCategory: '成長大事記',
    doctorNoteCategory: '看診備忘',
    careCalendarEvents: [expect.objectContaining({
      title: '備份行事曆安排',
      category: 'appointment',
      date: '2026-12-10'
    })],
    careRemindersEnabled: false,
    autoRestoreOnStartup: false,
    careReminderFormDraft: {
      title: '備份中的提醒草稿',
      dateTime: '2026-12-20T09:30',
      editingReminderId: null,
      repeatReminder: true,
      repeatIntervalValue: '2',
      repeatIntervalUnit: 'hours',
      showReminderForm: true
    },
    blessingCardDraft: {
      theme: 'blossom',
      babyName: '備份寶寶',
      message: '願你平安長大'
    },
    notebookFormDraft: {
      category: '成長大事記',
      isCustomNoteCategory: false,
      title: '備份中的筆記草稿',
      content: '尚未完成的筆記內容'
    }
  });
  expect(backup).not.toHaveProperty('headerClockSettings');
  expect(backup).not.toHaveProperty('autoRestorePoints');
  expect(backup).not.toHaveProperty('calculatorHistory');
  expect(Number.isNaN(Date.parse(backup.exportTimestamp))).toBe(false);
});

test('imports a backup, persists its records, and retains them after reload', async ({ page }) => {
  const backup = {
    appId: 'sun-baby-helper',
    version: '1.3',
    exportTimestamp: '2026-11-29T00:00:00.000Z',
    babyInfo: {
      name: '亮愷測試',
      gender: 'boy',
      birthWeight: '1450',
      birthDate: '2026-01-01',
      dueDate: '2026-03-15'
    },
    growthHistory: [{
      id: 'growth-test',
      date: '2026-11-01',
      weight: '5.2'
    }],
    logs: [{
      id: 'feeding-test',
      type: 'feeding',
      date: '2026-11-01',
      amount: '60'
    }],
    calculatorHistory: [calculatorHistoryRecord],
    careReminders: [],
    careRemindersEnabled: false,
    headerClockSettings: { visible: false, timeFormat: '12h', showSeconds: true },
    careCalendarEvents: [{
      id: 'calendar-import-test',
      title: '備份中的回診',
      date: '2026-12-10',
      time: '09:30',
      category: 'appointment',
      notes: '帶上生長紀錄'
    }],
    blessingCardDraft: {
      theme: 'sky',
      babyName: '小星星',
      message: '每天都被愛守護'
    },
    careReminderFormDraft: {
      title: '還原的提醒草稿',
      dateTime: '2026-12-20T09:30',
      editingReminderId: null,
      repeatReminder: true,
      repeatIntervalValue: '30',
      repeatIntervalUnit: 'minutes',
      showReminderForm: true
    },
    vaccinationLogs: [{
      id: 'vaccination-test',
      vaccineName: '測試疫苗',
      date: '2026-11-01'
    }],
    solidFoodLogs: [],
    vaccineNameSuggestions: ['測試疫苗', '五合一'],
    foodNameSuggestions: ['南瓜泥'],
    careCalendarNameSuggestions: ['早療追蹤', '回診追蹤'],
    careReminderTitleSuggestions: ['接種提醒'],
    customMilkTypeSuggestions: ['特殊奶水'],
    customFeedingMethodSuggestions: ['特殊餵法'],
    customTemperatureMethodSuggestions: ['特殊測量'],
    vaccinationLocationSuggestions: ['兒科診所'],
    customDoseUnitSuggestions: ['支'],
    notebookTitleSuggestions: ['還原筆記標題'],
    noteCategorySuggestions: ['還原分類建議'],
    doctorNotes: [],
    doctorVisitSummary: '',
    milestones: [],
    notes: [],
    noteCategories: ['回診提問', '成長大事記'],
    noteCategory: '成長大事記',
    notebookFormDraft: {
      category: '成長大事記',
      isCustomNoteCategory: false,
      title: '跨裝置還原的筆記草稿',
      content: '這段內容還沒有新增成正式筆記'
    },
    doctorNoteCategory: '看診備忘',
    pdfExportOptions: {
      careLogTypes: {
        feeding: false,
        diaper: true,
        solidFood: false,
        vaccination: false,
        temperature: false,
        medication: false,
        nutrition: false,
        other: false
      }
    },
    growthChartOptions: {},
    themeMode: 'light'
  };

  await page.addInitScript((calculatorHistory) => {
    localStorage.setItem('prematureBabyHelperCalculatorHistory', JSON.stringify(calculatorHistory));
    if (!localStorage.getItem('sun_baby_profile_v5')) {
      localStorage.setItem('sun_baby_profile_v5', JSON.stringify({
        name: '匯入前資料',
        gender: 'boy'
      }));
    }
  }, [localCalculatorHistoryRecord]);
  await openBackupModal(page);
  await page.locator('input[type="file"]').setInputFiles(backupFile(backup));
  await confirmBackupImport(page);

  await expect(page.getByText('備份檔案已還原成功！')).toBeVisible();
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_care_reminders_enabled_v1')
  ))).toBe('false');
  await expect.poll(() => page.evaluate(() => JSON.parse(
    localStorage.getItem('sun_baby_blessing_card_draft_v1')
  ))).toEqual(backup.blessingCardDraft);
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_header_clock_settings_v1')
  ))).toBe(null);
  await expect(page.locator('header time[aria-label="本機日期與時間"]')).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => JSON.parse(
    localStorage.getItem('sun_baby_care_reminder_form_draft_v1') || 'null'
  ))).toEqual(backup.careReminderFormDraft);
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem('sun_baby_profile_v5')).name
  ))).toBe('亮愷測試');
  await expect.poll(() => page.evaluate(() => JSON.parse(
    localStorage.getItem('prematureBabyHelperCalculatorHistory') || '[]'
  ))).toEqual([localCalculatorHistoryRecord]);
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem('sun_baby_growth_history_v1'))[0].id
  ))).toBe('growth-test');
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem('sun_baby_vaccination_logs_v1'))[0].id
  ))).toBe('vaccination-test');
  await expect.poll(() => readStoredSuggestions(page, 'sun_baby_vaccine_name_suggestions_v1'))
    .toEqual(['測試疫苗', '五合一']);
  await expect.poll(() => readStoredSuggestions(page, 'sun_baby_food_name_suggestions_v1'))
    .toEqual(['南瓜泥']);
  await expect.poll(() => readStoredSuggestions(page, 'sun_baby_care_calendar_name_suggestions_v1'))
    .toEqual(['早療追蹤', '回診追蹤']);
  await expect.poll(() => readStoredSuggestions(page, 'sun_baby_care_reminder_title_suggestions_v1'))
    .toEqual(['接種提醒']);
  await expect.poll(() => readStoredSuggestions(page, 'sun_baby_custom_milk_type_suggestions_v1'))
    .toEqual(['特殊奶水']);
  await expect.poll(() => readStoredSuggestions(page, 'sun_baby_custom_feeding_method_suggestions_v1'))
    .toEqual(['特殊餵法']);
  await expect.poll(() => readStoredSuggestions(page, 'sun_baby_custom_temperature_method_suggestions_v1'))
    .toEqual(['特殊測量']);
  await expect.poll(() => readStoredSuggestions(page, 'sun_baby_vaccination_location_suggestions_v1'))
    .toEqual(['兒科診所']);
  await expect.poll(() => readStoredSuggestions(page, 'sun_baby_custom_dose_unit_suggestions_v1'))
    .toEqual(['支']);
  await expect.poll(() => readStoredSuggestions(page, 'sun_baby_note_title_suggestions_v1'))
    .toEqual(['還原筆記標題']);
  await expect.poll(() => readStoredSuggestions(page, 'sun_baby_note_category_suggestions_v1'))
    .toEqual(['還原分類建議']);
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem('sun_baby_pdf_export_options_v1')).careLogTypes
  ))).toEqual({
    feeding: false,
    diaper: true,
    bathing: true,
    solidFood: false,
    vaccination: false,
    temperature: false,
    medication: false,
    nutrition: false
  });
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_note_category_v1')
  ))).toBe('成長大事記');
  await expect.poll(() => page.evaluate(() => JSON.parse(
    localStorage.getItem('sun_baby_notebook_form_draft_v1') || 'null'
  ))).toEqual(backup.notebookFormDraft);
  await expect.poll(() => page.evaluate(() => JSON.parse(
    localStorage.getItem('sun_baby_notes_v1') || '[]'
  ))).toEqual([]);
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_doctor_note_category_v1')
  ))).toBe('看診備忘');
  await expect.poll(() => readStoredSuggestions(page, 'sun_baby_care_calendar_events_v1'))
    .toEqual([expect.objectContaining({ title: '備份中的回診', category: 'appointment' })]);

  await page.reload();
  await expect(page.locator('header time[aria-label="本機日期與時間"]')).toHaveCount(0);
  await expect(page.getByRole('button', { name: '開啟照護提醒' })).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByPlaceholder('例如：餵奶、尿布（可留空）')).toHaveValue('還原的提醒草稿');
  await expect(page.getByLabel('提醒日期')).toHaveValue('2026-12-20');
  await expect(page.getByLabel('提醒時間（24 小時制）')).toHaveValue('09:30');
  await expect(page.getByRole('checkbox', { name: '重複提醒' })).toBeChecked();
  await expect(page.getByRole('spinbutton', { name: '重複提醒間隔' })).toHaveValue('30');
  await expect(page.getByLabel('重複提醒間隔單位')).toHaveValue('minutes');
  await page.getByRole('button', { name: /今日快照/ }).click();
  await page.getByRole('button', { name: '開始製作' }).click();
  const blessingCardModal = page.getByRole('dialog', { name: '祝福卡片製作' });
  await expect(blessingCardModal.getByLabel('卡片樣式')).toHaveValue('sky');
  await expect(blessingCardModal.getByLabel('寶寶暱稱（選填）')).toHaveValue('小星星');
  await expect(blessingCardModal.getByLabel('想對寶寶說的話')).toHaveValue('每天都被愛守護');
  await blessingCardModal.getByRole('button', { name: '關閉祝福卡片製作' }).click();
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem('sun_baby_profile_v5')).name
  ))).toBe('亮愷測試');
  await expect.poll(() => page.evaluate(() => JSON.parse(
    localStorage.getItem('prematureBabyHelperCalculatorHistory') || '[]'
  ))).toEqual([localCalculatorHistoryRecord]);
  await openHeaderTool(page, '開啟筆記本');
  const notebookModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '筆記本' })
  });
  await expect(notebookModal.locator('form select').first()).toHaveValue('成長大事記');
  await expect(notebookModal.getByPlaceholder('留白時會使用筆記內容第一行'))
    .toHaveValue('跨裝置還原的筆記草稿');
  await expect(notebookModal.getByPlaceholder('在此輸入筆記細節...'))
    .toHaveValue('這段內容還沒有新增成正式筆記');
  await notebookModal.locator('#notebook-category-select').selectOption('');
  await expect(notebookModal.locator('#notebook-note-category-suggestions option'))
    .toHaveAttribute('value', '還原分類建議');
  await expect(notebookModal.locator('#notebook-note-title-suggestions option'))
    .toHaveAttribute('value', '還原筆記標題');
  await page.goto('/age-calculator.html');
  await expect(page.getByRole('heading', { name: '計算紀錄' })).toHaveCount(0);
  await expect(page.getByText(/^算法說明：/)).toBeVisible();
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('prematureBabyHelperCalculatorHistory')
  ))).toBe(null);
});

test('removes legacy calculator history and still calculates without saving it', async ({ page }) => {
  await page.addInitScript((calculatorHistory) => {
    localStorage.setItem('prematureBabyHelperCalculatorHistory', JSON.stringify(calculatorHistory));
  }, [calculatorHistoryRecord]);
  await page.goto('/age-calculator.html');
  await expect(page.getByRole('heading', { name: '計算紀錄' })).toHaveCount(0);
  await expect(page.getByText(/^算法說明：/)).toBeVisible();
  await expect.poll(() => page.evaluate(() => JSON.parse(
    localStorage.getItem('prematureBabyHelperCalculatorHistory') || 'null'
  ))).toBe(null);
  await page.getByLabel('寶寶出生日期').fill('2025-01-01');
  await page.getByLabel('出生孕週').fill('30');
  await page.getByLabel('額外天數').fill('4');
  await page.getByLabel('矯正月齡計算日期').fill('2026-12-08');
  await page.getByRole('button', { name: '計算' }).click();
  await expect(page.locator('#due-date-result')).toHaveText('2025/03/08');
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('prematureBabyHelperCalculatorHistory')
  ))).toBe(null);
});

test('preserves current data when importing a legacy backup without calculator history', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('sun_baby_profile_v5', JSON.stringify({
      name: '保留的資料',
      gender: 'boy'
    }));
  });
  await openBackupModal(page);
  await page.locator('input[type="file"]').setInputFiles(backupFile({
    appId: 'sun-baby-helper',
    version: '1.3',
    exportTimestamp: '2026-11-29T00:00:00.000Z',
    babyInfo: { name: '還原的資料', gender: 'girl' },
    growthHistory: [],
    logs: []
  }));
  await confirmBackupImport(page);

  await expect(page.getByText('備份檔案已還原成功！')).toBeVisible();
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem('sun_baby_profile_v5')).name
  ))).toBe('還原的資料');
});

test('clears records omitted from a legacy backup', async ({ page }) => {
  const legacyBackup = {
    version: '1.2',
    exportTimestamp: '2025-11-29T00:00:00.000Z',
    babyInfo: {
      name: '舊版備份',
      gender: 'girl'
    },
    growthHistory: [],
    logs: [],
    careReminders: []
  };

  await page.addInitScript(() => {
    localStorage.setItem('sun_baby_vaccination_logs_v1', JSON.stringify([{
      id: 'existing-vaccination',
      vaccineName: '目前裝置的疫苗紀錄',
      date: '2026-11-01'
    }]));
    localStorage.setItem('sun_baby_solid_food_logs_v1', JSON.stringify([{
      id: 'existing-solid-food',
      foodName: '目前裝置的副食品紀錄',
      date: '2026-11-01'
    }]));
    localStorage.setItem('sun_baby_care_reminder_form_draft_v1', JSON.stringify({
      title: '應由舊備份移除的提醒草稿',
      dateTime: '2026-12-20T09:30',
      editingReminderId: null,
      repeatReminder: true,
      repeatIntervalValue: '2',
      repeatIntervalUnit: 'hours',
      showReminderForm: true
    }));
    localStorage.setItem('sun_baby_notebook_form_draft_v1', JSON.stringify({
      category: '回診提問',
      isCustomNoteCategory: false,
      title: '應由舊備份移除的筆記草稿',
      content: '還原未附草稿的舊備份後應清除'
    }));
  });
  await openBackupModal(page);
  await page.locator('input[type="file"]').setInputFiles(backupFile(legacyBackup));
  await confirmBackupImport(page);
  await expect(page.getByText('備份檔案已還原成功！')).toBeVisible();
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_header_clock_settings_v1')
  ))).toBe(null);

  await expect.poll(() => page.evaluate(() => ({
    vaccinationLogs: JSON.parse(localStorage.getItem('sun_baby_vaccination_logs_v1') || '[]'),
    solidFoodLogs: JSON.parse(localStorage.getItem('sun_baby_solid_food_logs_v1') || '[]'),
    vaccineSuggestions: JSON.parse(localStorage.getItem('sun_baby_vaccine_name_suggestions_v1') || '[]'),
    foodSuggestions: JSON.parse(localStorage.getItem('sun_baby_food_name_suggestions_v1') || '[]')
  }))).toEqual({
    vaccinationLogs: [],
    solidFoodLogs: [],
    vaccineSuggestions: [],
    foodSuggestions: []
  });
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_note_category_v1')
  ))).toBe('回診提問');
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_doctor_note_category_v1')
  ))).toBe('門診提問');
  await expect.poll(() => readStoredSuggestions(page, 'sun_baby_care_calendar_events_v1')).toEqual([]);
  await expect.poll(() => page.evaluate(() => JSON.parse(
    localStorage.getItem('sun_baby_care_reminder_form_draft_v1') || 'null'
  ))).toBe(null);
  await expect.poll(() => page.evaluate(() => JSON.parse(
    localStorage.getItem('sun_baby_notebook_form_draft_v1') || 'null'
  ))).toBe(null);
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_care_reminders_enabled_v1')
  ))).toBe('true');
});

test('rejects an invalid backup without replacing the saved profile', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('sun_baby_profile_v5', JSON.stringify({
      name: '保留的資料',
      gender: 'boy'
    }));
  });
  await openBackupModal(page);
  await page.locator('input[type="file"]').setInputFiles(backupFile({
    appId: 'sun-baby-helper',
    version: '1.3',
    exportTimestamp: '2026-11-29T00:00:00.000Z',
    babyInfo: {},
    growthHistory: [],
    logs: [],
    careCalendarEvents: [{
      id: 'invalid-calendar-event',
      title: '不合法的安排',
      date: '2026-02-31',
      time: '',
      category: 'appointment',
      notes: ''
    }]
  }));

  await expect(page.getByText('這不是巴掌小太陽的有效備份，或備份內容不完整。')).toBeVisible();
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem('sun_baby_profile_v5')).name
  ))).toBe('保留的資料');
});

test('checks backup import storage capacity before replacing current data', async ({ page }) => {
  await page.addInitScript(() => {
    const originalSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (this === window.localStorage && key.startsWith('\u0000')) {
        throw new DOMException('Storage quota exceeded', 'QuotaExceededError');
      }
      return originalSetItem.call(this, key, value);
    };
    localStorage.setItem('sun_baby_profile_v5', JSON.stringify({
      name: 'current profile',
      gender: 'boy'
    }));
  });
  await openBackupModal(page);
  await page.locator('input[type="file"]').setInputFiles(backupFile({
    appId: 'sun-baby-helper',
    version: '1.3',
    exportTimestamp: '2026-12-10T00:00:00.000Z',
    babyInfo: { name: 'imported profile', gender: 'girl' },
    growthHistory: [],
    logs: []
  }));
  await page.evaluate(() => {
    window.__backupStorageCheckStartedAt = null;
    window.__backupStorageCheckDuration = null;
    const observer = new MutationObserver(() => {
      const bodyText = document.body.innerText;
      if (window.__backupStorageCheckStartedAt === null
        && bodyText.includes('正在自動檢查本機儲存空間…')) {
        window.__backupStorageCheckStartedAt = performance.now();
      }
      if (window.__backupStorageCheckStartedAt !== null
        && bodyText.includes('⚠️ 本機儲存空間不足或寫入失敗，還原已暫停。')) {
        window.__backupStorageCheckDuration = performance.now() - window.__backupStorageCheckStartedAt;
        observer.disconnect();
      }
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  });
  await confirmBackupImport(page);

  await expect.poll(() => page.evaluate(() => window.__backupStorageCheckDuration))
    .toBeGreaterThanOrEqual(550);
  await expect(page.getByRole('heading', { name: '儲存空間管理' })).toBeVisible();
  await expect(page.getByText('⚠️ 本機儲存空間不足或寫入失敗，還原已暫停。')).toBeVisible();
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem('sun_baby_profile_v5')).name
  ))).toBe('current profile');
});

test('removes legacy automatic restore point data on startup', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('sun_baby_auto_restore_on_startup_v1', 'true');
    localStorage.setItem('sun_baby_auto_restore_points_v1', JSON.stringify([{
      id: 'legacy-restore-point',
      createdAt: '2026-12-10T00:00:00.000Z',
      data: { babyInfo: { name: 'old restore data' } }
    }]));
    localStorage.setItem('sun_baby_profile_v5', JSON.stringify({
      name: 'preserved profile',
      gender: 'boy'
    }));
  });
  await page.goto('/');

  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_auto_restore_on_startup_v1')
  ))).toBe(null);
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_auto_restore_points_v1')
  ))).toBe(null);
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem('sun_baby_profile_v5')).name
  ))).toBe('preserved profile');

  await openHeaderTool(page, '開啟備份與還原');
  await expect(page.getByText('\u81ea\u52d5\u9084\u539f\u9ede', { exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: '\u81ea\u52d5\u9084\u539f\u9ede\u8a2d\u5b9a' })).toHaveCount(0);
});

test('keeps legacy backup compatibility while ignoring automatic restore settings', async ({ page }) => {
  await openBackupModal(page);
  await page.getByRole('button', { name: '\u4e0b\u8f09\u5099\u4efd\u6a94\u6848' }).click();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    confirmBackupExport(page)
  ]);
  const exportedBackup = JSON.parse(require('node:fs').readFileSync(await download.path(), 'utf8'));
  expect(exportedBackup.autoRestoreOnStartup).toBe(false);
  expect(exportedBackup).not.toHaveProperty('autoRestorePoints');

  await page.locator('input[type="file"]').setInputFiles(backupFile({
    appId: 'sun-baby-helper',
    version: '1.3',
    exportTimestamp: '2026-12-10T00:00:00.000Z',
    autoRestoreOnStartup: true,
    babyInfo: { name: 'legacy backup import', gender: 'girl' },
    growthHistory: [],
    logs: []
  }));
  await confirmBackupImport(page);
  await expect(page.getByText('\u5099\u4efd\u6a94\u6848\u5df2\u9084\u539f\u6210\u529f\uff01')).toBeVisible();
  await expect.poll(() => page.evaluate(() => JSON.parse(
    localStorage.getItem('sun_baby_blessing_card_draft_v1')
  ))).toEqual({
    theme: 'sunshine',
    babyName: '',
    message: '願你在自己的步調中安心長大，\n每一天都被愛與溫柔守護。'
  });
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem('sun_baby_profile_v5')).name
  ))).toBe('legacy backup import');
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_auto_restore_on_startup_v1')
  ))).toBe(null);
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_auto_restore_points_v1')
  ))).toBe(null);
});
