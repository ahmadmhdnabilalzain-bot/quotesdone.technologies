/**
 * The company's social accounts: the ONE data file for the footer links and the organisation
 * structured data (`sameAs`). Owner's set of five (ledger #213): no X or Twitter account.
 * Change an address here and nowhere else.
 */

export type SocialNetwork = 'instagram' | 'linkedin' | 'tiktok' | 'youtube' | 'facebook';

export interface SocialLink {
  network: SocialNetwork;
  /** Visible network name, used in the accessible name ("QuotesDone Technologies on Instagram"). */
  name: string;
  url: string;
}

export const SOCIAL_LINKS: readonly SocialLink[] = [
  { network: 'instagram', name: 'Instagram', url: 'https://www.instagram.com/quotesdone.technologies' },
  { network: 'linkedin', name: 'LinkedIn', url: 'https://www.linkedin.com/company/quotesdone/' },
  { network: 'tiktok', name: 'TikTok', url: 'https://www.tiktok.com/@quotesdone.technologies' },
  { network: 'youtube', name: 'YouTube', url: 'https://youtube.com/@quotesdone.technologies' },
  { network: 'facebook', name: 'Facebook', url: 'https://www.facebook.com/share/1Bm84ttJGy/' },
];
