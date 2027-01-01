const fs = require('node:fs');
const { test, expect } = require('@playwright/test');

const LOCK_STORAGE_KEY = 'sun_baby_app_lock_v1';
const PASSWORD = 'baby2027';

const enrollLock = async (page, password = PASSWORD) => {
  await page.getByLabel('設定密碼').fill(password);
  await page.getByLabel('確認密碼', { exact: true }).fill(password);
  await page.getByRole('button', { name: '繼續並產生復原碼' }).click();
  const recoveryCode = await page.locator('p.font-mono').innerText();
  await expect(page.getByRole('button', { name: '確認並啟用門鎖' })).toBeDisabled();
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: '確認並啟用門鎖' }).click();
  return recoveryCode;
};

const openBackup = async page => {
  await page.getByTitle('開啟備份與還原').click();
  await expect(page.getByRole('heading', { name: '備份與還原' })).toBeVisible();
};

const confirmRestore = async page => {
  const dialog = page.getByRole('alertdialog').filter({
    has: page.getByRole('heading', { name: '備份與還原' })
  });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: '確定' }).click();
};

test('optional lock enrolls, gates reloads, rejects bad passwords, and requires a password to disable', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTitle('本機門鎖設定')).toBeVisible();
  expect(await page.evaluate(key => localStorage.getItem(key), LOCK_STORAGE_KEY)).toBeNull();

  await page.getByTitle('本機門鎖設定').click();
  await expect(page.getByRole('heading', { name: '本機門鎖設定' })).toBeVisible();
  const recoveryCode = await enrollLock(page);

  const storedConfig = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), LOCK_STORAGE_KEY);
  expect(storedConfig).toMatchObject({ version: 1, status: 'enabled', passwordIterations: 600000 });
  expect(JSON.stringify(storedConfig)).not.toContain(PASSWORD);
  expect(JSON.stringify(storedConfig)).not.toContain(recoveryCode.replace(/-/g, ''));

  await page.reload();
  await expect(page.getByRole('heading', { name: '本機門鎖' })).toBeVisible();
  await page.getByLabel('密碼').fill('incorrect-password');
  await page.getByRole('button', { name: '解鎖' }).click();
  await expect(page.getByRole('alert')).toContainText('密碼不正確');
  await page.getByLabel('密碼').fill(PASSWORD);
  await page.getByRole('button', { name: '解鎖' }).click();
  await expect(page.getByRole('heading', { name: '巴掌小太陽' })).toBeVisible();

  await page.getByTitle('本機門鎖設定').click();
  await page.getByLabel('目前密碼').fill('incorrect-password');
  await page.getByRole('button', { name: '確認關閉門鎖' }).click();
  await expect(page.getByRole('alert')).toContainText('門鎖仍維持啟用');
  expect(await page.evaluate(key => localStorage.getItem(key), LOCK_STORAGE_KEY)).not.toBeNull();
  await page.getByLabel('目前密碼').fill(PASSWORD);
  await page.getByRole('button', { name: '確認關閉門鎖' }).click();
  await expect(page.getByRole('heading', { name: '本機門鎖設定' })).toHaveCount(0);
  expect(await page.evaluate(key => localStorage.getItem(key), LOCK_STORAGE_KEY)).toBeNull();
});

test('recovery resets only the lock and requires new enrollment', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('sun_baby_logs_v1', JSON.stringify([{
      id: 'preserved-care-log',
      type: 'feeding',
      date: '2026-12-30',
      detail: '照護資料需保留'
    }]));
  });
  await page.goto('/');
  await page.getByTitle('本機門鎖設定').click();
  const oldRecoveryCode = await enrollLock(page);
  const careLogsBeforeRecovery = await page.evaluate(() => localStorage.getItem('sun_baby_logs_v1'));

  await page.reload();
  await page.getByLabel('復原碼').fill('00000000-00000000-00000000-00000000-00000000-00000000');
  await page.getByRole('button', { name: '使用復原碼重設門鎖' }).click();
  await expect(page.getByRole('alert')).toContainText('復原碼不正確');
  expect(await page.evaluate(key => localStorage.getItem(key), LOCK_STORAGE_KEY)).not.toBeNull();

  await page.getByLabel('復原碼').fill(oldRecoveryCode);
  await page.getByRole('button', { name: '使用復原碼重設門鎖' }).click();
  await expect(page.getByRole('heading', { name: '重新設定本機門鎖' })).toBeVisible();
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).status, LOCK_STORAGE_KEY)).toBe('reenroll');
  expect(await page.evaluate(() => localStorage.getItem('sun_baby_logs_v1'))).toBe(careLogsBeforeRecovery);

  const newRecoveryCode = await enrollLock(page, 'newpass8');
  expect(newRecoveryCode).not.toBe(oldRecoveryCode);
  const newConfig = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), LOCK_STORAGE_KEY);
  expect(newConfig.status).toBe('enabled');
  expect(JSON.stringify(newConfig)).not.toContain(newRecoveryCode.replace(/-/g, ''));
  expect(await page.evaluate(() => localStorage.getItem('sun_baby_logs_v1'))).toBe(careLogsBeforeRecovery);

  await page.reload();
  await expect(page.getByRole('heading', { name: '本機門鎖' })).toBeVisible();
  await page.getByLabel('密碼').fill('newpass8');
  await page.getByRole('button', { name: '解鎖' }).click();
  await expect(page.getByRole('heading', { name: '巴掌小太陽' })).toBeVisible();
});

