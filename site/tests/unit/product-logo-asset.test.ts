/** Product logos: QuotesDone shows the word-only lockup from the brand kit, on the brand ink. */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import settings from '../../src/assets/products/logos/logos.json';

const LOGOS = join(dirname(fileURLToPath(import.meta.url)), '../../src/assets/products/logos');
/** SHA-256 of the kit's 05_Logo_Lockups/horizontal_OnDark_trimmed.png (word alone, paper, no ring mark). */
const KIT_WORD_LOCKUP_SHA256 = '4eca5f88c08e88c0cbe8121e62e5eae50c40f07d84fe442863b75558fd2057c6';

describe('product logos', () => {
  it('QuotesDone shows the kit word-only lockup, byte for byte', () => {
    const bytes = readFileSync(join(LOGOS, settings.quotesdone.file));
    expect(createHash('sha256').update(bytes).digest('hex')).toBe(KIT_WORD_LOCKUP_SHA256);
  });

  it('QuotesDone sits on the brand ink (MubinFlow ink #10151c, owner ledger #82 and #85)', () => {
    expect(settings.quotesdone.ground).toBe('#10151c');
  });
});
