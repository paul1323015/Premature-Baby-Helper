const { test, expect } = require('@playwright/test');

const loadPdfMake = page => page.evaluate(async () => {
  await window.__sunLoadLocalScript('./js/pdfmake.min.js', () => window.pdfMake);
  await window.__sunLoadLocalScript(
    './js/pdfmake-vfs.js',
    () => window.pdfMake && window.pdfMake.vfs && window.pdfMake.vfs['NotoSansTC-Variable.ttf']
  );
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
    '匯出 PDF 設定': '匯出 PDF 設定',
    '依目前設定下載完整記錄 PDF': '下載 PDF'
  };
  await page.getByRole('menuitem', { name: labels[title] || title, exact: true }).click();
};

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
      careCalendar: false,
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
  await openHeaderTool(page, '匯出 PDF 設定');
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

test('confirms discarding unsaved PDF export settings when closing', async ({ page }) => {
  await page.goto('/');
  await openHeaderTool(page, '匯出 PDF 設定');
  let modal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '匯出 PDF 設定' })
  });
  const pageNumbersOption = modal.getByRole('checkbox', { name: '顯示頁碼' });
  await pageNumbersOption.check();
  await modal.getByTitle('關閉').click();

  let discardDialog = page.getByRole('alertdialog').filter({
    hasText: '放棄後會清除這次尚未儲存的 PDF 設定，已儲存的設定不受影響。'
  });
  await expect(discardDialog).toBeVisible();
  await expect(discardDialog).toContainText('放棄後會清除這次尚未儲存的 PDF 設定，已儲存的設定不受影響。');
  await discardDialog.getByRole('button', { name: '繼續編輯' }).click();
  await expect(pageNumbersOption).toBeChecked();
  await modal.getByRole('button', { name: '取消' }).click();
  discardDialog = page.getByRole('alertdialog').filter({
    hasText: '放棄後會清除這次尚未儲存的 PDF 設定，已儲存的設定不受影響。'
  });
  await discardDialog.getByRole('button', { name: '放棄並清除' }).click();
  await expect(page.getByRole('heading', { name: '匯出 PDF 設定' })).toHaveCount(0);

  await openHeaderTool(page, '匯出 PDF 設定');
  modal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '匯出 PDF 設定' })
  });
  await expect(modal.getByRole('checkbox', { name: '顯示頁碼' })).not.toBeChecked();
  await modal.getByTitle('關閉').click();
  await expect(page.getByRole('alertdialog').filter({
    hasText: '放棄後會清除這次尚未儲存的 PDF 設定，已儲存的設定不受影響。'
  })).toHaveCount(0);
});

