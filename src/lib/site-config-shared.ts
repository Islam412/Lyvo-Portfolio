export type SiteConfig = {
  brandName: string;
  logoUrl: string;
  websiteUrl: string;
  appGooglePlayUrl: string;
  appStoreUrl: string;
  contactEmail: string;
  contactPhone: string;
  whatsappNumber: string;
  addressAr: string;
  addressEn: string;
  mapEmbedUrl: string;
  socialLinkedin: string;
  socialInstagram: string;
  socialFacebook: string;
  socialTiktok: string;
  announcementEnabled: boolean;
  announcementTextAr: string;
  announcementTextEn: string;
  heroPrimaryCtaUrl: string;
  linkedinCareersUrl: string;
  sellerRegisterUrl: string;
  copyrightTextAr: string;
  copyrightTextEn: string;
  developersTitleAr: string;
  developersTitleEn: string;
  developer1NameAr: string;
  developer1NameEn: string;
  developer1Url: string;
  developer2NameAr: string;
  developer2NameEn: string;
  developer2Url: string;
};

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  brandName: 'Lyvo Shop',
  logoUrl: '/logo.png',
  websiteUrl: 'https://www.lyvoeg.com',
  appGooglePlayUrl: '#',
  appStoreUrl: '#',
  contactEmail: 'info@lyvoeg.com',
  contactPhone: '+20 111 100 4406',
  whatsappNumber: '201111004406',
  addressAr: 'الجيزة، مصر',
  addressEn: 'Giza, Egypt',
  mapEmbedUrl:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d13812.884152636237!2d31.20885145!3d30.0130557!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x145846dcd5e4db83%3A0x6b2d8e9c3b3c1c0!2sGiza%2C%20Giza%20Governorate%2C%20Egypt!5e0!3m2!1sen!2seg!4v1633000000000!5m2!1sen!2seg',
  socialLinkedin: 'https://www.linkedin.com',
  socialInstagram: 'https://www.instagram.com',
  socialFacebook: 'https://www.facebook.com',
  socialTiktok: 'https://www.tiktok.com',
  announcementEnabled: false,
  announcementTextAr: 'توصيل مجاني للطلبات فوق 500 جنيه!',
  announcementTextEn: 'Free delivery on orders over 500 EGP!',
  heroPrimaryCtaUrl: 'https://www.lyvoeg.com',
  linkedinCareersUrl: 'https://www.linkedin.com',
  sellerRegisterUrl: '#',
  copyrightTextAr: 'جميع الحقوق محفوظة @ليفو',
  copyrightTextEn: 'All rights reserved @Lyvo',
  developersTitleAr: 'تم التطوير بواسطة',
  developersTitleEn: 'Developed by',
  developer1NameAr: 'مهندس اسلام حمدى',
  developer1NameEn: 'Eng. Islam Hamdy',
  developer1Url: 'https://islam-portfolio-phi.vercel.app/',
  developer2NameAr: 'مهندس احمد السيد',
  developer2NameEn: 'Eng. Ahmed El-Sayed',
  developer2Url: 'https://github.com/AhmedElsayed271',
};

export const SITE_CONFIG_KEY = 'site_config';

export function normalizeSiteConfig(input: Partial<Record<keyof SiteConfig, unknown>>): SiteConfig {
  const result: SiteConfig = { ...DEFAULT_SITE_CONFIG };
  for (const key of Object.keys(DEFAULT_SITE_CONFIG) as (keyof SiteConfig)[]) {
    const raw = input[key];
    if (raw === undefined) continue;
    if (key === 'announcementEnabled') {
      result[key] = raw === true || raw === 'true' || raw === 1;
    } else if (typeof raw === 'string') {
      result[key] = raw.replace(/[<>]/g, '').trim().slice(0, 1000);
    }
  }
  return result;
}
