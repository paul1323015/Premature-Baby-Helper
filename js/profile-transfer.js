(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.BabyProfileTransfer = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const PROFILE_FIELDS = [
    'name',
    'gender',
    'gestationalWeeks',
    'birthWeight',
    'birthDate',
    'dueDate',
    'currentWeight',
    'currentHeight',
    'currentHead',
    'targetDailyMilk'
  ];
  const NUMERIC_FIELDS = [
    'gestationalWeeks',
    'birthWeight',
    'currentWeight',
    'currentHeight',
    'currentHead',
    'targetDailyMilk'
  ];
  const PASSCODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const PASSCODE_LENGTH = 12;
  const TRANSFER_VALIDITY_MS = 10 * 60 * 1000;

  const getCrypto = () => {
    if (typeof globalThis !== 'undefined' && globalThis.crypto && globalThis.crypto.subtle) {
      return globalThis.crypto;
    }
    throw new Error('此瀏覽器不支援安全加密，請使用 HTTPS 網址開啟。');
  };

  const normalizePasscode = value => String(value || '').toUpperCase().replace(/[\s-]/g, '');

  const validateProfile = profile => {
    if (!profile || typeof profile !== 'object' || Array.isArray(profile)) {
      throw new Error('寶寶資料格式不正確。');
    }

    const result = {};
    PROFILE_FIELDS.forEach(field => {
      const value = typeof profile[field] === 'undefined' || profile[field] === null
        ? ''
        : String(profile[field]);
      if (value.length > 100) throw new Error('寶寶資料內容過長，無法匯入。');
      result[field] = value;
    });

    if (!['boy', 'girl'].includes(result.gender)) {
      throw new Error('寶寶性別資料不正確。');
    }

    NUMERIC_FIELDS.forEach(field => {
      const value = result[field];
      if (value && (!/^\d+(?:\.\d+)?$/.test(value) || !Number.isFinite(Number(value)) || Number(value) > 1000000)) {
        throw new Error('寶寶數值資料格式不正確。');
      }
    });

    ['birthDate', 'dueDate'].forEach(field => {
      const value = result[field];
      if (!value) return;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error('寶寶日期資料格式不正確。');
      const date = new Date(`${value}T00:00:00Z`);
      if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
        throw new Error('寶寶日期資料無效。');
      }
    });

    return result;
  };

  const toBase64Url = bytes => {
    let binary = '';
    new Uint8Array(bytes).forEach(byte => { binary += String.fromCharCode(byte); });
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  };

  const fromBase64Url = value => {
    const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(base64 + '='.repeat((4 - base64.length % 4) % 4));
    return Uint8Array.from(binary, character => character.charCodeAt(0));
  };

  const deriveKey = async (passcode, salt) => {
    const cryptoApi = getCrypto();
    const normalized = normalizePasscode(passcode);
    const isNumericPasscode = /^\d{4}$/.test(normalized);
    const isLegacyPasscode = new RegExp(`^[${PASSCODE_ALPHABET}]{${PASSCODE_LENGTH}}$`).test(normalized);
    if (!isNumericPasscode && !isLegacyPasscode) {
      throw new Error('轉移碼格式不正確，請確認後重新輸入。');
    }
    const keyMaterial = await cryptoApi.subtle.importKey(
      'raw',
      new TextEncoder().encode(normalized),
      'PBKDF2',
      false,
      ['deriveKey']
    );
    return cryptoApi.subtle.deriveKey(
      { name: 'PBKDF2', salt, iterations: 310000, hash: 'SHA-256' },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  };

  const generatePasscode = () => {
    const cryptoApi = getCrypto();
    const bytes = new Uint16Array(1);
    const limit = Math.floor(65536 / 10000) * 10000;
    do {
      cryptoApi.getRandomValues(bytes);
    } while (bytes[0] >= limit);
    return String(bytes[0] % 10000).padStart(4, '0');
  };

  const createPayload = async (profile, passcode) => {
    const cryptoApi = getCrypto();
    const salt = cryptoApi.getRandomValues(new Uint8Array(16));
    const iv = cryptoApi.getRandomValues(new Uint8Array(12));
    const key = await deriveKey(passcode, salt);
    const createdAt = Date.now();
    const plaintext = new TextEncoder().encode(JSON.stringify({
      type: 'premature-baby-helper-profile',
      version: 1,
      createdAt,
      expiresAt: createdAt + TRANSFER_VALIDITY_MS,
      profile: validateProfile(profile)
    }));
    const ciphertext = await cryptoApi.subtle.encrypt({ name: 'AES-GCM', iv }, key, plaintext);
    return JSON.stringify({
      type: 'premature-baby-helper-encrypted-profile',
      version: 1,
      salt: toBase64Url(salt),
      iv: toBase64Url(iv),
      data: toBase64Url(ciphertext)
    });
  };

  const createTransferPayload = async profile => {
    const cryptoApi = getCrypto();
    const iv = cryptoApi.getRandomValues(new Uint8Array(12));
    const rawKey = cryptoApi.getRandomValues(new Uint8Array(32));
    const key = await cryptoApi.subtle.importKey('raw', rawKey, { name: 'AES-GCM' }, false, ['encrypt']);
    const createdAt = Date.now();
    const plaintext = new TextEncoder().encode(JSON.stringify({
      type: 'premature-baby-helper-profile',
      version: 2,
      createdAt,
      expiresAt: createdAt + TRANSFER_VALIDITY_MS,
      profile: validateProfile(profile)
    }));
    const ciphertext = await cryptoApi.subtle.encrypt({ name: 'AES-GCM', iv }, key, plaintext);
    return JSON.stringify({
      type: 'premature-baby-helper-encrypted-profile',
      version: 2,
      key: toBase64Url(rawKey),
      iv: toBase64Url(iv),
      data: toBase64Url(ciphertext)
    });
  };

  const requiresPasscode = payload => {
    if (typeof payload !== 'string' || payload.length > 4096) return false;
    try {
      const envelope = JSON.parse(payload);
      return envelope
        && envelope.type === 'premature-baby-helper-encrypted-profile'
        && envelope.version === 1;
    } catch (error) {
      return false;
    }
  };

  const readPayload = async (payload, passcode) => {
    if (typeof payload !== 'string' || payload.length > 4096) {
      throw new Error('QR Code 資料過長或格式不正確。');
    }

    let envelope;
    try {
      envelope = JSON.parse(payload);
    } catch (error) {
      throw new Error('這不是有效的寶寶資料 QR Code。');
    }
    if (!envelope
      || envelope.type !== 'premature-baby-helper-encrypted-profile'
      || ![1, 2].includes(envelope.version)
      || typeof envelope.iv !== 'string'
      || typeof envelope.data !== 'string'
      || (envelope.version === 1 && typeof envelope.salt !== 'string')
      || (envelope.version === 2 && typeof envelope.key !== 'string')) {
      throw new Error('這不是支援的寶寶資料 QR Code。');
    }

    try {
      const cryptoApi = getCrypto();
      const iv = fromBase64Url(envelope.iv);
      const ciphertext = fromBase64Url(envelope.data);
      if (iv.length !== 12 || ciphertext.length > 2048) {
        throw new Error('QR Code 資料格式不正確。');
      }
      let key;
      if (envelope.version === 1) {
        const salt = fromBase64Url(envelope.salt);
        if (salt.length !== 16) throw new Error('QR Code 資料格式不正確。');
        key = await deriveKey(passcode, salt);
      } else {
        const rawKey = fromBase64Url(envelope.key);
        if (rawKey.length !== 32) throw new Error('QR Code 資料格式不正確。');
        key = await cryptoApi.subtle.importKey('raw', rawKey, { name: 'AES-GCM' }, false, ['decrypt']);
      }
      const plaintext = await cryptoApi.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext);
      const decoded = JSON.parse(new TextDecoder().decode(plaintext));
      if (!decoded || decoded.type !== 'premature-baby-helper-profile' || decoded.version !== envelope.version) {
        throw new Error('寶寶資料版本不相容。');
      }
      if (!Number.isFinite(decoded.createdAt)
        || !Number.isFinite(decoded.expiresAt)
        || decoded.expiresAt <= decoded.createdAt
        || decoded.expiresAt - decoded.createdAt > TRANSFER_VALIDITY_MS
        || decoded.expiresAt < Date.now()) {
        throw new Error('轉移碼已過期，請重新產生。');
      }
      return validateProfile(decoded.profile);
    } catch (error) {
      if (error && error.message && !['OperationError'].includes(error.name)) throw error;
      throw new Error(envelope.version === 1
        ? '解密失敗，請確認轉移碼是否正確。'
        : 'QR Code 無法解密或資料已遭變更，請在來源裝置重新產生。');
    }
  };

  return { createPayload, createTransferPayload, generatePasscode, readPayload, requiresPasscode, validateProfile };
});
