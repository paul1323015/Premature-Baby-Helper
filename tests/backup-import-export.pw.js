const { test, expect } = require('@playwright/test');

const readStoredSuggestions = (page, key) => page.evaluate((storageKey) => (
  JSON.parse(localStorage.getItem(storageKey) || '[]')
), key);

const backupFile = (data) => ({
  name: 'baby-backup.json',
  mimeType: 'application/json',
  buffer: Buffer.from(JSON.stringify(data))
});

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
  await page.getByTitle('開啟備份與還原').click();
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
    localStorage.setItem('sun_baby_note_categories_v1', JSON.stringify(['回診提問', '成長大事記', '其他備忘']));
    localStorage.setItem('sun_baby_note_category_v1', '成長大事記');
    localStorage.setItem('sun_baby_doctor_note_category_v1', '看診備忘');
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
    headerClockSettings: { visible: false, timeFormat: '24h', showSeconds: false },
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
    notebookFormDraft: {
      category: '成長大事記',
      isCustomNoteCategory: false,
      title: '備份中的筆記草稿',
      content: '尚未完成的筆記內容'
    }
  });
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
    localStorage.getItem('sun_baby_header_clock_settings_v1')
  ))).toEqual(backup.headerClockSettings);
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
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem('sun_baby_pdf_export_options_v1')).careLogTypes
  ))).toEqual({
    feeding: false,
    diaper: true,
    solidFood: false,
    vaccination: false,
    temperature: false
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
  await expect(page.getByTitle('開啟備份與還原')).toBeVisible();
  await expect(page.locator('header time[aria-label="本機日期與時間"]')).toHaveCount(0);
  await expect(page.getByRole('button', { name: '開啟照護提醒' })).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByPlaceholder('例如：餵奶、尿布（可留空）')).toHaveValue('還原的提醒草稿');
  await expect(page.getByLabel('提醒日期')).toHaveValue('2026-12-20');
  await expect(page.getByLabel('提醒時間（24 小時制）')).toHaveValue('09:30');
  await expect(page.getByRole('checkbox', { name: '重複提醒' })).toBeChecked();
  await expect(page.getByRole('spinbutton', { name: '重複提醒間隔' })).toHaveValue('30');
  await expect(page.getByLabel('重複提醒間隔單位')).toHaveValue('minutes');
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem('sun_baby_profile_v5')).name
  ))).toBe('亮愷測試');
  await expect.poll(() => page.evaluate(() => JSON.parse(
    localStorage.getItem('prematureBabyHelperCalculatorHistory') || '[]'
  ))).toEqual([localCalculatorHistoryRecord]);
  await page.getByTitle('開啟筆記本').click();
  const notebookModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '筆記本' })
  });
  await expect(notebookModal.locator('form select').first()).toHaveValue('成長大事記');
  await expect(notebookModal.getByPlaceholder('留白時會使用筆記內容第一行'))
    .toHaveValue('跨裝置還原的筆記草稿');
  await expect(notebookModal.getByPlaceholder('在此輸入筆記細節...'))
    .toHaveValue('這段內容還沒有新增成正式筆記');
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
  await expect.poll(() => page.evaluate(() => JSON.parse(
    localStorage.getItem('sun_baby_header_clock_settings_v1')
  ))).toEqual({ visible: false, timeFormat: '24h', showSeconds: false });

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

test('keeps automatic restore points disabled by default for new installs', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('sun_baby_profile_v5', JSON.stringify({
      name: '預設關閉測試',
      gender: 'boy'
    }));
  });
  await page.goto('/');

  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_auto_restore_on_startup_v1')
  ))).toBe(null);
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem('sun_baby_auto_restore_points_v1') || '[]')
  ))).toEqual([]);

  await page.getByTitle('開啟備份與還原').click();
  await page.getByRole('button', { name: '自動還原點設定' }).click();
  await expect(page.getByRole('checkbox', { name: '關閉' })).toBeVisible();
});

