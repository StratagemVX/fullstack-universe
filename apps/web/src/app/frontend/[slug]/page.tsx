import React from 'react';
import { notFound } from 'next/navigation';
import { getModuleBySlug, getModulesByPath } from '@api-universe/curriculum';
import { ModuleDetailView } from '@/components/ModuleDetailView';

export function generateStaticParams() {
  return getModulesByPath('frontend').map((m) => ({ slug: m.slug }));
}

export default async function FrontendModulePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const mod = getModuleBySlug(slug);
  if (!mod) notFound();
  return <ModuleDetailView module={mod} />;
}
