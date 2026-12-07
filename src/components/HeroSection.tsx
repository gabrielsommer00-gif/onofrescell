import React, { useState } from 'react';
import { ArrowRight, MapPin, Smartphone, Wrench } from 'lucide-react';
import { BENEFIT_ITEMS, COMPANY_INFO } from '../config/company';
import { BrandLogo } from './BrandLogo';
import { ScrollReveal } from './ScrollReveal';
import { TypewriterHeading } from './TypewriterHeading';

interface HeroSectionProps {
  onNavigateSection: (sectionId: string) => void;
  onOpenQuote: () => void;
  heroReady?: boolean;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onNavigateSection,
  onOpenQuote,
  heroReady = true,
}) => {
  const [imageError, setImageError] = useState(false);

  return (
    <section
      id="inicio"
      className="relative overflow-hidden pt-8 pb-14 md:pt-12 md:pb-20 border-b border-white/10"
    >
      {/* Subtle unboxed ambient depth glow behind centered hero logo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[92%] max-w-3xl h-[360px] sm:h-[420px] opacity-80"
        style={{
          background:
            'radial-gradient(ellipse at 50% 42%, rgba(124, 58, 237, 0.16) 0%, rgba(6, 182, 212, 0.08) 46%, rgba(8, 10, 15, 0) 74%)',
        }}
      />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6">
        {/* Centered Hero Protagonist: Official Logo + Typed Headline + CTAs */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-10 md:mb-14">
          <ScrollReveal immediate className="w-full flex flex-col items-center mb-4 sm:mb-5">
            <BrandLogo variant="hero" withSheen />
            {COMPANY_INFO.fullAddress && (
              <a
                href={COMPANY_INFO.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Abrir endereço no Google Maps: ${COMPANY_INFO.fullAddress}`}
                className="mt-2.5 inline-flex items-center justify-center gap-1.5 px-2 py-1.5 min-h-[36px] max-w-full text-center text-[11px] sm:text-xs font-normal tracking-wide text-slate-300/85 hover:text-[#22D3EE] transition-colors rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]"
              >
                <MapPin className="w-3.5 h-3.5 text-[#22D3EE] shrink-0" aria-hidden="true" />
                <span className="leading-snug">{COMPANY_INFO.fullAddress}</span>
              </a>
            )}
          </ScrollReveal>

          <ScrollReveal immediate delayMs={90}>
            <div className="flex items-center justify-center text-xs sm:text-sm mb-3">
              <span className="text-[#22D3EE] font-medium">Acessórios e Assistência Técnica</span>
            </div>
          </ScrollReveal>

          <TypewriterHeading
            as="h1"
            text="SEU CELULAR EM BOAS MÃOS."
            triggerOnMount
            ready={heroReady}
            charDelayMs={38}
            startDelayMs={160}
            className="font-display font-extrabold tracking-tight text-white leading-[1.06] mb-4"
            style={{ fontSize: 'clamp(2.1rem, 4vw, 3.6rem)', textWrap: 'balance' }}
          />

          <ScrollReveal immediate delayMs={180}>
            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl mb-7">
              Assistência técnica especializada para cuidar do seu aparelho com atenção, qualidade e transparência.
            </p>
          </ScrollReveal>

          <ScrollReveal
            immediate
            delayMs={260}
            className="w-full sm:w-auto flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center gap-3"
          >
            <button
              type="button"
              onClick={onOpenQuote}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 min-h-[48px] rounded-lg bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] text-white font-bold text-sm tracking-wide hover:brightness-110 active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap shrink-0 shadow-lg shadow-[#7C3AED]/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080A0F]"
            >
              SOLICITAR ORÇAMENTO
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onNavigateSection('solicitar')}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] rounded-lg bg-[#7C3AED] text-white font-semibold text-sm tracking-wide hover:bg-[#8B5CF6] active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080A0F]"
            >
              SOLICITAR ASSISTÊNCIA
            </button>

            <button
              type="button"
              onClick={() => onNavigateSection('servicos')}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] rounded-lg border border-white/15 bg-[#11151D] text-slate-100 font-semibold text-sm tracking-wide hover:border-[#22D3EE]/60 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]"
            >
              <Wrench className="w-4 h-4 text-[#22D3EE] shrink-0" aria-hidden="true" />
              CONHEÇA NOSSOS SERVIÇOS
            </button>
          </ScrollReveal>
        </div>

        {/* Technical Smartphone Showcase */}
        <ScrollReveal delayMs={120} className="max-w-4xl mx-auto">
          <div className="relative w-full aspect-[16/9] sm:aspect-[21/9] rounded-xl overflow-hidden border border-white/10 bg-[#11151D] flex items-center justify-center">
            {!imageError ? (
              <img
                src={COMPANY_INFO.heroImagePath}
                alt="Composição técnica de smartphone em bancada de precisão"
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-[#11151D] via-[#0B0F17] to-[#080A0F] text-center">
                <Smartphone className="w-14 h-14 text-[#22D3EE] mb-3" aria-hidden="true" />
                <p className="text-sm font-medium text-slate-200">
                  Avaliação técnica de smartphones
                </p>
              </div>
            )}

            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080A0F]/85 via-transparent to-transparent"
              aria-hidden="true"
            />

            <div
              className="pointer-events-none absolute top-3 left-3 w-4 h-4 border-t border-l border-[#8B5CF6]/70"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute top-3 right-3 w-4 h-4 border-t border-r border-[#22D3EE]/70"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute bottom-3 left-3 w-4 h-4 border-b border-l border-[#22D3EE]/70"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute bottom-3 right-3 w-4 h-4 border-b border-r border-[#FB923C]/70"
              aria-hidden="true"
            />

            <div className="absolute bottom-3.5 left-5 right-5 flex items-center justify-between gap-4 text-xs text-slate-200">
              <span className="font-medium">Bancada de diagnóstico técnico</span>
              <span className="text-slate-400">Bairro Barcelona · SCS</span>
            </div>
          </div>
        </ScrollReveal>

        {/* Full-width 4-column Benefits strip */}
        <div className="mt-12 md:mt-14 pt-10 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {BENEFIT_ITEMS.map((item, idx) => (
            <ScrollReveal key={item.index} delayMs={idx * 90} className="space-y-2">
              <div className="flex items-baseline gap-2.5">
                <span className="font-mono text-xs font-semibold text-[#FB923C] tabular-nums">
                  {item.index}.
                </span>
                <h2 className="font-display text-base font-semibold text-white">
                  {item.title}
                </h2>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">
                {item.description}
              </p>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};
