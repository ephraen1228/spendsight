import './globals.css';
import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { Toaster } from 'sonner';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
});

export const metadata: Metadata = {
  title: 'SpendSight — Personal Finance Dashboard',
  description: 'Track your spending, visualize your finances',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased`}>
        {children}
        <Toaster
          position="top-right"
          duration={3000}
          toastOptions={{
            style: {
              background: 'hsl(222 32% 15%)',
              border: '1px solid hsl(0 0% 100% / 0.08)',
              color: 'hsl(210 20% 98%)',
            },
          }}
        />
      </body>
    </html>
  );
}
