import { describe, expect, it } from 'vitest';
import { DEMO_PHONE_PREFIX, isValidEgyptianMobile } from './phone';

// Built from parts on purpose: no number in a real format is written in this repository.
const number = (code: string, digits = 8) => `${code}${'0'.repeat(digits)}`;

describe('phone validation', () => {
  it('accepts the four mobile codes with 11 digits, also with spaces or Arabic-Indic digits', () => {
    for (const code of ['010', '011', '012', '015'])
      expect(isValidEgyptianMobile(number(code))).toBe(true);
    expect(isValidEgyptianMobile(`010 ${'0'.repeat(4)} ${'0'.repeat(4)}`)).toBe(true);
    expect(isValidEgyptianMobile(`٠١٠${'٠'.repeat(8)}`)).toBe(true);
  });

  it('accepts the demo numbers and no other number of a code that is not in use', () => {
    expect(isValidEgyptianMobile(`${DEMO_PHONE_PREFIX}0101`)).toBe(true);
    expect(isValidEgyptianMobile('01400010101')).toBe(false);
    for (const code of ['013', '016', '017', '018', '019'])
      expect(isValidEgyptianMobile(number(code))).toBe(false);
  });

  it('refuses a wrong length', () => {
    expect(isValidEgyptianMobile(number('010', 7))).toBe(false);
    expect(isValidEgyptianMobile(number('010', 9))).toBe(false);
    expect(isValidEgyptianMobile(`${DEMO_PHONE_PREFIX}010`)).toBe(false);
    expect(isValidEgyptianMobile(`${DEMO_PHONE_PREFIX}01011`)).toBe(false);
  });
});
