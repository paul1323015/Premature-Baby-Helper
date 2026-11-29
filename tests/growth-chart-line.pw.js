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

  for (const [date, weight] of [['2026-05-01', '4.5'], ['2026-08-01', '5.5']]) {
    await page.getByRole('button', { name: '新增測量點' }).click();
    const growthModal = page.locator('.fixed.inset-0').filter({
      has: page.getByRole('heading', { name: '新增生長數據紀錄' })
    });
    await growthModal.locator('input[type="date"]').fill(date);
    await growthModal.locator('input[type="number"]').nth(0).fill(weight);
    await growthModal.getByRole('button', { name: '儲存數據' }).click();
  }

  const plottedMeasurements = await page.evaluate(() => (
    JSON.parse(localStorage.getItem('sun_baby_growth_history_v1'))
      .filter(record => record.plotOnChart !== false && record.weight)
  ));
  expect(plottedMeasurements).toHaveLength(2);

  const babyGrowthLine = page.locator('svg path[stroke="#f59e0b"][stroke-width="3"]');
  await expect(babyGrowthLine).toHaveCount(1);
  await expect(babyGrowthLine).toHaveAttribute(
    'd',
    /^M\s[-\d.]+\s[-\d.]+\sL\s[-\d.]+\s[-\d.]+$/
  );
});