test('filters care log types in the estimate and exported PDF', async ({ page }) => {
  const logs = [
    ...Array.from({ length: 30 }, (_, index) => ({
      id: `feeding-${index}`,
      date: '2026-11-10',
      time: '12:00',
      type: 'feeding',
      detail: '配方奶',
      amount: '46ml',
      notes: ''
    })),
    ...Array.from({ length: 30 }, (_, index) => ({
      id: `diaper-${index}`,
      date: '2026-11-10',
      time: '12:00',
      type: 'diaper',
      detail: '濕尿布',
      amount: '',
      notes: ''
    })),
    ...Array.from({ length: 30 }, (_, index) => ({
      id: `temperature-${index}`,
      date: '2026-11-10',
      time: '12:00',
      type: 'temperature',
      temperatureC: '36.8',
      temperatureMethod: 'axillary',
      notes: '體溫測試備註'
    })),
    {
      id: 'medication-test',
      date: '2026-11-10',
      time: '12:00',
      type: 'medication',
      detail: '維他命 D',
      amount: '0.5 mg',
      medicineName: '維他命 D',
      medicationDose: '0.5',
      medicationUnit: 'mg',
      medicationRoute: '口服',
      notes: '飯後使用'
    },
    {
      id: 'nutrition-test',
      date: '2026-11-10',
      time: '12:00',
      type: 'nutrition',
      detail: '魚油',
      amount: '1 粒',
      nutritionName: '魚油',
      nutritionDose: '1',
      nutritionUnit: '粒',
      nutritionRoute: '餐後吞服',
      notes: '配合早餐'
    }
  ];
  await page.addInitScript((initialLogs) => {
    localStorage.setItem('sun_baby_logs_v1', JSON.stringify(initialLogs));
    localStorage.setItem('sun_baby_pdf_export_options_v1', JSON.stringify({
      profile: false,
      growthRecords: false,
      growthChart: false,
      milestones: false,
      todayMilkProgress: false,
      careReminders: false,
      careCalendar: false,
      careLogs: true,
      doctor: false,
      notes: false,
      encryptPdf: false,
      showExportTime: false,
      showEstimatedPageCount: true,
      range: 'all',
      startDate: '',
      endDate: ''
    }));
  }, logs);

  await page.goto('/');
  await openHeaderTool(page, '匯出 PDF 設定');
  const modal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '匯出 PDF 設定' })
  });
  const pageEstimate = modal.getByRole('status');
  const careLogsOption = modal.getByRole('checkbox', { name: '照護日誌' });
  const typeSelector = modal.getByRole('button', { name: /選擇類型（8\/8）/ });
  await expect(careLogsOption).toBeChecked();
  await expect(typeSelector).toBeVisible();
  await typeSelector.click();
  const typeDialog = page.getByRole('dialog', { name: '選擇照護日誌類型' });
  const diaperOption = typeDialog.getByRole('checkbox', { name: '尿布' });
  const feedingOption = typeDialog.getByRole('checkbox', { name: '餵奶' });
  const temperatureOption = typeDialog.getByRole('checkbox', { name: '體溫' });
  const medicationOption = typeDialog.getByRole('checkbox', { name: '用藥' });
  const nutritionOption = typeDialog.getByRole('checkbox', { name: '營養品' });
  const bathingOption = typeDialog.getByRole('checkbox', { name: '洗澡' });
  await expect(typeDialog.getByRole('checkbox', { name: '其他' })).toHaveCount(0);
  await expect(feedingOption).toBeChecked();
  await expect(diaperOption).toBeChecked();
  await expect(bathingOption).toBeChecked();
  await expect(temperatureOption).toBeChecked();
  await expect(medicationOption).toBeChecked();
  await expect(nutritionOption).toBeChecked();
  const estimateBeforeFilter = Number((await pageEstimate.textContent()).match(/約 (\d+) 頁/)[1]);

  await diaperOption.uncheck();
  await temperatureOption.uncheck();
  const estimateAfterFilter = Number((await pageEstimate.textContent()).match(/約 (\d+) 頁/)[1]);
  expect(estimateAfterFilter).toBeLessThan(estimateBeforeFilter);
  await typeDialog.getByRole('button', { name: '完成' }).click();
  await expect(modal.getByRole('button', { name: /選擇類型（6\/8）/ })).toBeVisible();
  await expect(careLogsOption).toBeChecked();
  await modal.getByRole('button', { name: '儲存設定' }).click();
  await expect.poll(() => page.evaluate(() => (
    JSON.parse(localStorage.getItem('sun_baby_pdf_export_options_v1')).careLogTypes
  ))).toMatchObject({ feeding: true, diaper: false, temperature: false, medication: true });

  await loadPdfMake(page);
  await page.evaluate(() => {
    window.__exportedCareLogTypes = [];
    window.__exportedCareLogAmounts = [];
    window.__exportedCareLogDetails = [];
    window.__originalPdfCreate = window.pdfMake.createPdf;
    window.pdfMake.createPdf = (definition) => {
      const section = definition.content.find(item => (
        Array.isArray(item.stack) && item.stack[0]?.text === '照護日誌'
      ));
      const table = section.stack.find(item => item.table);
      window.__exportedCareLogTypes = table.table.body.slice(1).map(row => row[2].text);
      window.__exportedCareLogDetails = table.table.body.slice(1).map(row => row[3].text);
      window.__exportedCareLogAmounts = table.table.body.slice(1).map(row => row[4].text);
      return { download: (_filename, callback) => callback() };
    };
  });
  await openHeaderTool(page, '依目前設定下載完整記錄 PDF');
  await expect.poll(() => page.evaluate(() => window.__exportedCareLogTypes.length)).toBe(32);
  await expect.poll(() => page.evaluate(() => [...new Set(window.__exportedCareLogTypes)]))
    .toEqual(['餵奶', '用藥', '營養品']);
  await expect.poll(() => page.evaluate(() => window.__exportedCareLogDetails))
    .toContain('維他命 D\n用藥方式：口服\n備註：飯後使用');
  await expect.poll(() => page.evaluate(() => window.__exportedCareLogAmounts))
    .toContain('0.5 mg');
  await expect.poll(() => page.evaluate(() => window.__exportedCareLogDetails))
    .toContain('魚油\n使用方式：餐後吞服\n備註：配合早餐');
  await expect.poll(() => page.evaluate(() => window.__exportedCareLogAmounts))
    .toContain('1 粒');

  await openHeaderTool(page, '匯出 PDF 設定');
  const updatedModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '匯出 PDF 設定' })
  });
  await updatedModal.getByRole('button', { name: /選擇類型/ }).click();
  const updatedTypeDialog = page.getByRole('dialog', { name: '選擇照護日誌類型' });
  await updatedTypeDialog.getByRole('checkbox', { name: '餵奶' }).uncheck();
  await updatedTypeDialog.getByRole('checkbox', { name: '體溫' }).check();
  await updatedTypeDialog.getByRole('checkbox', { name: '用藥' }).uncheck();
  await updatedTypeDialog.getByRole('checkbox', { name: '營養品' }).uncheck();
  await updatedTypeDialog.getByRole('button', { name: '完成' }).click();
  await updatedModal.getByRole('button', { name: '儲存設定' }).click();
  await openHeaderTool(page, '依目前設定下載完整記錄 PDF');
  await expect.poll(() => page.evaluate(() => [...new Set(window.__exportedCareLogTypes)]))
    .toEqual(['體溫']);
  await expect.poll(() => page.evaluate(() => [...new Set(window.__exportedCareLogAmounts)]))
    .toEqual(['36.8°C']);
  await expect.poll(() => page.evaluate(() => [...new Set(window.__exportedCareLogDetails)]))
    .toEqual(['測量方式：腋溫\n備註：體溫測試備註']);
});

