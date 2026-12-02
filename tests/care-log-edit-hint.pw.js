const { test, expect } = require('@playwright/test');

test('shows the feeding amount editing hint only when editing a care log', async ({ page }) => {
  const hint = '點入欄位後會自動全選原數值，直接輸入新數字；儲存前請確認欄位內容。';
  await page.goto('/');
  await page.getByRole('button', { name: /照護日誌/ }).click();
  await page.getByRole('button', { name: '新增紀錄' }).click();

  let logModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '新增照護日誌' })
  });
  await expect(logModal.getByText(hint)).toHaveCount(0);
  await logModal.getByPlaceholder('例如：60').fill('55');
  await logModal.getByRole('button', { name: '儲存紀錄' }).click();

  await page.getByTitle('編輯這筆照護紀錄').click();
  logModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '編輯照護紀錄' })
  });
  await expect(logModal.getByText(hint)).toBeVisible();
  const amount = logModal.getByPlaceholder('例如：60');
  await amount.click();
  await amount.pressSequentially('60');
  await expect(amount).toHaveValue('60');
  await logModal.getByRole('button', { name: '儲存修改' }).click();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('sun_baby_logs_v1'))[0].amount))
    .toBe('60ml');
});

test('saves the visible feeding amount when the form state is stale', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /照護日誌/ }).click();
  await page.getByRole('button', { name: '新增紀錄' }).click();

  let logModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '新增照護日誌' })
  });
  await logModal.getByPlaceholder('例如：60').fill('43');
  await logModal.getByRole('button', { name: '儲存紀錄' }).click();

  await page.getByTitle('編輯這筆照護紀錄').click();
  logModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '編輯照護紀錄' })
  });
  const amount = logModal.getByPlaceholder('例如：60');
  await amount.evaluate(input => {
    input.value = '60';
  });
  await expect(amount).toHaveValue('60');
  const savedImmediately = await logModal.locator('form').evaluate(form => {
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    return JSON.parse(localStorage.getItem('sun_baby_logs_v1'))[0].amount;
  });
  expect(savedImmediately).toBe('60ml');

  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('sun_baby_logs_v1'))[0].amount))
    .toBe('60ml');
  await page.reload();
  await page.getByRole('button', { name: /照護日誌/ }).click();
  await expect(page.getByRole('main').getByText('60ml', { exact: true })).toBeVisible();
});

test('keeps the visible feeding amount after blur and rerender before saving', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /照護日誌/ }).click();
  await page.getByRole('button', { name: '新增紀錄' }).click();

  let logModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '新增照護日誌' })
  });
  await logModal.getByPlaceholder('例如：60').fill('46');
  await logModal.getByRole('button', { name: '儲存紀錄' }).click();

  await page.getByTitle('編輯這筆照護紀錄').click();
  logModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '編輯照護紀錄' })
  });
  const amount = logModal.getByPlaceholder('例如：60');
  await amount.focus();
  await amount.evaluate(input => {
    input.value = '60';
    input.blur();
  });
  await logModal.getByRole('button', { name: '母乳' }).click();
  await expect(amount).toHaveValue('60');
  await logModal.getByRole('button', { name: '儲存修改' }).click();

  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('sun_baby_logs_v1'))[0].amount))
    .toBe('60ml');
});

test('saves the same feeding log correctly across 20 consecutive edits', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /照護日誌/ }).click();
  await page.getByRole('button', { name: '新增紀錄' }).click();

  let logModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '新增照護日誌' })
  });
  await logModal.getByPlaceholder('例如：60').fill('46');
  await logModal.getByRole('button', { name: '儲存紀錄' }).click();

  for (let index = 0; index < 20; index += 1) {
    await page.getByTitle('編輯這筆照護紀錄').click();
    logModal = page.locator('.fixed.inset-0').filter({
      has: page.getByRole('heading', { name: '編輯照護紀錄' })
    });
    const form = logModal.locator('form');
    const amount = form.locator('input[name="feedingAmount"]');
    await expect(form).toHaveCount(1);
    await expect(amount).toHaveCount(1);
    expect(await form.evaluate(formElement => {
      const inputs = formElement.querySelectorAll('input[name="feedingAmount"]');
      return {
        isForm: formElement.tagName === 'FORM',
        inputCount: inputs.length,
        inputBelongsToForm: inputs.length === 1 && inputs[0].form === formElement,
        documentInputCount: document.querySelectorAll('input[name="feedingAmount"]').length
      };
    })).toEqual({
      isForm: true,
      inputCount: 1,
      inputBelongsToForm: true,
      documentInputCount: 1
    });

    const nextAmount = String(47 + index);
    await amount.click();
    await amount.pressSequentially(nextAmount);
    await expect(amount).toHaveValue(nextAmount);
    await form.getByRole('button', { name: '儲存修改' }).click();

    const expectedAmount = `${nextAmount}ml`;
    await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('sun_baby_logs_v1'))[0].amount))
      .toBe(expectedAmount);
    const row = page.getByTitle('編輯這筆照護紀錄').locator('xpath=../..');
    await expect(row.getByText(expectedAmount, { exact: true })).toBeVisible();
  }
});

test('reliably saves a replaced feeding amount after reopening the record', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /照護日誌/ }).click();
  await page.getByRole('button', { name: '新增紀錄' }).click();

  let logModal = page.locator('.fixed.inset-0').filter({
    has: page.getByRole('heading', { name: '新增照護日誌' })
  });
  const amount = logModal.getByPlaceholder('例如：60');
  await amount.fill('59');
  await logModal.getByRole('button', { name: '儲存紀錄' }).click();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('sun_baby_logs_v1'))[0].amount))
    .toBe('59ml');

  for (let index = 0; index < 5; index += 1) {
    await page.getByTitle('編輯這筆照護紀錄').click();
    logModal = page.locator('.fixed.inset-0').filter({
      has: page.getByRole('heading', { name: '編輯照護紀錄' })
    });
    const editedAmount = logModal.getByPlaceholder('例如：60');
    await editedAmount.click();
    await editedAmount.pressSequentially(index % 2 === 0 ? '60' : '59');
    const expectedAmount = index % 2 === 0 ? '60ml' : '59ml';
    await expect(editedAmount).toHaveValue(expectedAmount.slice(0, -2));
    await logModal.getByRole('button', { name: '儲存修改' }).click();
    await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('sun_baby_logs_v1'))[0].amount))
      .toBe(expectedAmount);
    await expect(page.getByRole('main').getByText(expectedAmount, { exact: true })).toBeVisible();
  }
});
