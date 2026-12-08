import type { Metadata } from 'next';
import React from 'react';
import { AppShell } from '@/components/AppShell';
import { LearnerProvider } from '@/components/LearnerProvider';
import './globals.css';

export const metadata: Metadata = {
  title: 'Fullstack Universe — Zero-to-Production Frontend & Backend Engineering Lab',
  description:
    '240 modules across 24 Frontend & Backend tracks, 480+ graded exercises, 24 capstones, 37 isometric 2.5D scene families, Testing Universe, and Security Universe.',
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
