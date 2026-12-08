import type { Metadata } from 'next';
import React from 'react';
import { AppShell } from '@/components/AppShell';
import { LearnerProvider } from '@/components/LearnerProvider';
import './globals.css';

export const metadata: Metadata = {
  title: 'API Universe — Zero-to-Mastery Interactive API Engineering Laboratory',
  description:
    '120 modules, 240+ validated exercises, 12 capstones, 17 isometric diagram families, 7-layer 2.5D architecture explorer, and full multi-protocol backend.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <LearnerProvider>
          <AppShell>{children}</AppShell>
        </LearnerProvider>
      </body>
    </html>
  );
}
