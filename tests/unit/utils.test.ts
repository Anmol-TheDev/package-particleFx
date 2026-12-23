import { afterEach, describe, expect, it, vi } from 'vitest';
import { convertToPx, parseValue } from '../../src/utils';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('parseValue', () => {
  it.each([
    [300, { value: 300, unit: 'px' }],
    ['300', { value: 300, unit: 'px' }],
    ['33.5vw', { value: 33.5, unit: 'vw' }],
    ['.5rem', { value: 0.5, unit: 'rem' }],
    ['auto', null],
    [NaN, null],
  ])('parses %s', (input, expected) => {
    expect(parseValue(input)).toEqual(expected);
  });
});

describe('convertToPx', () => {
  it('converts every supported unit to whole pixels', () => {
    vi.stubGlobal('window', { innerWidth: 1000, innerHeight: 800 });
    vi.stubGlobal('document', { documentElement: {} });
    vi.stubGlobal('getComputedStyle', () => ({ fontSize: '16px' }));

    expect(convertToPx('120px', 0, 400)).toBe(120);
    expect(convertToPx('33.55vw', 0, 400)).toBe(335);
    expect(convertToPx('50vh', 0, 400)).toBe(400);
    expect(convertToPx('50%', 250, 400)).toBe(125);
    expect(convertToPx('20rem', 0, 400)).toBe(320);
  });

  it('warns and falls back for unsupported sizes', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(convertToPx('auto', 0, 400)).toBe(400);
    expect(warn).toHaveBeenCalledOnce();
  });

  it('falls back when the container has no size', () => {
    expect(convertToPx('100%', 0, 400)).toBe(400);
  });
});
