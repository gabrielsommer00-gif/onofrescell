import React from 'react';
import { COMPANY_INFO } from '../config/company';
import { BrandLogo } from './BrandLogo';
import { ScrollReveal } from './ScrollReveal';

interface FooterProps {
  onNavigateSection: (sectionId: string) => void;
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigateSection, onOpenAdmin }) => {
  return (
    <footer className="bg-[#080A0F] py-10 md:py-12">
      <ScrollReveal className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-white/10">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <BrandLogo variant="footer" />
            <div className="space-y-1">
              <p className="font-display text-base font-bold text-white">
                {COMPANY_INFO.brandName}
              </p>
              <p className="text-xs text-[#22D3EE] font-medium">
                Acessórios e Assistência Técnica
              </p>
              <p className="text-xs sm:text-sm text-slate-400">
                {COMPANY_INFO.fullAddress}
              </p>
            </div>
          </div>

          <nav
            className="flex flex-wrap items-center gap-5 text-xs sm:text-sm text-slate-400"
            aria-label="Rodapé"
          >
            <button
              type="button"
              onClick={() => onNavigateSection('inicio')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Início
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('servicos')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Serviços
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('solicitar')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Solicitar Assistência
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('contato')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Localização
            </button>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="hover:text-[#A78BFA] transition-colors cursor-pointer"
            >
              Área Administrativa
            </button>
          </nav>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} {COMPANY_INFO.brandName}. Todos os direitos reservados.</p>
          <p>Plataforma institucional e operacional de assistência técnica.</p>
        </div>
      </ScrollReveal>
    </footer>
  );
};
