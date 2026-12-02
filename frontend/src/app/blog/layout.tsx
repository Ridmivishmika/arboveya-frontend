import type { Metadata } from 'next';
import { buildAlternates } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Wellness Journal & Herbal Guides',
  description:
    'Read expert articles on herbal wellness, natural teas, botanical skincare, holistic nutrition, and mindfulness from the Arboveya community.',
  alternates: buildAlternates('/blog'),
};

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