test('backup excludes lock credentials and restore leaves device-local lock state alone', async ({ page }) => {
  await page.goto('/');
  const marker = JSON.stringify({ deviceOnly: true, passwordHash: 'secret-marker' });
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [LOCK_STORAGE_KEY, marker]);
  await openBackup(page);
  await page.getByRole('button', { name: '下載備份檔案' }).click();
  const dialog = page.getByRole('alertdialog').filter({
    has: page.getByRole('heading', { name: '備份與還原' })
  });
  await expect(dialog).toBeVisible();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    dialog.getByRole('button', { name: '確定' }).click()
  ]);
  const backupPath = await download.path();
  const backup = JSON.parse(fs.readFileSync(backupPath, 'utf8'));
  expect(JSON.stringify(backup)).not.toContain('secret-marker');

  await page.locator('input[type="file"]').setInputFiles(backupPath);
  await confirmRestore(page);
  await expect(page.getByText('備份檔案已還原成功！')).toBeVisible();
  expect(await page.evaluate(key => localStorage.getItem(key), LOCK_STORAGE_KEY)).toBe(marker);

  const freshDevicePage = await page.context().browser().newPage();
  await freshDevicePage.addInitScript(() => {
    localStorage.setItem('sun_baby_welcome_state_v1', 'completed');
  });
  try {
    await freshDevicePage.goto('/');
    await openBackup(freshDevicePage);
    await freshDevicePage.locator('input[type="file"]').setInputFiles(backupPath);
    await confirmRestore(freshDevicePage);
    await expect(freshDevicePage.getByText('備份檔案已還原成功！')).toBeVisible();
    expect(await freshDevicePage.evaluate(key => localStorage.getItem(key), LOCK_STORAGE_KEY)).toBeNull();
  } finally {
    await freshDevicePage.close();
  }
});

test('mobile tool menu exposes optional lock settings', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByTitle('開啟工具選單').click();
  await page.getByRole('menuitem', { name: '本機門鎖設定' }).click();
  await expect(page.getByRole('heading', { name: '本機門鎖設定' })).toBeVisible();
});

test('lock password length matches the PDF rule of four to eight characters', async ({ page }) => {
  await page.goto('/');
  await page.getByTitle('本機門鎖設定').click();

  const passwordInput = page.getByLabel('設定密碼');
  await expect(passwordInput).toHaveAttribute('type', 'password');
  await page.getByRole('button', { name: '顯示密碼' }).click();
  await expect(passwordInput).toHaveAttribute('type', 'text');
  await page.getByRole('button', { name: '隱藏密碼' }).click();
  await expect(passwordInput).toHaveAttribute('type', 'password');
  const confirmInput = page.getByLabel('確認密碼', { exact: true });
  await page.getByRole('button', { name: '顯示確認密碼' }).click();
  await expect(confirmInput).toHaveAttribute('type', 'text');
  await page.getByRole('button', { name: '隱藏確認密碼' }).click();
  await expect(confirmInput).toHaveAttribute('type', 'password');

  await passwordInput.fill('abc');
  await confirmInput.fill('abc');
  await page.getByRole('button', { name: '繼續並產生復原碼' }).click();
  await expect(page.getByRole('alert')).toHaveText('密碼需為 4 至 8 個字元。');

  await passwordInput.fill('123456789');
  await confirmInput.fill('123456789');
  await page.getByRole('button', { name: '繼續並產生復原碼' }).click();
  await expect(page.getByRole('alert')).toHaveText('密碼需為 4 至 8 個字元。');

  await passwordInput.fill('1234');
  await confirmInput.fill('1234');
  await page.getByRole('button', { name: '繼續並產生復原碼' }).click();
  await expect(page.locator('p.font-mono')).toBeVisible();
});

test('recovery code can be copied and downloaded during enrollment', async ({ page }) => {
  await page.goto('/');
  await page.getByTitle('本機門鎖設定').click();
  await page.getByLabel('設定密碼').fill('1234');
  await page.getByLabel('確認密碼', { exact: true }).fill('1234');
  await page.getByRole('button', { name: '繼續並產生復原碼' }).click();
  const recoveryCode = await page.locator('p.font-mono').innerText();

  await page.evaluate(() => {
    window.__copiedRecoveryCode = '';
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async text => {
          window.__copiedRecoveryCode = text;
        }
      }
    });
  });
  await page.getByRole('button', { name: '複製復原碼' }).click();
  await expect.poll(() => page.evaluate(() => window.__copiedRecoveryCode)).toBe(recoveryCode);

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: '下載復原碼' }).click()
  ]);
  expect(fs.readFileSync(await download.path(), 'utf8')).toContain(recoveryCode);
});
