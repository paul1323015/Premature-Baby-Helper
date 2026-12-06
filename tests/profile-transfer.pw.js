const { test, expect } = require('@playwright/test');
const qrcode = require('qrcode-generator');

const sourceProfile = {
  name: 'QR 移轉測試寶寶',
  gender: 'girl',
  gestationalWeeks: '29',
  birthWeight: '1320',
  birthDate: '2025-10-01',
  dueDate: '2025-12-17',
  currentWeight: '7.5',
  currentHeight: '68',
  currentHead: '42',
  targetDailyMilk: '600'
};

test('transfers only the encrypted baby profile by QR and confirms import in the custom dialog', async ({ page }) => {
  const existingGrowth = [{
    id: 'existing-growth',
    date: '2026-01-01',
    weight: sourceProfile.currentWeight,
    height: sourceProfile.currentHeight,
    head: sourceProfile.currentHead
  }];
  const existingLogs = [{ id: 'existing-log', type: 'feeding', amount: 120 }];
  await page.addInitScript(({ profile, growth, logs }) => {
    localStorage.setItem('sun_baby_profile_v5', JSON.stringify(profile));
    localStorage.setItem('sun_baby_growth_history_v1', JSON.stringify(growth));
    localStorage.setItem('sun_baby_logs_v1', JSON.stringify(logs));
  }, { profile: sourceProfile, growth: existingGrowth, logs: existingLogs });
  await page.goto('/');
  await page.getByRole('button', { name: '自訂/修改' }).click();
  await page.getByRole('button', { name: '透過 QR Code 移轉基本資料' }).click();
  await page.getByRole('button', { name: '產生轉出 QR Code' }).click();

  const qrImage = page.getByAltText('加密的寶寶基本資料 QR Code');
  await expect(qrImage).toBeVisible();
  const payload = await qrImage.evaluate(async image => {
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const context = canvas.getContext('2d');
    context.drawImage(image, 0, 0);
    const data = context.getImageData(0, 0, canvas.width, canvas.height);
    return window.jsQR(data.data, data.width, data.height).data;
  });
  expect(payload).not.toContain(sourceProfile.name);
  expect(JSON.parse(payload)).toMatchObject({ version: 1 });
  await expect(page.getByRole('button', { name: '顯示轉移碼' })).toBeVisible();
  await page.getByRole('button', { name: '顯示轉移碼' }).click();
  const transferCode = await page.getByText(/^\d{4}$/).textContent();
  await expect(page.getByText(/碼長較短/)).toBeVisible();

  await page.getByRole('button', { name: '關閉資料移轉' }).click();
  await page.getByRole('button', { name: '透過 QR Code 移轉基本資料' }).click();
  await page.getByRole('button', { name: '掃描 QR Code 匯入' }).click();

  const qr = qrcode(0, 'M');
  qr.addData(payload, 'Byte');
  qr.make();
  await page.locator('input[type="file"]').last().setInputFiles({
    name: 'baby-profile.svg',
    mimeType: 'image/svg+xml',
    buffer: Buffer.from(qr.createSvgTag(8, 4))
  });
  await page.getByRole('heading', { name: '移轉寶寶基本資料' }).waitFor();
  await page.getByPlaceholder('例如：0427').fill(transferCode);
  await page.getByRole('button', { name: '解鎖並預覽資料' }).click();
  await expect(page.getByText('姓名：QR 移轉測試寶寶', { exact: true })).toBeVisible();
  await expect(page.getByText('確認後只會取代此裝置的寶寶基本資料，其他紀錄保持不變。')).toBeVisible();
  await page.getByRole('button', { name: '確認匯入' }).click();

  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('sun_baby_profile_v5')))).toEqual(sourceProfile);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('sun_baby_growth_history_v1')))).toEqual(existingGrowth);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('sun_baby_logs_v1')))).toEqual(existingLogs);
});
