'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { VisitorTracker } from '@/components/visitor-tracker';

const LiveChatWidget = dynamic(
  () => import('@/components/live-chat-widget').then((m) => m.LiveChatWidget),
  { ssr: false }
);

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <VisitorTracker />
      <Navbar />
      <div className="flex-1 flex flex-col">{children}</div>
      <Footer />
      <LiveChatWidget />
    </>
  );
}