test('creates up to three startup restore points when explicitly enabled', async ({ page }) => {
  await page.addInitScript(() => {
    if (localStorage.getItem('sun_baby_auto_restore_on_startup_v1') === null) {
      localStorage.setItem('sun_baby_auto_restore_on_startup_v1', 'true');
    }
    localStorage.setItem('sun_baby_profile_v5', JSON.stringify({
      name: '時間點測試',
      gender: 'boy'
    }));
  });
  await page.goto('/');

  for (let count = 1; count <= 4; count += 1) {
    await expect.poll(() => page.evaluate(() => (
      JSON.parse(localStorage.getItem('sun_baby_auto_restore_points_v1') || '[]').length
    ))).toBe(Math.min(count, 3));
    if (count < 4) await page.reload();
  }

  await page.getByTitle('開啟備份與還原').click();
  await expect(page.getByRole('heading', { name: '自動還原點' })).toBeVisible();
  await page.getByRole('button', { name: '自動還原點設定' }).click();
  const startupSetting = page.getByRole('checkbox', { name: '開啟' });
  await expect(startupSetting).toBeChecked();
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem('sun_baby_auto_restore_points_v1') || '[]').length
  ))).toBe(3);
  await expect(page.getByText(/自動還原點約佔用/)).toHaveCount(0);
  const backupModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '備份與還原' })
  });
  await backupModal.getByRole('button').first().click();
  await page.getByTitle('儲存空間管理').click();
  const storageModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '儲存空間管理' })
  });
  const storageUsageText = storageModal.getByText(/\d+\.\d+ KB \/ 5 MB/);
  const usageBeforeDelete = Number((await storageUsageText.textContent()).match(/([\d.]+) KB/)[1]);
  await storageModal.getByRole('button').first().click();

  await page.getByTitle('開啟備份與還原').click();
  const updatedStartupSetting = page.getByRole('checkbox', { name: '開啟' });
  await updatedStartupSetting.click();
  const settingConfirmation = page.getByRole('alertdialog').filter({
    has: page.getByRole('heading', { name: '自動還原點' })
  });
  await settingConfirmation.getByRole('button', { name: '確定' }).click();
  await expect(page.getByRole('checkbox', { name: '關閉' })).toBeVisible();
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_auto_restore_on_startup_v1')
  ))).toBe('false');
  await expect(page.getByText(/自動還原點約佔用/)).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_auto_restore_points_v1')
  ))).toBe(null);
  await backupModal.getByRole('button').first().click();
  await page.getByTitle('儲存空間管理').click();
  const updatedStorageModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '儲存空間管理' })
  });
  const usageAfterDelete = Number((await updatedStorageModal.getByText(/\d+\.\d+ KB \/ 5 MB/).textContent()).match(/([\d.]+) KB/)[1]);
  expect(usageAfterDelete).toBeLessThan(usageBeforeDelete);
  await updatedStorageModal.getByRole('button').first().click();

  await page.reload();
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_auto_restore_on_startup_v1')
  ))).toBe('false');
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_auto_restore_points_v1')
  ))).toBe(null);

  await page.getByTitle('開啟備份與還原').click();
  await page.locator('input[type="file"]').setInputFiles(backupFile({
    appId: 'sun-baby-helper',
    version: '1.3',
    exportTimestamp: '2026-12-10T00:00:00.000Z',
    autoRestoreOnStartup: false,
    babyInfo: { name: '關閉時匯入', gender: 'girl' },
    growthHistory: [],
    logs: []
  }));
  await confirmBackupImport(page);
  await expect(page.getByText('備份檔案已還原成功！')).toBeVisible();
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem('sun_baby_profile_v5')).name
  ))).toBe('關閉時匯入');
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem('sun_baby_auto_restore_points_v1') || '[]')
  ))).toEqual([]);
});

test('requires confirmation before changing the automatic restore point setting', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('sun_baby_profile_v5', JSON.stringify({
      name: '設定確認測試',
      gender: 'boy'
    }));
    if (localStorage.getItem('sun_baby_auto_restore_on_startup_v1') === null) {
      localStorage.setItem('sun_baby_auto_restore_on_startup_v1', 'false');
    }
  });
  await openBackupModal(page);
  await page.getByRole('button', { name: '自動還原點設定' }).click();

  const disabledSetting = page.getByRole('checkbox', { name: '關閉' });
  await disabledSetting.click();
  const settingConfirmation = page.getByRole('alertdialog').filter({
    has: page.getByRole('heading', { name: '自動還原點' })
  });
  await expect(settingConfirmation).toContainText('確定要開啟自動還原點功能嗎？');
  await settingConfirmation.getByRole('button', { name: '取消' }).click();
  await expect(disabledSetting).not.toBeChecked();
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_auto_restore_on_startup_v1')
  ))).toBe('false');

  await disabledSetting.click();
  await expect(settingConfirmation).toBeVisible();
  await settingConfirmation.getByRole('button', { name: '確定' }).click();
  await expect(page.getByRole('checkbox', { name: '開啟' })).toBeChecked();
  await page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '備份與還原' })
  }).getByRole('button').first().click();

  await page.reload();
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem('sun_baby_auto_restore_points_v1') || '[]').length
  ))).toBeGreaterThan(0);
  await page.getByTitle('開啟備份與還原').click();
  await page.getByRole('button', { name: '自動還原點設定' }).click();

  const enabledSetting = page.getByRole('checkbox', { name: '開啟' });
  await enabledSetting.click();
  await expect(settingConfirmation).toContainText('關閉自動還原點功能將清除所有自動還原點。確定要繼續嗎？');
  await settingConfirmation.getByRole('button', { name: '取消' }).click();
  await expect(enabledSetting).toBeChecked();
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_auto_restore_on_startup_v1')
  ))).toBe('true');
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem('sun_baby_auto_restore_points_v1') || '[]').length
  ))).toBeGreaterThan(0);

  await enabledSetting.click();
  await expect(settingConfirmation).toBeVisible();
  await settingConfirmation.getByRole('button', { name: '確定' }).click();
  await expect(page.getByRole('checkbox', { name: '關閉' })).toBeVisible();
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_auto_restore_on_startup_v1')
  ))).toBe('false');
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_auto_restore_points_v1')
  ))).toBe(null);
});

