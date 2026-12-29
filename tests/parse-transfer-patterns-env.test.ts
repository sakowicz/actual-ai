import { parseTransferPatternsEnv } from '../src/utils/parse-transfer-patterns-env';

describe('parseTransferPatternsEnv', () => {
  let warnSpy: jest.SpyInstance;

  beforeEach(() => {
    warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  });

  afterEach(() => {
    warnSpy.mockRestore();
  });

  it.each([undefined, '', '   '])('returns no patterns for %p', (raw) => {
    expect(parseTransferPatternsEnv(raw)).toEqual([]);
    expect(warnSpy).not.toHaveBeenCalled();
  });

  it('compiles each entry case-insensitively', () => {
    expect(parseTransferPatternsEnv('["autopay", "^payment$"]')).toEqual([/autopay/i, /^payment$/i]);
  });

  it.each(['autopay', '{"a": 1}', '"autopay"'])('warns and returns no patterns for %p', (raw) => {
    expect(parseTransferPatternsEnv(raw)).toEqual([]);
    expect(warnSpy).toHaveBeenCalledTimes(1);
  });

  it('warns about unusable entries and keeps the rest', () => {
    expect(parseTransferPatternsEnv('["(", "", 5, "autopay"]')).toEqual([/autopay/i]);
    expect(warnSpy).toHaveBeenCalledTimes(3);
  });
});
