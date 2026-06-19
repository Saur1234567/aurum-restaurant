import type { Metadata } from 'next';
import '@/styles/globals.css';
import { Toaster } from 'react-hot-toast';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import CartDrawer from '@/components/ui/CartDrawer';
import QueryProvider from '@/components/ui/QueryProvider';

export const metadata: Metadata = {
  title: {
    default: 'Aurum Restaurant – Where Taste Meets Elegance',
    template: '%s | Aurum Restaurant',
  },
  description: 'A culinary journey of taste, passion & elegance. Experience the art of fine dining like never before at Aurum Restaurant.',
  keywords: ['fine dining', 'luxury restaurant', 'Aurum', 'reservation', 'Michelin', 'gourmet'],
  openGraph: {
    title: 'Aurum Restaurant – Where Taste Meets Elegance',
    description: 'Experience the art of fine dining like never before.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="bg-dark text-cream antialiased">
        <QueryProvider>
          <Navbar />
          <main>{children}</main>
          <Footer />
          <CartDrawer />
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#111111',
                color: '#F5F0E8',
                border: '1px solid rgba(201,168,76,0.3)',
                fontFamily: 'Montserrat, sans-serif',
                fontSize: '13px',
              },
              success: { iconTheme: { primary: '#C9A84C', secondary: '#0A0A0A' } },
              error: { iconTheme: { primary: '#EF4444', secondary: '#0A0A0A' } },
            }}
          />
        </QueryProvider>
      </body>
    </html>
  );
}
