import { EncryptionParams, ErrorCode, RivexError } from '@rivex/types';

/**
 * Client-side encryption utilities using Web Crypto API
 * CRITICAL: Private keys NEVER leave the client unencrypted
 * 
 * Encryption: AES-256-GCM
 * Key Derivation: PBKDF2 with 100,000 iterations
 */

const PBKDF2_ITERATIONS = 100000;
const AES_KEY_LENGTH = 256;
const SALT_LENGTH = 16; // 128 bits
const IV_LENGTH = 12; // 96 bits (recommended for GCM)

/**
 * Generate a random salt
 */
export const generateSalt = (): Uint8Array => {
  return crypto.getRandomValues(new Uint8Array(SALT_LENGTH));
};

/**
 * Generate a random IV (Initialization Vector)
 */
export const generateIV = (): Uint8Array => {
  return crypto.getRandomValues(new Uint8Array(IV_LENGTH));
};

/**
 * Derive encryption key from password using PBKDF2
 */
export const deriveKey = async (
  password: string,
  salt: Uint8Array
): Promise<CryptoKey> => {
  try {
    const encoder = new TextEncoder();
    const passwordBuffer = encoder.encode(password);

    // Import password as key material
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      passwordBuffer,
      { name: 'PBKDF2' },
      false,
      ['deriveKey']
    );

    // Derive AES key
    const key = await crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: new Uint8Array(salt),
        iterations: PBKDF2_ITERATIONS,
        hash: 'SHA-256',
      },
      keyMaterial,
      { name: 'AES-GCM', length: AES_KEY_LENGTH },
      false,
      ['encrypt', 'decrypt']
    );

    return key;
  } catch (error) {
    console.error('Error deriving key:', error);
    throw new RivexError('Failed to derive encryption key', ErrorCode.ENCRYPTION_ERROR);
  }
};

/**
 * Encrypt data using AES-256-GCM
 * Returns: { encrypted: base64, iv: base64, salt: base64 }
 */
export const encrypt = async (
  data: string,
  params: EncryptionParams
): Promise<{ encrypted: string; iv: string; salt: string }> => {
  try {
    const encoder = new TextEncoder();
    const dataBuffer = encoder.encode(data);

    // Generate or use provided salt
    const salt = params.salt ? base64ToBytes(params.salt) : generateSalt();
    const iv = generateIV();

    // Derive key
    const key = await deriveKey(params.password, salt);

    // Encrypt
    const encryptedBuffer = await crypto.subtle.encrypt(
      {
        name: 'AES-GCM',
        iv: new Uint8Array(iv),
      },
      key,
      dataBuffer
    );

    return {
      encrypted: bytesToBase64(new Uint8Array(encryptedBuffer)),
      iv: bytesToBase64(iv),
      salt: bytesToBase64(salt),
    };
  } catch (error) {
    console.error('Encryption error:', error);
    throw new RivexError('Failed to encrypt data', ErrorCode.ENCRYPTION_ERROR);
  }
};

/**
 * Decrypt data using AES-256-GCM
 */
export const decrypt = async (
  encryptedData: string,
  iv: string,
  salt: string,
  password: string
): Promise<string> => {
  try {
    const encryptedBuffer = base64ToBytes(encryptedData);
    const ivBuffer = base64ToBytes(iv);
    const saltBuffer = base64ToBytes(salt);

    // Derive key
    const key = await deriveKey(password, saltBuffer);

    // Decrypt
    const decryptedBuffer = await crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: new Uint8Array(ivBuffer),
      },
      key,
      new Uint8Array(encryptedBuffer)
    );

    const decoder = new TextDecoder();
    return decoder.decode(decryptedBuffer);
  } catch (error) {
    console.error('Decryption error:', error);
    // Most likely wrong password
    throw new RivexError('Failed to decrypt data - wrong password?', ErrorCode.DECRYPTION_ERROR);
  }
};

/**
 * Hash password for verification (not for encryption)
 * Useful for verifying password without decrypting
 */
export const hashPassword = async (password: string, salt: string): Promise<string> => {
  const saltBuffer = base64ToBytes(salt);
  const key = await deriveKey(password, saltBuffer);
  
  // Export key to get a consistent hash
  const exported = await crypto.subtle.exportKey('raw', key);
  return bytesToBase64(new Uint8Array(exported));
};

/**
 * Utility: Convert Uint8Array to base64 string
 */
export const bytesToBase64 = (bytes: Uint8Array): string => {
  const binString = Array.from(bytes, (byte) => String.fromCodePoint(byte)).join('');
  return btoa(binString);
};

/**
 * Utility: Convert base64 string to Uint8Array
 */
export const base64ToBytes = (base64: string): Uint8Array => {
  const binString = atob(base64);
  return Uint8Array.from(binString, (char) => char.codePointAt(0)!);
};

/**
 * Validate password strength
 * Returns array of errors, empty if valid
 */
export const validatePassword = (password: string): string[] => {
  const errors: string[] = [];

  if (password.length < 8) {
    errors.push('Password must be at least 8 characters');
  }

  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }

  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }

  if (!/[0-9]/.test(password)) {
    errors.push('Password must contain at least one number');
  }

  return errors;
};

/**
 * Securely clear sensitive data from memory
 * Note: This is best-effort in JavaScript
 */
export const clearSensitiveData = (data: string): void => {
  // Overwrite the string reference (JavaScript strings are immutable)
  // This doesn't guarantee memory clearing but it's a best practice
  if (typeof data === 'string') {
    // @ts-ignore - intentionally clearing
    data = '\0'.repeat(data.length);
  }
};
