/** Copy rules from copy deck §1 applied to the homepage and UI content, plus required slots. */
import { describe, expect, it } from 'vitest';
import meta from '../../src/content/en/home-v2/meta.json';
import hero from '../../src/content/en/home-v2/hero.json';
import portfolio from '../../src/content/en/home-v2/portfolio.json';
import ui from '../../src/content/en/ui.json';
import { findContentViolations } from '../../scripts/content-rules.mjs';

describe('content', () => {
  it('the homepage title and description are the approved ones', () => {
    expect(meta.title).toBe('QuotesDone Technologies. Software that moves work forward.');
    expect(meta.description).toBe(
      'QuotesDone Technologies is a Dubai software company building focused products: Sonobolt, QuotesDone and MubinFlow. Read how we work.',
    );
  });

  it('the hero has the brief headline and a CTA that lands on the portfolio', () => {
    expect(hero.headline).toBe('We build software that moves work forward.');
    expect(hero.primaryCta.href).toBe('#portfolio');
    expect(portfolio.heading).toBe('Different problems. One way of thinking.');
  });

  it('footer names the Sole Establishment', () => {
    expect(ui.footer.identity).toContain('Sole Establishment');
  });

  it('no banned words, no L.L.C., no owner-to-confirm markers', () => {
    const text = JSON.stringify([meta, hero, portfolio, ui]);
    expect(findContentViolations(text)).toEqual([]);
  });

  it('the rule set catches what it should', () => {
    expect(findContentViolations('QuotesDone Technologies L.L.C.')).not.toEqual([]);
    expect(findContentViolations('a seamless journey')).toHaveLength(2);
    expect(findContentViolations('[OWNER TO CONFIRM]')).not.toEqual([]);
    expect(findContentViolations('the first and only trusted by thousands of')).not.toEqual([]);
    expect(findContentViolations('We believe the best software is not the software with the most buttons.')).toEqual([]);
    expect(findContentViolations('the best software is not the software with the most buttons, said the UAE\'s first')).not.toEqual([]);
  });

  it('bare best and leading are allowed in approved copy (the brief quotes them)', () => {
    expect(findContentViolations('The best software is not the software with the most buttons.')).toEqual([]);
    expect(findContentViolations('a leading tool')).toEqual([]);
  });

  it('meta title and description lengths (structure-v1 §4.5)', () => {
    expect(meta.title.length).toBeLessThanOrEqual(60);
    expect(meta.description.length).toBeGreaterThanOrEqual(120);
    expect(meta.description.length).toBeLessThanOrEqual(160);
  });
});
