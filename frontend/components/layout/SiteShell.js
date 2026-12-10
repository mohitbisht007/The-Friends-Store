import Header from './Header';
import Footer from './Footer';
import CartDrawer from './CartDrawer';

// Wraps every public page (the /admin area has its own layout).
export default function SiteShell({ children }) {
  return (
    <>
      <Header />
      <main id="main" className="min-h-[60vh]">
        {children}
      </main>
      <Footer />
      <CartDrawer />
    </>
  );
}
