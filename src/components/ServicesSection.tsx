import React, { useState } from 'react';
import {
  ArrowUpRight,
  BatteryCharging,
  Camera,
  Cpu,
  MonitorSmartphone,
  PlugZap,
  SearchCheck,
  Volume2,
  Wrench,
} from 'lucide-react';
import { COMPANY_INFO, SERVICE_CATEGORIES } from '../config/company';
import { ProblemType, ServiceCategoryItem } from '../types/repair';
import { ScrollReveal } from './ScrollReveal';
import { TypewriterHeading } from './TypewriterHeading';

interface ServicesSectionProps {
  onSelectService: (categoryName: string, problemType: ProblemType) => void;
  onOpenQuote: () => void;
}

function renderServiceIcon(iconKey: ServiceCategoryItem['iconKey']) {
  const iconClass = 'w-5 h-5 text-[#22D3EE]';
  switch (iconKey) {
    case 'screen':
      return <MonitorSmartphone className={iconClass} aria-hidden="true" />;
    case 'battery':
      return <BatteryCharging className={iconClass} aria-hidden="true" />;
    case 'charging':
      return <PlugZap className={iconClass} aria-hidden="true" />;
    case 'audio':
      return <Volume2 className={iconClass} aria-hidden="true" />;
    case 'camera':
      return <Camera className={iconClass} aria-hidden="true" />;
    case 'software':
      return <Cpu className={iconClass} aria-hidden="true" />;
    case 'diagnostic':
      return <SearchCheck className={iconClass} aria-hidden="true" />;
    case 'other':
    default:
      return <Wrench className={iconClass} aria-hidden="true" />;
  }
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({
  onSelectService,
  onOpenQuote,
}) => {
  const [hardwareImageError, setHardwareImageError] = useState(false);

  return (
    <section id="servicos" className="py-14 md:py-20 border-b border-white/10 bg-[#0B0E14]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Section Intro + Technical Hardware Context */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center mb-12">
          <div className="lg:col-span-7 space-y-4">
            <ScrollReveal>
              <p className="text-xs sm:text-sm font-medium text-[#22D3EE]">
                Categorias de Atendimento
              </p>
            </ScrollReveal>

            <TypewriterHeading
              as="h2"
              text="Soluções técnicas para os principais defeitos do seu smartphone"
              charDelayMs={26}
              startDelayMs={80}
              className="font-display font-bold tracking-tight text-white leading-tight"
              style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', textWrap: 'balance' }}
            />

            <ScrollReveal delayMs={120}>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                Selecione a categoria mais próxima do problema apresentado pelo aparelho para iniciar sua solicitação. Todos os atendimentos passam por avaliação prévia e confirmação de disponibilidade técnica.
              </p>
            </ScrollReveal>

            <ScrollReveal delayMs={160} className="pt-1">
              <button
                type="button"
                onClick={onOpenQuote}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-lg bg-[#7C3AED] text-white font-semibold text-xs sm:text-sm tracking-wide hover:bg-[#8B5CF6] transition-colors cursor-pointer whitespace-nowrap"
              >
                SOLICITAR ORÇAMENTO
                <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            </ScrollReveal>
          </div>

          <ScrollReveal delayMs={140} className="lg:col-span-5">
            <div className="relative rounded-xl overflow-hidden border border-white/10 bg-[#11151D] aspect-[4/3]">
              {!hardwareImageError ? (
                <img
                  src={COMPANY_INFO.hardwareImagePath}
                  alt="Visão técnica de componentes internos de smartphone"
                  referrerPolicy="no-referrer"
                  onError={() => setHardwareImageError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#11151D]">
                  <Cpu className="w-10 h-10 text-[#22D3EE] mb-2" aria-hidden="true" />
                  <span className="text-xs text-slate-400">Componentes e diagnóstico técnico</span>
                </div>
              )}
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080A0F]/75 via-transparent to-transparent"
                aria-hidden="true"
              />
              <p className="absolute bottom-3 left-4 right-4 text-xs text-slate-300">
                Sujeito à confirmação de disponibilidade de peças e análise em bancada.
              </p>
            </div>
          </ScrollReveal>
        </div>

        {/* 8 Service Cards Grid with staggered reveal */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {SERVICE_CATEGORIES.map((service, idx) => (
            <ScrollReveal
              key={service.id}
              delayMs={(idx % 4) * 85}
              className="flex"
            >
              <article className="w-full flex flex-col justify-between bg-[#11151D] border border-white/10 rounded-xl p-5 hover:border-[#8B5CF6]/60 transition-colors">
                <div>
                  <div className="w-10 h-10 rounded-lg bg-[#080A0F] border border-white/10 flex items-center justify-center mb-4">
                    {renderServiceIcon(service.iconKey)}
                  </div>
                  <h3 className="font-display text-base font-semibold text-white mb-2">
                    {service.name}
                  </h3>
                  <p className="text-sm text-slate-400 leading-relaxed mb-6">
                    {service.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectService(service.name, service.defaultProblemType)}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-lg border border-white/15 bg-[#080A0F] text-xs font-semibold tracking-wide text-slate-100 hover:bg-[#7C3AED] hover:text-white hover:border-[#7C3AED] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6]"
                >
                  SOLICITAR ATENDIMENTO
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </button>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};