test('exports and restores the automatic restore point setting without transferring points', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('sun_baby_auto_restore_on_startup_v1', 'true');
    localStorage.setItem('sun_baby_profile_v5', JSON.stringify({
      name: '還原點設定備份',
      gender: 'boy'
    }));
  });
  await openBackupModal(page);
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem('sun_baby_auto_restore_points_v1') || '[]').length
  ))).toBe(1);

  await page.getByRole('button', { name: '下載備份檔案' }).click();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    confirmBackupExport(page)
  ]);
  const backup = JSON.parse(require('node:fs').readFileSync(await download.path(), 'utf8'));
  expect(backup.autoRestoreOnStartup).toBe(true);
  expect(backup).not.toHaveProperty('autoRestorePoints');

  await page.locator('input[type="file"]').setInputFiles(backupFile({
    appId: 'sun-baby-helper',
    version: '1.3',
    exportTimestamp: '2026-12-10T00:00:00.000Z',
    autoRestoreOnStartup: false,
    babyInfo: { name: '關閉設定已還原', gender: 'girl' },
    growthHistory: [],
    logs: []
  }));
  await confirmBackupImport(page);
  await expect(page.getByText('備份檔案已還原成功！')).toBeVisible();
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_auto_restore_on_startup_v1')
  ))).toBe('false');
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem('sun_baby_auto_restore_points_v1') || '[]')
  ))).toEqual([]);

  await page.getByTitle('開啟備份與還原').click();
  await page.locator('input[type="file"]').setInputFiles(backupFile({
    appId: 'sun-baby-helper',
    version: '1.3',
    exportTimestamp: '2026-12-10T00:00:00.000Z',
    autoRestoreOnStartup: true,
    babyInfo: { name: '開啟設定已還原', gender: 'boy' },
    growthHistory: [],
    logs: []
  }));
  await confirmBackupImport(page);
  await expect(page.getByText('備份檔案已還原成功！')).toBeVisible();
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_auto_restore_on_startup_v1')
  ))).toBe('true');
});

test('defaults automatic restore points off when importing a backup without the setting', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('sun_baby_auto_restore_on_startup_v1', 'true');
    localStorage.setItem('sun_baby_profile_v5', JSON.stringify({
      name: '舊備份設定測試',
      gender: 'boy'
    }));
  });
  await openBackupModal(page);
  await page.locator('input[type="file"]').setInputFiles(backupFile({
    appId: 'sun-baby-helper',
    version: '1.3',
    exportTimestamp: '2026-12-10T00:00:00.000Z',
    babyInfo: { name: '匯入舊版備份', gender: 'girl' },
    growthHistory: [],
    logs: []
  }));
  await confirmBackupImport(page);

  await expect(page.getByText('備份檔案已還原成功！')).toBeVisible();
  await expect.poll(() => page.evaluate(() => (
    localStorage.getItem('sun_baby_auto_restore_on_startup_v1')
  ))).toBe('false');
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem('sun_baby_auto_restore_points_v1') || '[]')
  ))).toEqual([]);
});

test('saves before importing and restores a selected automatic restore point', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('sun_baby_auto_restore_on_startup_v1', 'true');
    localStorage.setItem('sun_baby_profile_v5', JSON.stringify({
      name: '匯入前資料',
      gender: 'boy'
    }));
  });
  await openBackupModal(page);
  const originalPointCount = await page.evaluate(() => (
    JSON.parse(localStorage.getItem('sun_baby_auto_restore_points_v1') || '[]').length
  ));
  expect(originalPointCount).toBeGreaterThan(0);

  await page.locator('input[type="file"]').setInputFiles(backupFile({
    appId: 'sun-baby-helper',
    version: '1.3',
    exportTimestamp: '2026-12-10T00:00:00.000Z',
    autoRestoreOnStartup: true,
    babyInfo: { name: '匯入後資料', gender: 'girl' },
    growthHistory: [],
    logs: []
  }));
  await expect(page.getByRole('alertdialog')).toBeVisible();
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem('sun_baby_auto_restore_points_v1') || '[]').length
  ))).toBe(originalPointCount);
  await confirmBackupImport(page);
  await expect(page.getByText('備份檔案已還原成功！')).toBeVisible();
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem('sun_baby_profile_v5')).name
  ))).toBe('匯入後資料');

  await page.getByTitle('開啟備份與還原').click();
  const restorePointButton = page.getByRole('button', { name: /還原至時間點/ }).first();
  await expect(restorePointButton).toHaveAttribute(
    'aria-label',
    /還原至時間點 \d{4}\/\d{2}\/\d{2} \d{2}:\d{2}:\d{2}/
  );
  await restorePointButton.click();
  await confirmBackupImport(page);
  await expect(page.getByText('備份檔案已還原成功！')).toBeVisible();
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem('sun_baby_profile_v5')).name
  ))).toBe('匯入前資料');
});
