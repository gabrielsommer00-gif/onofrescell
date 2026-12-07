import React, { useState } from 'react';
import { MapPin, Menu, ShieldCheck, X } from 'lucide-react';
import { COMPANY_INFO } from '../config/company';
import { PublicSiteConfig } from '../types/repair';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  activeView: 'public' | 'admin';
  onNavigateSection: (sectionId: string) => void;
  onOpenAdmin: () => void;
  onOpenQuote: () => void;
  siteConfig: PublicSiteConfig;
}

export const Header: React.FC<HeaderProps> = ({
  activeView,
  onNavigateSection,
  onOpenAdmin,
  onOpenQuote,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    onNavigateSection(sectionId);
  };

  const handleAdminClick = () => {
    setMobileMenuOpen(false);
    onOpenAdmin();
  };

  return (
    <header className="sticky top-0 z-40 bg-[#080A0F]/92 backdrop-blur-md border-b border-white/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6 lg:gap-8">
        {/* Zone 1: Official Logo ONOFRE'S CELL in top-left */}
        <a
          href="#inicio"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('inicio');
          }}
          className="inline-flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6] rounded-lg"
          aria-label="ONOFRE'S CELL — Acessórios e Assistência Técnica (Início)"
        >
          <BrandLogo variant="header" />
        </a>

        {/* Zone 2: Single-line navigation links */}
        <nav
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300"
          aria-label="Navegação principal"
        >
          <a
            href="#inicio"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('inicio');
            }}
            className="hover:text-white hover:underline underline-offset-8 decoration-[#8B5CF6] transition-colors whitespace-nowrap shrink-0"
          >
            Início
          </a>
          <a
            href="#servicos"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('servicos');
            }}
            className="hover:text-white hover:underline underline-offset-8 decoration-[#8B5CF6] transition-colors whitespace-nowrap shrink-0"
          >
            Serviços
          </a>
          <a
            href="#solicitar"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('solicitar');
            }}
            className="hover:text-white hover:underline underline-offset-8 decoration-[#8B5CF6] transition-colors whitespace-nowrap shrink-0"
          >
            Solicitar
          </a>
          <a
            href="#contato"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('contato');
            }}
            className="hover:text-white hover:underline underline-offset-8 decoration-[#8B5CF6] transition-colors whitespace-nowrap shrink-0"
          >
            Localização
          </a>
          <button
            type="button"
            onClick={handleAdminClick}
            className={`inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'admin'
                ? 'text-[#22D3EE] underline underline-offset-8 decoration-[#8B5CF6]'
                : 'hover:text-white hover:underline underline-offset-8 decoration-[#8B5CF6]'
            }`}
          >
            <ShieldCheck className="w-4 h-4 shrink-0 text-[#22D3EE]" aria-hidden="true" />
            Painel
          </button>
        </nav>

        {/* Zone 3: Single primary contact CTA (desktop) + Mobile menu trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleNavClick('contato')}
            className="hidden md:inline-flex items-center justify-center px-4 py-2 min-h-[40px] text-xs font-semibold tracking-wide bg-[#7C3AED] text-white rounded-lg hover:bg-[#8B5CF6] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080A0F]"
          >
            Contato
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center min-h-[44px] min-w-[44px] rounded-lg border border-white/10 bg-[#11151D] text-slate-200 hover:text-white hover:border-[#8B5CF6]/50 transition-colors cursor-pointer"
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer with proportional official logo */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#0D1017]">
          <div className="max-w-6xl mx-auto px-4 pt-4 pb-3 flex flex-col items-center text-center gap-1.5 border-b border-white/5">
            <BrandLogo variant="mobileMenu" />
            {COMPANY_INFO.fullAddress && (
              <a
                href={COMPANY_INFO.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Abrir endereço no Google Maps: ${COMPANY_INFO.fullAddress}`}
                className="inline-flex items-center justify-center gap-1.5 px-2 py-1 min-h-[36px] text-[11px] font-normal tracking-wide text-slate-300/85 hover:text-[#22D3EE] transition-colors rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]"
              >
                <MapPin className="w-3.5 h-3.5 text-[#22D3EE] shrink-0" aria-hidden="true" />
                <span className="leading-snug">{COMPANY_INFO.fullAddress}</span>
              </a>
            )}
          </div>
          <nav className="max-w-6xl mx-auto px-4 py-3 flex flex-col gap-1" aria-label="Menu móvel">
            <button
              type="button"
              onClick={() => handleNavClick('inicio')}
              className="w-full text-left px-3 min-h-[44px] rounded-lg text-sm font-medium text-slate-200 hover:bg-white/5 hover:text-white transition-colors"
            >
              Início
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('servicos')}
              className="w-full text-left px-3 min-h-[44px] rounded-lg text-sm font-medium text-slate-200 hover:bg-white/5 hover:text-white transition-colors"
            >
              Nossos Serviços
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('solicitar')}
              className="w-full text-left px-3 min-h-[44px] rounded-lg text-sm font-medium text-slate-200 hover:bg-white/5 hover:text-white transition-colors"
            >
              Solicitar Assistência
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('contato')}
              className="w-full text-left px-3 min-h-[44px] rounded-lg text-sm font-medium text-slate-200 hover:bg-white/5 hover:text-white transition-colors"
            >
              Contato e Endereço
            </button>
            <button
              type="button"
              onClick={handleAdminClick}
              className="w-full text-left px-3 min-h-[44px] rounded-lg text-sm font-medium text-[#22D3EE] hover:bg-white/5 flex items-center gap-2 transition-colors"
            >
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              Painel Administrativo
            </button>
            <div className="pt-2 pb-1 space-y-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenQuote();
                }}
                className="w-full min-h-[46px] px-4 rounded-lg bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] text-white font-bold text-sm hover:brightness-110 transition-all"
              >
                SOLICITAR ORÇAMENTO
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('solicitar')}
                className="w-full min-h-[44px] px-4 rounded-lg border border-white/15 bg-[#11151D] text-slate-200 font-semibold text-sm hover:border-[#8B5CF6]/60 transition-colors"
              >
                SOLICITAR ASSISTÊNCIA
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
