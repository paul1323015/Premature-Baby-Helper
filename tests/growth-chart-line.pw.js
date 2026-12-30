const { test, expect } = require('@playwright/test');

test('connects multiple plotted growth measurements with a line', async ({ page }) => {
  page.on('dialog', dialog => dialog.accept());
  await page.goto('/');
  await page.getByRole('button', { name: '自訂/修改' }).click();

  const profileModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '寶寶基本資料' })
  });
  await profileModal.getByPlaceholder('例如：小太陽').fill('折線測試寶寶');
  await profileModal.locator('select').selectOption('girl');
  await profileModal.getByPlaceholder('例如：30').fill('30');
  await profileModal.locator('input[type="date"]').nth(0).fill('2026-01-10');
  await profileModal.locator('input[type="date"]').nth(1).fill('2026-03-15');
  await profileModal.getByPlaceholder('1450').fill('1450');
  await profileModal.getByRole('button', { name: '儲存設定' }).click();

  await page.getByRole('button', { name: /矯正月齡生長曲線/ }).click();

  const measurements = [
    ['2026-05-01', '4.5', '55', '36'],
    ['2026-07-01', '5.2', '58', '38'],
    ['2026-09-01', '6.1', '61', '40']
  ];
  for (const [date, weight, height, head] of measurements) {
    await page.getByRole('button', { name: '新增測量點' }).click();
    const growthModal = page.locator('.fixed.inset-0').filter({
      has: page.getByRole('heading', { name: '新增生長數據紀錄' })
    });
    await growthModal.locator('input[type="date"]').fill(date);
    await growthModal.locator('input[type="number"]').nth(0).fill(weight);
    await growthModal.locator('input[type="number"]').nth(1).fill(height);
    await growthModal.locator('input[type="number"]').nth(2).fill(head);
    await growthModal.getByRole('button', { name: '儲存數據' }).click();
  }

  const plottedMeasurements = await page.evaluate(() => (
    JSON.parse(localStorage.getItem('sun_baby_growth_history_v1'))
      .filter(record => record.plotOnChart !== false && record.weight && record.height && record.head)
  ));
  expect(plottedMeasurements).toHaveLength(3);

  for (const gender of ['男', '女']) {
    await page.getByRole('button', { name: gender, exact: true }).click();
    if (gender === '女') {
      await expect(page.getByRole('status')).toHaveText('👧 已切換為女寶生長曲線');
    }
    for (const metric of ['體重', '身長', '頭圍']) {
      await page.getByRole('button', { name: metric, exact: true }).click();
      if (!(gender === '男' && metric === '體重')) {
        await expect(page.getByRole('status')).toHaveText(`📈 已切換為${metric}生長曲線`);
      }
      const babyGrowthLine = page.locator('svg path[stroke="#f59e0b"][stroke-width="3"]');
      await expect(babyGrowthLine).toHaveCount(1);
      await expect(babyGrowthLine).toHaveAttribute(
        'd',
        /^M\s[-\d.]+\s[-\d.]+\sL\s[-\d.]+\s[-\d.]+\sL\s[-\d.]+\s[-\d.]+$/
      );
    }
  }
});

test('clarifies WHO percentile limits for measurements before the due date', async ({ page }) => {
  page.on('dialog', dialog => dialog.accept());
  await page.goto('/');
  await page.getByRole('button', { name: '自訂/修改' }).click();

  const profileModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '寶寶基本資料' })
  });
  await profileModal.getByPlaceholder('例如：小太陽').fill('預產期前測試寶寶');
  await profileModal.locator('select').selectOption('girl');
  await profileModal.getByPlaceholder('例如：30').fill('30');
  await profileModal.locator('input[type="date"]').nth(0).fill('2026-01-10');
  await profileModal.locator('input[type="date"]').nth(1).fill('2026-03-15');
  await profileModal.getByPlaceholder('1450').fill('1450');
  await profileModal.getByRole('button', { name: '儲存設定' }).click();

  await page.getByRole('button', { name: /矯正月齡生長曲線/ }).click();
  await page.getByRole('button', { name: '新增測量點' }).click();
  const growthModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '新增生長數據紀錄' })
  });
  await growthModal.locator('input[type="date"]').fill('2026-02-20');
  await growthModal.locator('input[type="number"]').nth(0).fill('2.4');
  await growthModal.locator('input[type="number"]').nth(1).fill('45');
  await growthModal.locator('input[type="number"]').nth(2).fill('32');
  await growthModal.getByRole('button', { name: '儲存數據' }).click();

  await expect(page.getByText(
    '預設以【預產期】為 0 個月對齊矯正月齡（亦稱矯正年齡）；如需查看實際出生月齡，可點擊上方按鈕切換觀看。',
    { exact: true }
  )).toBeVisible();
  await expect(page.getByText(
    '⚠️ WHO 參考曲線以足月出生嬰兒為參考；早產兒圖表以預產期作為矯正月齡 0 個月。預產期前的測量點僅供趨勢查看，不提供 WHO 百分位判讀；請由醫療團隊使用適合早產兒的生長曲線評估。',
    { exact: true }
  )).toBeVisible();
});
