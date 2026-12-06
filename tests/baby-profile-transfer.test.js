const {
  createPayload,
  generatePasscode,
  readPayload,
  validateProfile
} = require('../js/profile-transfer');

describe('encrypted baby profile transfer', () => {
  const profile = {
    name: '亮愷',
    gender: 'boy',
    gestationalWeeks: '30',
    birthWeight: '1450',
    birthDate: '2025-10-08',
    dueDate: '2025-12-08',
    currentWeight: '8',
    currentHeight: '40',
    currentHead: '40',
    targetDailyMilk: '240',
    privateOtherField: 'must not transfer'
  };

  test('generates a valid transfer code and encrypts only supported profile fields', async () => {
    const code = generatePasscode();
    expect(code).toMatch(/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{12}$/);

    const payload = await createPayload(profile, code);
    expect(payload).not.toContain('亮愷');
    const restored = await readPayload(payload, code);
    expect(restored).toEqual({
      name: '亮愷',
      gender: 'boy',
      gestationalWeeks: '30',
      birthWeight: '1450',
      birthDate: '2025-10-08',
      dueDate: '2025-12-08',
      currentWeight: '8',
      currentHeight: '40',
      currentHead: '40',
      targetDailyMilk: '240'
    });
    expect(restored.privateOtherField).toBeUndefined();
  });

  test('rejects an incorrect transfer code and malformed profile values', async () => {
    const payload = await createPayload(profile, 'ABCDEFGHJKLM');
    await expect(readPayload(payload, 'ABCDEFGHJKLN')).rejects.toThrow('解密失敗');
    expect(() => validateProfile({ ...profile, gender: 'unknown' })).toThrow('性別');
    expect(() => validateProfile({ ...profile, birthDate: '2025-02-30' })).toThrow('日期');
  });

  test('rejects transfer payloads after their validity window', async () => {
    const originalNow = Date.now;
    let payload;
    try {
      Date.now = () => 1000;
      payload = await createPayload(profile, 'ABCDEFGHJKLM');
      Date.now = () => 1000 + 10 * 60 * 1000 + 1;
      await expect(readPayload(payload, 'ABCDEFGHJKLM')).rejects.toThrow('已過期');
    } finally {
      Date.now = originalNow;
    }
  });
});