test('adds PDF page numbers only when the option is enabled', async ({ page }) => {
  await page.goto('/');
  await openHeaderTool(page, '匯出 PDF 設定');
  const modal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '匯出 PDF 設定' })
  });
  const pageNumbersOption = modal.getByRole('checkbox', { name: '顯示頁碼' });
  await expect(pageNumbersOption).not.toBeChecked();
  await modal.getByRole('button', { name: '取消' }).click();

  await loadPdfMake(page);
  await page.evaluate(() => {
    window.__pdfFooterValues = [];
    window.__originalPdfCreate = window.pdfMake.createPdf;
    window.pdfMake.createPdf = (definition) => {
      const footer = definition.footer;
      window.__pdfFooterValues.push(typeof footer === 'function' ? footer(2, 5) : null);
      return { download: (_filename, callback) => callback() };
    };
  });
  await openHeaderTool(page, '依目前設定下載完整記錄 PDF');
  await expect.poll(() => page.evaluate(() => window.__pdfFooterValues[0])).toBeNull();

  await openHeaderTool(page, '匯出 PDF 設定');
  await modal.getByRole('checkbox', { name: '顯示頁碼' }).check();
  await modal.getByRole('button', { name: '儲存設定' }).click();
  await openHeaderTool(page, '依目前設定下載完整記錄 PDF');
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
    openHeaderTool(page, '依目前設定下載完整記錄 PDF')
  ]);
  expect(download.suggestedFilename()).toMatch(/\.pdf$/i);
});

test('shows notebook categories without brackets in both PDF outputs', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('sun_baby_notes_v1', JSON.stringify([{
      id: 'category-brackets-test',
      title: '早產兒營養',
      content: '筆記內容',
      category: '其他備忘',
      createdAt: '2026-12-09'
    }]));
    localStorage.setItem('sun_baby_doctor_notes_v1', JSON.stringify([{
      id: 'doctor-title-test',
      question: '測試門診提問',
      category: '門診提問',
      date: '2026-12-09'
    }]));
    localStorage.setItem('sun_baby_pdf_export_options_v1', JSON.stringify({ notes: true, doctor: true }));
  });
  await page.goto('/');

  const printableNotebookText = await page.locator('#pdf-report-content').evaluate(report => {
    const notebookSection = Array.from(report.querySelectorAll('.pdf-section'))
      .find(section => section.querySelector('h3')?.textContent.includes('筆記本'));
    return notebookSection?.textContent || '';
  });
  expect(printableNotebookText).toContain('其他備忘');
  expect(printableNotebookText).toContain('早產兒營養');
  expect(printableNotebookText).not.toContain('【其他備忘】');
  const printableDoctorNoteText = await page.locator('#pdf-report-content').evaluate(report => {
    const doctorSection = Array.from(report.querySelectorAll('.pdf-section'))
      .find(section => section.querySelector('h3')?.textContent.includes('門診提問與看診備忘'));
    return doctorSection?.textContent || '';
  });
  expect(printableDoctorNoteText).toContain('測試門診提問');

  await loadPdfMake(page);
  await page.evaluate(() => {
    window.__notebookPdfSection = null;
    window.__doctorPdfSection = null;
    window.pdfMake.createPdf = definition => {
      window.__notebookPdfSection = JSON.stringify(definition.content.find(item => (
        Array.isArray(item.stack) && item.stack[0]?.text === '筆記本'
      )));
      window.__doctorPdfSection = JSON.stringify(definition.content.find(item => (
        Array.isArray(item.stack) && item.stack[0]?.text === '門診提問與看診備忘'
      )));
      return { download: (_filename, callback) => callback() };
    };
  });
  await openHeaderTool(page, '依目前設定下載完整記錄 PDF');
  await expect.poll(() => page.evaluate(() => window.__notebookPdfSection)).not.toBeNull();
  await expect.poll(() => page.evaluate(() => window.__doctorPdfSection)).not.toBeNull();
  const pdfNotebookSection = await page.evaluate(() => window.__notebookPdfSection);
  const pdfDoctorSection = await page.evaluate(() => window.__doctorPdfSection);
  expect(pdfNotebookSection).toContain('其他備忘');
  expect(pdfNotebookSection).toContain('早產兒營養');
  expect(pdfNotebookSection).not.toContain('【其他備忘】');
  expect(pdfDoctorSection).toContain('測試門診提問');
});

