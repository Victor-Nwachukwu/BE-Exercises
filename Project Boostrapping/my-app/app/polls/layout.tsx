import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Polls - Polling App',
  description: 'View and participate in polls',
};

export default function PollsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen">
      {children}
    </div>
  );
}