export interface CompanyProfile {
  id: number;
  name: string;
  shortName: string;
  tagline: string;
  overview: string;
  vision: string;
  mission: string;
  objectivesJson: string;
  history: string;
  corePhilosophy: string;
  foundingYear?: number;
  registrationNumber?: string;
  experienceYears: number;
}

export interface BrandingSettings {
  logoLightUrl: string;
  logoDarkUrl: string;
  faviconUrl: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  heroGradient: string;
  textHeadingColor: string;
  textBodyColor: string;
  bgLightColor: string;
}

export interface ContactInfo {
  phone: string;
  email: string;
  website?: string;
  address: string;
  city: string;
  country: string;
  mapEmbedUrl?: string;
  openingHours?: string;
  whatsappNumber?: string;
  whatsappUrl?: string;
  branchesJson: string;
}

export interface SocialLink {
  id: number;
  platform: string;
  url: string;
  iconClass: string;
  sortOrder: number;
  visible: boolean;
}

export interface NavigationItem {
  id: number;
  label: string;
  url: string;
  parentId?: number | null;
  location: 'HEADER' | 'FOOTER_SERVICES' | 'FOOTER_USEFUL';
  sortOrder: number;
  visible: boolean;
  cta: boolean;
}

export interface PageSection {
  sectionKey: string;
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  description?: string;
  contentJson: string;
  mediaUrl?: string;
  sortOrder: number;
}

export interface HeroSlide {
  id: number;
  variant: string;
  eyebrow?: string;
  heading: string;
  subheading: string;
  ctaPrimaryText?: string;
  ctaPrimaryUrl?: string;
  ctaSecondaryText?: string;
  ctaSecondaryUrl?: string;
  videoUrl?: string;
  mediaUrl?: string;
}

export interface ServiceItem {
  id: number;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  iconClass: string;
  featuresJson: string;
  mediaUrl?: string;
  sortOrder: number;
}

export interface PortfolioCategory {
  id: number;
  name: string;
  slug: string;
}

export interface PortfolioItem {
  id: number;
  title: string;
  slug: string;
  categoryId?: number;
  clientName?: string;
  completedDate?: string;
  summary: string;
  fullDescription: string;
  projectType?: 'WEBSITE' | 'PRODUCT';
  liveUrl?: string;
  previewImageUrl?: string;
  mediaUrl?: string;
}

export interface PricingPlan {
  id: number;
  name: string;
  priceAmount: number;
  currency: string;
  billingPeriod: string;
  description?: string;
  featuresJson: string;
  highlighted: boolean;
  ctaText: string;
  ctaUrl: string;
}

export interface TeamMember {
  id: number;
  name: string;
  role: string;
  bio?: string;
  photoUrl?: string;
  socialJson: string;
}

export interface Testimonial {
  id: number;
  authorName: string;
  role?: string;
  company?: string;
  quote: string;
  rating: number;
  photoUrl?: string;
}

export interface Partner {
  id: number;
  name: string;
  websiteUrl: string;
  logoUrl: string;
}

export interface StatisticItem {
  id: number;
  label: string;
  statValue: number;
  prefix?: string;
  suffix?: string;
  iconClass?: string;
}

export interface FaqItem {
  id: number;
  question: string;
  answer: string;
  category?: string;
}

export interface BlogCategory {
  id: number;
  name: string;
  slug: string;
}

export interface BlogPost {
  status?: 'DRAFT' | 'PUBLISHED';
  id: number;
  title: string;
  slug: string;
  categoryId?: number;
  authorName: string;
  excerpt: string;
  contentHtml: string;
  tagsJson: string;
  coverMediaUrl?: string;
  publishedAt?: string;
}

export interface PricingNote {
  heading: string;
  message: string;
  visible: boolean;
}

export interface SiteBundle {
  company: CompanyProfile;
  branding: BrandingSettings;
  contact: ContactInfo;
  socialLinks: SocialLink[];
  navigation: NavigationItem[];
  sections: PageSection[];
  heroSlides: HeroSlide[];
  services: ServiceItem[];
  portfolioCategories: PortfolioCategory[];
  portfolio: PortfolioItem[];
  pricing: PricingPlan[];
  pricingNote: PricingNote | null;
  team: TeamMember[];
  testimonials: Testimonial[];
  partners: Partner[];
  statistics: StatisticItem[];
  faqs: FaqItem[];
  blogCategories: BlogCategory[];
  blogPosts: BlogPost[];
  seo: Record<string, { metaTitle: string; metaDescription?: string; robots: string }>;
  legal: Record<string, { title: string; contentHtml: string; copyrightText?: string }>;
  maintenanceMode: boolean;
}
