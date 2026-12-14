import './globals.css';
import { themeScript } from '@/lib/theme';
import Providers from './providers';
import Shell from '@/components/Shell';

export const metadata = {
  title: 'Campus to Code · Placement prep',
  description: 'A gamified 90-day placement plan: skill path, flashcards, study timer, heatmap and live tech news, synced across your devices.',
};
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#0E1B24' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link rel="icon" href="/classic/icon.svg" type="image/svg+xml" />
      </head>
      <body>
        <Providers>
          <Shell>{children}</Shell>
        </Providers>
      </body>
    </html>
  );
}
