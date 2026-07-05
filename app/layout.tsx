import type { Metadata, Viewport } from 'next';
import { Nunito } from 'next/font/google';
import './globals.css';

// Nunito is round and warm, which suits a baby and child app without feeling
// childish. Loaded through next/font so there is no layout shift.
const sans = Nunito({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'ChildDev — gentle milestone tracking for your little one',
  description:
    'Track your child\'s development from birth to six against WHO and KKH guidelines, keep the Health Screening Schedule on time, and ask Claude about early childhood development. Made for Singapore parents.',
  manifest: '/manifest.webmanifest',
};

export const viewport: Viewport = {
  themeColor: '#EA580C',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={sans.variable}>
      <body className="font-sans min-h-screen">{children}</body>
    </html>
  );
}
