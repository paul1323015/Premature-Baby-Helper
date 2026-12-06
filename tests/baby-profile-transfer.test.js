const {
  createPayload,
  createTransferPayload,
  generatePasscode,
  readPayload,
  requiresPasscode,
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
    expect(code).toMatch(/^\d{4}$/);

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
    const payload = await createPayload(profile, '0427');
    await expect(readPayload(payload, '0428')).rejects.toThrow('解密失敗');
    expect(() => validateProfile({ ...profile, gender: 'unknown' })).toThrow('性別');
    expect(() => validateProfile({ ...profile, birthDate: '2025-02-30' })).toThrow('日期');
  });

  test('rejects transfer payloads after their validity window', async () => {
    const originalNow = Date.now;
    let payload;
    try {
      Date.now = () => 1000;
      payload = await createPayload(profile, '0427');
      Date.now = () => 1000 + 10 * 60 * 1000 + 1;
      await expect(readPayload(payload, '0427')).rejects.toThrow('已過期');
    } finally {
      Date.now = originalNow;
    }
  });

  test('creates an encrypted expiring QR payload that needs no transfer code', async () => {
    const originalNow = Date.now;
    try {
      Date.now = () => 1000;
      const payload = await createTransferPayload(profile);
      const envelope = JSON.parse(payload);
      expect(envelope).toMatchObject({
        type: 'premature-baby-helper-encrypted-profile',
        version: 2
      });
      expect(envelope.key).toMatch(/^[A-Za-z0-9_-]+$/);
      expect(payload).not.toContain('亮愷');
      expect(requiresPasscode(payload)).toBe(false);
      await expect(readPayload(payload)).resolves.toMatchObject({
        name: '亮愷',
        birthWeight: '1450'
      });

      Date.now = () => 1000 + 10 * 60 * 1000 + 1;
      await expect(readPayload(payload)).rejects.toThrow('已過期');
    } finally {
      Date.now = originalNow;
    }
  });

  test('identifies previously generated QR payloads that still require a transfer code', async () => {
    const legacyPayload = await createPayload(profile, 'ABCDEFGHJKLM');
    expect(requiresPasscode(legacyPayload)).toBe(true);
    expect(requiresPasscode('not a QR payload')).toBe(false);
    await expect(readPayload(legacyPayload, 'ABCDEFGHJKLM')).resolves.toMatchObject({ name: '亮愷' });
  });
});
