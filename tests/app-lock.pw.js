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

const openLockSettings = async page => {
  await page.getByTitle('開啟資料管理').click();
  await expect(page.getByRole('heading', { name: '資料管理' })).toBeVisible();
  await page.getByRole('button', { name: '開啟本機門鎖設定' }).click();
  await expect(page.getByRole('heading', { name: '本機門鎖設定' })).toBeVisible();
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
  await expect(page.getByTitle('開啟資料管理')).toBeVisible();
  expect(await page.evaluate(key => localStorage.getItem(key), LOCK_STORAGE_KEY)).toBeNull();

  await openLockSettings(page);
  const lockSettingsDialog = page.getByRole('dialog', { name: '本機門鎖設定' });
  await expect(lockSettingsDialog).toBeVisible();
  await expect(lockSettingsDialog.locator('#app-lock-title')).toContainText('🔑');
  await expect(lockSettingsDialog).toContainText('本機門鎖只保存在此裝置，不會納入備份與還原。');
  const recoveryCode = await enrollLock(page);

  const storedConfig = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), LOCK_STORAGE_KEY);
  expect(storedConfig).toMatchObject({ version: 1, status: 'enabled', passwordIterations: 600000 });
  expect(JSON.stringify(storedConfig)).not.toContain(PASSWORD);
  expect(JSON.stringify(storedConfig)).not.toContain(recoveryCode.replace(/-/g, ''));

  await page.reload();
  await expect(page.getByRole('heading', { name: '本機門鎖' })).toBeVisible();
  await expect(page.getByRole('heading', { name: '本機門鎖' }).locator('span')).toHaveText('🔑');
  const unlockPassword = page.getByRole('textbox', { name: '密碼' });
  await expect(unlockPassword).toHaveAttribute('type', 'password');
  await page.getByRole('button', { name: '顯示解鎖密碼' }).click();
  await expect(unlockPassword).toHaveAttribute('type', 'text');
  await page.getByRole('button', { name: '隱藏解鎖密碼' }).click();
  await expect(unlockPassword).toHaveAttribute('type', 'password');
  await unlockPassword.fill('incorrect-password');
  await page.getByRole('button', { name: '解鎖', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('密碼不正確');
  await unlockPassword.fill(PASSWORD);
  await page.getByRole('button', { name: '解鎖', exact: true }).click();
  const postUnlockChoice = page.getByRole('alertdialog', { name: '本機門鎖設定' });
  await expect(postUnlockChoice).toContainText('密碼已驗證成功');
  await postUnlockChoice.getByRole('button', { name: '維持門鎖開啟' }).click();
  await expect(page.getByRole('heading', { name: '巴掌小太陽' })).toBeVisible();

  await openLockSettings(page);
  const currentPassword = page.getByRole('textbox', { name: '目前密碼' });
  await expect(currentPassword).toHaveAttribute('type', 'password');
  await page.getByRole('button', { name: '顯示目前密碼' }).click();
  await expect(currentPassword).toHaveAttribute('type', 'text');
  await page.getByRole('button', { name: '隱藏目前密碼' }).click();
  await expect(currentPassword).toHaveAttribute('type', 'password');
  await currentPassword.fill('incorrect-password');
  await page.getByRole('button', { name: '確認關閉門鎖' }).click();
  await expect(page.getByRole('alert')).toContainText('門鎖仍維持啟用');
  expect(await page.evaluate(key => localStorage.getItem(key), LOCK_STORAGE_KEY)).not.toBeNull();
  await currentPassword.fill(PASSWORD);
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
  await openLockSettings(page);
  const oldRecoveryCode = await enrollLock(page);
  const careLogsBeforeRecovery = await page.evaluate(() => localStorage.getItem('sun_baby_logs_v1'));

  await page.reload();
  const recoveryCodeInput = page.getByRole('textbox', { name: '復原碼' });
  await expect(recoveryCodeInput).toHaveAttribute('type', 'password');
  await page.getByRole('button', { name: '顯示復原碼' }).click();
  await expect(recoveryCodeInput).toHaveAttribute('type', 'text');
  await page.getByRole('button', { name: '隱藏復原碼' }).click();
  await expect(recoveryCodeInput).toHaveAttribute('type', 'password');
  await recoveryCodeInput.fill('00000000-00000000-00000000-00000000-00000000-00000000');
  await page.getByRole('button', { name: '使用復原碼重設門鎖' }).click();
  await expect(page.getByRole('alert')).toContainText('復原碼不正確');
  expect(await page.evaluate(key => localStorage.getItem(key), LOCK_STORAGE_KEY)).not.toBeNull();

  await recoveryCodeInput.fill(oldRecoveryCode);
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
  await page.getByRole('textbox', { name: '密碼' }).fill('newpass8');
  await page.getByRole('button', { name: '解鎖', exact: true }).click();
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
  await expect(page.getByRole('menuitem', { name: '本機門鎖設定' })).toHaveCount(0);
  await page.getByRole('menuitem', { name: '資料管理' }).click();
  await expect(page.getByRole('heading', { name: '資料管理' })).toBeVisible();
  await expect(page.getByText('🔑 本機門鎖設定')).toBeVisible();
  await page.getByRole('button', { name: '開啟本機門鎖設定' }).click();
  await expect(page.getByRole('heading', { name: '本機門鎖設定' })).toBeVisible();
});

