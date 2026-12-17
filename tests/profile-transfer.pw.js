const { test, expect } = require('@playwright/test');
const fs = require('node:fs');

const sourceProfile = {
  name: 'QR 轉移測試寶寶',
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

test('transfers only the encrypted baby profile between devices', async ({ page }) => {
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
  await page.getByRole('button', { name: '透過 QR Code 轉移基本資料' }).click();
  await page.getByRole('button', { name: '產生轉出 QR Code' }).click();

  const qrImage = page.getByAltText('加密的寶寶基本資料 QR Code');
  await expect(qrImage).toBeVisible();
  await page.evaluate(async () => {
    await window.__sunLoadLocalScript('./js/jsQR.js', () => typeof window.jsQR === 'function');
  });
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
  const [qrDownload] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: '下載 QR Code' }).click()
  ]);
  await expect(page.getByText('✅ QR Code 已下載成功！')).toBeVisible();
  expect(qrDownload.suggestedFilename()).toMatch(/\.gif$/i);
  const downloadedQr = fs.readFileSync(await qrDownload.path());
  expect(downloadedQr.subarray(0, 6).toString()).toMatch(/^GIF8[79]a$/);
  await page.getByRole('button', { name: '顯示轉移碼' }).click();
  const codeText = await page.getByText(/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}(?:-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}){2}$/).textContent();
  const passcode = codeText.replace(/-/g, '');

  await page.getByRole('button', { name: '關閉資料轉移' }).click();
  await page.getByRole('button', { name: '透過 QR Code 轉移基本資料' }).click();
  await page.getByRole('button', { name: '掃描 QR Code 匯入' }).click();

  await page.locator('input[type="file"]').last().setInputFiles({
    name: qrDownload.suggestedFilename(),
    mimeType: 'image/gif',
    buffer: downloadedQr
  });
  await page.getByRole('heading', { name: '加密轉移寶寶基本資料' }).waitFor();
  await expect(page.getByText('輸入轉移碼', { exact: true })).toBeVisible();
  await page.getByPlaceholder('例如：ABCD-EFGH-JKLM').fill(passcode);
  await page.getByRole('button', { name: '解鎖並預覽資料' }).click();
  await expect(page.getByText('姓名：QR 轉移測試寶寶', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: '確認匯入' }).click();

  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('sun_baby_profile_v5')))).toEqual(sourceProfile);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('sun_baby_growth_history_v1')))).toEqual(existingGrowth);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('sun_baby_logs_v1')))).toEqual(existingLogs);
});

test('shows the transfer countdown and expiry message', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-07T12:00:00') });
  await page.addInitScript(profile => {
    localStorage.setItem('sun_baby_profile_v5', JSON.stringify(profile));
  }, sourceProfile);
  await page.goto('/');
  await page.getByRole('button', { name: '自訂/修改' }).click();
  await page.getByRole('button', { name: '透過 QR Code 轉移基本資料' }).click();
  await page.getByRole('button', { name: '產生轉出 QR Code' }).click();

  await expect(page.getByText(/^剩餘有效時間：\d{2}:\d{2}$/)).toBeVisible();
  await page.clock.fastForward(10 * 60 * 1000);
  await expect(page.getByText('QR Code 與轉移碼已失效，請重新產生。')).toBeVisible();
});
