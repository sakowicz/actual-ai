/**
 * Parses TRANSFER_PATTERNS, a JSON array of regular expressions matched case-insensitively.
 *
 * Unset or empty means no patterns, so nothing is skipped. A value that isn't a JSON array, or an
 * entry that isn't a valid non-empty regular expression, logs a warning and is ignored.
 */
export function parseTransferPatternsEnv(raw: string | undefined): RegExp[] {
  if (raw === undefined || raw.trim() === '') return [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    parsed = undefined;
  }
  if (!Array.isArray(parsed)) {
    console.warn('TRANSFER_PATTERNS is not a valid JSON array, ignoring');
    return [];
  }

  return parsed.flatMap((source: unknown) => {
    // An empty pattern matches every transaction.
    if (typeof source === 'string' && source.trim() !== '') {
      try {
        return [new RegExp(source, 'i')];
      } catch {
        // Reported below, like any other unusable entry.
      }
    }
    console.warn(`Invalid regular expression in TRANSFER_PATTERNS: ${JSON.stringify(source)}, ignoring`);
    return [];
  });
}

export default parseTransferPatternsEnv;
