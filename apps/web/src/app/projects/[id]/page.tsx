import React from 'react';
import { notFound } from 'next/navigation';
import { CAPSTONE_PROJECTS } from '@api-universe/curriculum';
import { CapstoneDetailView } from '@/components/CapstoneDetailView';

export function generateStaticParams() {
  return CAPSTONE_PROJECTS.map((c) => ({ id: c.id }));
}

export default async function CapstonePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const capstone = CAPSTONE_PROJECTS.find((c) => c.id === id);
  if (!capstone) notFound();
  return <CapstoneDetailView capstone={capstone} />;
}