test('new lock passwords allow four to eight visible ASCII characters', async ({ page }) => {
  await page.goto('/');
  await openLockSettings(page);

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

  await passwordInput.fill('a我bc');
  await confirmInput.fill('a我bc');
  await expect(passwordInput).toHaveValue('abc');
  await expect(confirmInput).toHaveValue('abc');

  await passwordInput.fill('abc');
  await confirmInput.fill('abc');
  await page.getByRole('button', { name: '繼續並產生復原碼' }).click();
  await expect(page.getByRole('alert')).toHaveText('密碼需為 4 至 8 個英文字母、數字或半形符號，不可包含空格或中文。');

  await passwordInput.fill('123456789');
  await confirmInput.fill('123456789');
  await page.getByRole('button', { name: '繼續並產生復原碼' }).click();
  await expect(page.getByRole('alert')).toHaveText('密碼需為 4 至 8 個英文字母、數字或半形符號，不可包含空格或中文。');

  await passwordInput.fill('a!2?');
  await confirmInput.fill('a!2?');
  await page.getByRole('button', { name: '繼續並產生復原碼' }).click();
  await expect(page.locator('p.font-mono')).toBeVisible();
});

test('post-unlock choice can keep or close the app lock', async ({ page }) => {
  await page.goto('/');
  await openLockSettings(page);
  await enrollLock(page, 'close12');
  await page.reload();
  await expect(page.getByRole('heading', { name: '本機門鎖' })).toBeVisible();
  await page.getByRole('textbox', { name: '密碼' }).fill('close12');
  await page.getByRole('button', { name: '解鎖', exact: true }).click();
  const postUnlockChoice = page.getByRole('alertdialog', { name: '本機門鎖設定' });
  await expect(postUnlockChoice).toBeVisible();
  await postUnlockChoice.getByRole('button', { name: '關閉本機門鎖' }).click();
  await expect(page.getByRole('heading', { name: '巴掌小太陽' })).toBeVisible();
  expect(await page.evaluate(key => localStorage.getItem(key), LOCK_STORAGE_KEY)).toBeNull();
});

test('recovery code can be copied and downloaded during enrollment', async ({ page }) => {
  await page.goto('/');
  await openLockSettings(page);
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

test('unrecoverable lock reset requires confirmation and clears all app data', async ({ page }) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem('app-lock-clear-fixture') !== 'seeded') {
      localStorage.setItem('sun_baby_profile_v5', JSON.stringify({ name: '需清除的寶寶', gender: 'girl' }));
      localStorage.setItem('sun_baby_logs_v1', JSON.stringify([{ id: 'reset-log', type: 'feeding' }]));
      localStorage.setItem('prematureBabyHelperCalculatorHistory', JSON.stringify([{ id: 'reset-calculator' }]));
      sessionStorage.setItem('app-lock-clear-fixture', 'seeded');
    }
  });
  await page.goto('/');
  await openLockSettings(page);
  await enrollLock(page);
  await page.reload();
  await expect(page.getByRole('heading', { name: '本機門鎖' })).toBeVisible();

  const clearLockButton = page.getByRole('button', { name: '忘記密碼且沒有復原碼？清除所有資料並還原預設設定' });
  await clearLockButton.click();
  let dialog = page.getByRole('alertdialog', { name: '清除所有資料並恢復使用？' });
  await expect(dialog).toContainText('不驗證身分');
  await expect(dialog).toContainText('沒有另存備份檔案就無法復原；已下載的備份檔案不會刪除');
  await expect(dialog).toContainText('我了解這會刪除本機所有資料並還原預設設定，且未備份的資料無法復原');
  await expect(dialog).not.toContainText('計算機歷史');
  const confirmClear = dialog.getByRole('button', { name: '清除資料並恢復使用' });
  await expect(confirmClear).toBeDisabled();
  await dialog.getByRole('button', { name: '返回門鎖' }).click();
  expect(await page.evaluate(() => localStorage.getItem('sun_baby_profile_v5'))).not.toBeNull();
  expect(await page.evaluate(key => localStorage.getItem(key), LOCK_STORAGE_KEY)).not.toBeNull();

  await clearLockButton.click();
  dialog = page.getByRole('alertdialog', { name: '清除所有資料並恢復使用？' });
  await dialog.getByRole('checkbox').check();
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded' }),
    dialog.getByRole('button', { name: '清除資料並恢復使用' }).click()
  ]);
  const clearedStorage = await page.evaluate(() => ({
    profile: localStorage.getItem('sun_baby_profile_v5'),
    logs: localStorage.getItem('sun_baby_logs_v1'),
    calculatorHistory: localStorage.getItem('prematureBabyHelperCalculatorHistory'),
    appLock: localStorage.getItem('sun_baby_app_lock_v1')
  }));
  expect(clearedStorage).toEqual({
    profile: null,
    logs: null,
    calculatorHistory: null,
    appLock: null
  });
  await expect(page.getByRole('heading', { name: '本機門鎖' })).toHaveCount(0);
});
