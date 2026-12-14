'use client';
import { MotionConfig } from 'framer-motion';
import { ThemeProvider } from '@/lib/theme';
import { ProgressProvider } from '@/lib/store';
// reducedMotion="user" makes every Framer Motion animation respect the device's reduce-motion setting.
export default function Providers({ children }) {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <ProgressProvider>{children}</ProgressProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
