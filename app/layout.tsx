import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import '../styles/app.css';
import '../styles/appmobile.css';

export const metadata: Metadata = {
  title: 'Equilibrium',
  icons: { icon: '/asets/favicon-equilibrium.png' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        {children}
        <Script src="https://upload-widget.cloudinary.com/global/all.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
