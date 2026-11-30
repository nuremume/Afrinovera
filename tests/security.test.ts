import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  generateEntityId,
  generateRandomToken,
  generateReferenceNumber,
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifyPlainPasscodeConstantTime,
  verifySessionToken,
} from '../server/security.ts';

describe('server/security helpers', () => {
  it('hashes passwords with scrypt and verifies matching vs non-matching passwords', () => {
    const hash = hashPassword('Afrinovera#2026!');
    assert.ok(hash.includes(':'));
    assert.equal(verifyPassword('Afrinovera#2026!', hash), true);
    assert.equal(verifyPassword('WrongPassword!', hash), false);
    assert.equal(verifyPassword('anything', 'malformed-hash'), false);
    assert.equal(verifyPassword('anything', ''), false);
  });

  it('compares plain passcodes in constant time safely across lengths', () => {
    assert.equal(verifyPlainPasscodeConstantTime('secret-123', 'secret-123'), true);
    assert.equal(verifyPlainPasscodeConstantTime('secret-124', 'secret-123'), false);
    assert.equal(verifyPlainPasscodeConstantTime('short', 'secret-123'), false);
  });

  it('signs and verifies HMAC-SHA256 session tokens and rejects tampered tokens', () => {
    const token = signSessionToken({
      userId: 'usr-1',
      email: 'client@example.com',
      fullName: 'Test Client',
      roles: ['CLIENT'],
      permissions: ['requests:create_own'],
    });

    const verified = verifySessionToken(token);
    assert.ok(verified);
    assert.equal(verified.userId, 'usr-1');
    assert.equal(verified.email, 'client@example.com');
    assert.deepEqual(verified.roles, ['CLIENT']);
    assert.ok(verified.exp > Date.now());

    const [encoded, sig] = token.split('.');
    assert.equal(verifySessionToken(`${encoded}.tamperedSig`), null);
    assert.equal(verifySessionToken(`tamperedPayload.${sig}`), null);
    assert.equal(verifySessionToken('invalid-token'), null);
  });

  it('generates standardized reference numbers, entity IDs, and random tokens', () => {
    const quoteRef = generateReferenceNumber('QT');
    const reqRef = generateReferenceNumber('REQ');
    assert.match(quoteRef, /^AFR-QT-\d{4}-[A-F0-9]{6}$/);
    assert.match(reqRef, /^AFR-REQ-\d{4}-[A-F0-9]{6}$/);

    const id = generateEntityId('prj');
    assert.ok(id.startsWith('prj-'));

    const tokenA = generateRandomToken(16);
    const tokenB = generateRandomToken(16);
    assert.equal(tokenA.length, 32);
    assert.notEqual(tokenA, tokenB);
  });
});
