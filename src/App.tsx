/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { AnimatePresence } from 'motion/react';
import { MessageCircle } from 'lucide-react';
import { AdminPanel } from './components/AdminPanel';
import { ContactSection } from './components/ContactSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { LoadingScreen } from './components/LoadingScreen';
import { QuoteModal } from './components/QuoteModal';
import { RequestFormSection } from './components/RequestFormSection';
import { ServicesSection } from './components/ServicesSection';
import { COMPANY_INFO } from './config/company';
import { auth } from './services/firebase';
import {
  buildWhatsAppForwardUrl,
  checkIsAuthorizedAdmin,
  getPublicSiteConfig,
} from './services/repairService';
import { ProblemType, PublicSiteConfig } from './types/repair';

const DEFAULT_SITE_CONFIG: PublicSiteConfig = {
  whatsappNumber: COMPANY_INFO.officialWhatsappNumber,
  phoneDisplay: '',
  businessHours: '',
  officialLogoUrl: '',
  updatedAt: null,
};

export default function App() {
  const [activeView, setActiveView] = useState<'public' | 'admin'>('public');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedProblemType, setSelectedProblemType] =
    useState<ProblemType>('tela_quebrada');

  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [quoteInitialService, setQuoteInitialService] = useState<string | undefined>(
    undefined
  );

  const [siteConfig, setSiteConfig] = useState<PublicSiteConfig>(DEFAULT_SITE_CONFIG);
  const [configLoaded, setConfigLoaded] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [minSplashElapsed, setMinSplashElapsed] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAuthorizedAdmin, setIsAuthorizedAdmin] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setMinSplashElapsed(true);
    }, 500);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    let active = true;
    const loadConfig = async () => {
      try {
        const cfg = await getPublicSiteConfig();
        if (active) {
          setSiteConfig({
            ...cfg,
            whatsappNumber: cfg.whatsappNumber || COMPANY_INFO.officialWhatsappNumber,
          });
        }
      } catch (err) {
        console.error('Erro ao carregar configurações da loja:', err);
      } finally {
        if (active) setConfigLoaded(true);
      }
    };
    void loadConfig();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        const allowed = await checkIsAuthorizedAdmin(nextUser);
        setIsAuthorizedAdmin(allowed);
      } else {
        setIsAuthorizedAdmin(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const showLoadingScreen = !(minSplashElapsed && configLoaded && authReady);

  const scrollToSection = useCallback((sectionId: string) => {
    setActiveView('public');
    requestAnimationFrame(() => {
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }, []);

  const handleSelectService = useCallback(
    (categoryName: string, problemType: ProblemType) => {
      setSelectedCategory(categoryName);
      setSelectedProblemType(problemType);
      scrollToSection('solicitar');
    },
    [scrollToSection]
  );

  const handleOpenQuoteModal = useCallback((serviceName?: string) => {
    setQuoteInitialService(serviceName);
    setQuoteModalOpen(true);
  }, []);

  const handleOpenAdmin = useCallback(() => {
    setActiveView('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const effectiveWhatsappNumber =
    siteConfig.whatsappNumber || COMPANY_INFO.officialWhatsappNumber;

  const quickWhatsappUrl = buildWhatsAppForwardUrl(
    effectiveWhatsappNumber,
    "Olá, ONOFRE'S CELL! Gostaria de solicitar atendimento técnico."
  );

  return (
    <ErrorBoundary>
      <AnimatePresence>
        {showLoadingScreen && <LoadingScreen visible={showLoadingScreen} />}
      </AnimatePresence>

      <div className="min-h-screen flex flex-col bg-[#080A0F] text-[#F8FAFC]">
        <Header
          activeView={activeView}
          onNavigateSection={scrollToSection}
          onOpenAdmin={handleOpenAdmin}
          onOpenQuote={() => handleOpenQuoteModal()}
          siteConfig={siteConfig}
        />

        <main className="flex-1">
          {activeView === 'admin' ? (
            <AdminPanel
              authReady={authReady}
              user={user}
              isAuthorizedAdmin={isAuthorizedAdmin}
              siteConfig={siteConfig}
              onSiteConfigUpdated={(next) =>
                setSiteConfig({
                  ...next,
                  whatsappNumber:
                    next.whatsappNumber || COMPANY_INFO.officialWhatsappNumber,
                })
              }
              onBackToPublic={() => scrollToSection('inicio')}
            />
          ) : (
            <>
              <HeroSection
                onNavigateSection={scrollToSection}
                onOpenQuote={() => handleOpenQuoteModal()}
                heroReady={!showLoadingScreen}
              />
              <ServicesSection
                onSelectService={handleSelectService}
                onOpenQuote={() => handleOpenQuoteModal()}
              />
              <RequestFormSection
                selectedCategory={selectedCategory}
                selectedProblemType={selectedProblemType}
                siteConfig={siteConfig}
              />
              <ContactSection
                siteConfig={siteConfig}
                onOpenQuote={() => handleOpenQuoteModal()}
              />
            </>
          )}
        </main>

        <Footer
          onNavigateSection={scrollToSection}
          onOpenAdmin={handleOpenAdmin}
        />

        <QuoteModal
          isOpen={quoteModalOpen}
          onClose={() => setQuoteModalOpen(false)}
          initialServiceType={quoteInitialService}
          whatsappNumber={effectiveWhatsappNumber}
        />

        {activeView === 'public' &&
          (quickWhatsappUrl ? (
            <a
              href={quickWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Falar no WhatsApp oficial"
              title="WhatsApp oficial ONOFRE'S CELL"
              className="fixed bottom-4 right-4 z-30 h-12 w-12 rounded-full bg-emerald-500 text-slate-950 shadow-lg shadow-black/40 hover:bg-emerald-400 active:scale-95 transition-all flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
            >
              <MessageCircle className="w-5 h-5" aria-hidden="true" />
            </a>
          ) : (
            <button
              type="button"
              onClick={() => handleOpenQuoteModal()}
              aria-label="Solicitar orçamento"
              title="Solicitar orçamento"
              className="fixed bottom-4 right-4 z-30 h-12 px-4 rounded-full bg-[#7C3AED] text-white text-xs font-semibold shadow-lg shadow-black/40 hover:bg-[#8B5CF6] active:scale-95 transition-all inline-flex items-center gap-2 cursor-pointer md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6]"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              Orçamento
            </button>
          ))}
      </div>
    </ErrorBoundary>
  );
}