test('exports care calendar events by date range and allows excluding them', async ({ page }) => {
  const events = [
    {
      id: 'later-event',
      title: '疫苗接種',
      date: '2026-11-20',
      time: '10:15',
      category: 'vaccination',
      notes: '帶健保卡'
    },
    {
      id: 'earlier-event',
      title: '回診評估',
      date: '2026-11-12',
      time: '09:30',
      category: 'appointment',
      notes: '準備生長紀錄'
    },
    {
      id: 'outside-range-event',
      title: '範圍外安排',
      date: '2026-11-21',
      time: '11:00',
      category: 'other',
      notes: ''
    }
  ];
  await page.addInitScript((initialEvents) => {
    localStorage.setItem('sun_baby_care_calendar_events_v1', JSON.stringify(initialEvents));
    localStorage.setItem('sun_baby_pdf_export_options_v1', JSON.stringify({
      profile: false,
      growthRecords: false,
      growthChart: false,
      milestones: false,
      todayMilkProgress: false,
      careReminders: false,
      careLogs: false,
      doctor: false,
      notes: false,
      encryptPdf: false,
      showExportTime: false,
      showEstimatedPageCount: true,
      range: 'custom',
      startDate: '2026-11-10',
      endDate: '2026-11-20'
    }));
  }, events);

  await page.goto('/');
  await openHeaderTool(page, '匯出 PDF 設定');
  const modal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '匯出 PDF 設定' })
  });
  const calendarOption = modal.getByRole('checkbox', { name: '照護行事曆' });
  await expect(calendarOption).toBeChecked();
  await expect(modal.locator('label').filter({ hasText: '照護行事曆' })).toContainText('約 ');

  await loadPdfMake(page);
  await page.evaluate(() => {
    window.__calendarPdfExports = [];
    window.pdfMake.createPdf = (definition) => {
      const section = definition.content.find(item => (
        Array.isArray(item.stack) && item.stack[0]?.text === '照護行事曆安排'
      ));
      const table = section?.stack.find(item => item.table);
      window.__calendarPdfExports.push(table
        ? table.table.body.slice(1).map(row => row.map(cell => cell.text))
        : null);
      return { download: (_filename, callback) => callback() };
    };
  });
  await modal.getByRole('button', { name: '儲存設定' }).click();
  await openHeaderTool(page, '依目前設定下載完整記錄 PDF');
  await expect.poll(() => page.evaluate(() => window.__calendarPdfExports[0])).toEqual([
    ['2026-11-12', '09:30', '回診', '回診評估', '準備生長紀錄'],
    ['2026-11-20', '10:15', '疫苗', '疫苗接種', '帶健保卡']
  ]);

  await openHeaderTool(page, '匯出 PDF 設定');
  const updatedModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '匯出 PDF 設定' })
  });
  await updatedModal.getByRole('checkbox', { name: '照護行事曆' }).uncheck();
  await updatedModal.getByRole('button', { name: '儲存設定' }).click();
  await openHeaderTool(page, '依目前設定下載完整記錄 PDF');
  await expect.poll(() => page.evaluate(() => window.__calendarPdfExports.length)).toBe(2);
  await expect.poll(() => page.evaluate(() => window.__calendarPdfExports[1])).toBeNull();
});
