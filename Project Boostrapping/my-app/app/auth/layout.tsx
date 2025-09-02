import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Authentication - Polling App',
  description: 'Login, register and manage your profile',
};

export default function AuthLayout({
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