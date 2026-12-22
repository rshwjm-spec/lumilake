import React, { useEffect } from 'react';
import { HashRouter, Routes, Route, useLocation } from 'react-router-dom';
import { ContentProvider } from './context/ContentContext';
import { InquiryProvider } from './context/InquiryContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { InquiryDrawer } from './components/InquiryDrawer';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { LotDetailPage } from './pages/LotDetailPage';
import { GradingPage } from './pages/GradingPage';
import { TermsPage } from './pages/TermsPage';
import { OriginPage } from './pages/OriginPage';
import { ContactPage } from './pages/ContactPage';
import { StudioPage } from './pages/StudioPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const AppShell: React.FC = () => {
  const { pathname } = useLocation();
  const isStudio = pathname.startsWith('/studio');

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F5F0] text-[#1C1B19]">
      <ScrollToTop />
      {!isStudio && <Navbar />}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/catalog" element={<CatalogPage />} />
          <Route path="/catalog/:lotId" element={<LotDetailPage />} />
          <Route path="/grading" element={<GradingPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/origin" element={<OriginPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/studio" element={<StudioPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>
      {!isStudio && <Footer />}
      {!isStudio && <InquiryDrawer />}
    </div>
  );
};

export function App() {
  return (
    <HashRouter>
      <ContentProvider>
        <InquiryProvider>
          <AppShell />
        </InquiryProvider>
      </ContentProvider>
    </HashRouter>
  );
}

export default App;
