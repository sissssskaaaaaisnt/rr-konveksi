import Header from './Header';
import Footer from './Footer';

export default function PublicLayout({ children }) {
  return (
    <div className="relative min-h-screen bg-gradient-to-br from-[#ADD8E6] via-[#d6ecf3] to-white text-slate-900 antialiased">
      <Header />
      <main>{children}</main>
      <Footer />
    </div>
  );
}