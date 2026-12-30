import {
  ShoppingBag,
  Video,
  Glasses,
  Sparkles,
  BookOpen,
  Store,
  Rocket,
  Eye,
  Target,
  Briefcase,
  Truck,
  ShieldCheck,
  Users,
  Star,
  Heart,
  Zap,
  Package,
  BadgeCheck,
  type LucideIcon,
} from 'lucide-react';

export const SECTION_ICON_NAMES = [
  'ShoppingBag',
  'Video',
  'Glasses',
  'Sparkles',
  'BookOpen',
  'Store',
  'Rocket',
  'Eye',
  'Target',
  'Briefcase',
  'Truck',
  'ShieldCheck',
  'Users',
  'Star',
  'Heart',
  'Zap',
  'Package',
  'BadgeCheck',
] as const;

const ICONS: Record<string, LucideIcon> = {
  ShoppingBag,
  Video,
  Glasses,
  Sparkles,
  BookOpen,
  Store,
  Rocket,
  Eye,
  Target,
  Briefcase,
  Truck,
  ShieldCheck,
  Users,
  Star,
  Heart,
  Zap,
  Package,
  BadgeCheck,
};

export function resolveSectionIcon(name?: string): LucideIcon {
  if (name && ICONS[name]) return ICONS[name];
  return Sparkles;
}

export function SectionIcon({ name, className }: { name?: string; className?: string }) {
  const Icon = resolveSectionIcon(name);
  return <Icon className={className} />;
}
