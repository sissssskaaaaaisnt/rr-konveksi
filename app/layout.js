import './globals.css';

export const metadata = {
  title: 'RR Konveksi',
  description: 'Custom Order Management System',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}