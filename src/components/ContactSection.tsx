import React from 'react';
import {
  Building2,
  Clock,
  ExternalLink,
  ImagePlus,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { COMPANY_INFO, FUTURE_EXPANSION_SLOTS } from '../config/company';
import {
  buildWhatsAppForwardUrl,
  formatWhatsAppDisplay,
} from '../services/repairService';
import { PublicSiteConfig } from '../types/repair';
import { ScrollReveal } from './ScrollReveal';
import { TypewriterHeading } from './TypewriterHeading';

interface ContactSectionProps {
  siteConfig: PublicSiteConfig;
  onOpenQuote: () => void;
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  siteConfig,
  onOpenQuote,
}) => {
  const effectiveWhatsapp =
    siteConfig.whatsappNumber || COMPANY_INFO.officialWhatsappNumber;
  const directWhatsappUrl = buildWhatsAppForwardUrl(
    effectiveWhatsapp,
    "Olá, ONOFRE'S CELL! Gostaria de informações sobre assistência técnica."
  );

  return (
    <section id="contato" className="py-14 md:py-20 border-b border-white/10 bg-[#0B0E14]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left column: Contact & Address */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              <ScrollReveal>
                <p className="text-xs sm:text-sm font-medium text-[#22D3EE]">
                  Contato e Localização
                </p>
              </ScrollReveal>

              <TypewriterHeading
                as="h2"
                text="Atendimento em São Caetano do Sul"
                charDelayMs={30}
                startDelayMs={80}
                className="font-display font-bold tracking-tight text-white leading-tight"
                style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', textWrap: 'balance' }}
              />

              <ScrollReveal delayMs={100}>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                  Confira o endereço oficial da {COMPANY_INFO.brandName} e os canais de contato disponibilizados conforme configuração da loja.
                </p>
              </ScrollReveal>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Address card */}
              <ScrollReveal delayMs={80} className="sm:col-span-2">
                <div className="bg-[#11151D] border border-white/10 rounded-xl p-5 space-y-3">
                  <div className="flex items-center gap-2.5 text-[#22D3EE]">
                    <MapPin className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <h3 className="font-display text-sm font-semibold text-white">
                      Endereço da assistência técnica
                    </h3>
                  </div>
                  <div className="text-sm text-slate-200 space-y-0.5">
                    <p className="font-semibold text-white">{COMPANY_INFO.brandName}</p>
                    <p>{COMPANY_INFO.addressLine1}</p>
                    <p>{COMPANY_INFO.neighborhood}</p>
                    <p>{COMPANY_INFO.cityState}</p>
                  </div>
                  <div className="pt-2">
                    <a
                      href={COMPANY_INFO.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-[#7C3AED] text-white font-semibold text-xs tracking-wide hover:bg-[#8B5CF6] transition-colors"
                    >
                      ABRIR LOCALIZAÇÃO NO GOOGLE MAPS
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </ScrollReveal>

              {/* WhatsApp */}
              <ScrollReveal delayMs={150}>
                <div className="h-full bg-[#11151D] border border-white/10 rounded-xl p-5 space-y-2.5">
                  <div className="flex items-center gap-2 text-[#22D3EE]">
                    <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <h3 className="font-display text-sm font-semibold text-white">
                      WhatsApp comercial
                    </h3>
                  </div>
                  {directWhatsappUrl ? (
                    <div className="space-y-3">
                      <p className="text-sm text-slate-200 font-mono tabular-nums">
                        {formatWhatsAppDisplay(effectiveWhatsapp)}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <a
                          href={directWhatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 px-3.5 py-2 min-h-[44px] rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 text-xs font-semibold hover:bg-emerald-500/20 transition-colors"
                        >
                          Iniciar conversa
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        </a>
                        <button
                          type="button"
                          onClick={onOpenQuote}
                          className="inline-flex items-center justify-center px-3.5 py-2 min-h-[44px] rounded-lg bg-[#7C3AED] text-white text-xs font-semibold hover:bg-[#8B5CF6] transition-colors cursor-pointer"
                        >
                          SOLICITAR ORÇAMENTO
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-slate-400">
                      Aguardando configuração oficial pelo responsável.
                    </p>
                  )}
                </div>
              </ScrollReveal>

              {/* Telefone */}
              <ScrollReveal delayMs={220}>
                <div className="h-full bg-[#11151D] border border-white/10 rounded-xl p-5 space-y-2.5">
                  <div className="flex items-center gap-2 text-[#22D3EE]">
                    <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <h3 className="font-display text-sm font-semibold text-white">
                      Telefone
                    </h3>
                  </div>
                  {siteConfig.phoneDisplay ? (
                    <a
                      href={`tel:${siteConfig.phoneDisplay.replace(/\D/g, '')}`}
                      className="inline-block text-sm text-slate-200 hover:text-[#22D3EE] font-mono tabular-nums transition-colors"
                    >
                      {siteConfig.phoneDisplay}
                    </a>
                  ) : (
                    <p className="text-sm text-slate-400">
                      Aguardando configuração oficial pelo responsável.
                    </p>
                  )}
                </div>
              </ScrollReveal>

              {/* Horário de funcionamento */}
              <ScrollReveal delayMs={260} className="sm:col-span-2">
                <div className="bg-[#11151D] border border-white/10 rounded-xl p-5 space-y-2.5">
                  <div className="flex items-center gap-2 text-[#22D3EE]">
                    <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <h3 className="font-display text-sm font-semibold text-white">
                      Horário de funcionamento
                    </h3>
                  </div>
                  {siteConfig.businessHours ? (
                    <p className="text-sm text-slate-200 leading-relaxed">
                      {siteConfig.businessHours}
                    </p>
                  ) : (
                    <p className="text-sm text-slate-400">
                      Aguardando configuração oficial pelo responsável.
                    </p>
                  )}
                </div>
              </ScrollReveal>
            </div>
          </div>

          {/* Right column: Prepared institutional gallery & expansion architecture */}
          <ScrollReveal delayMs={160} className="lg:col-span-5 space-y-4">
            <div className="bg-[#11151D] border border-white/10 rounded-xl p-6 space-y-5">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#080A0F] border border-dashed border-[#06B6D4]/40 flex items-center justify-center shrink-0">
                  <ImagePlus className="w-5 h-5 text-[#22D3EE]" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-display text-base font-semibold text-white">
                    Galeria institucional preparada
                  </h3>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    Área reservada para receber fotografias reais da fachada, bancada técnica e equipe da ONOFRE'S CELL, preservando a autenticidade da loja.
                  </p>
                </div>
              </div>

              <div className="border-t border-white/10 pt-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
                  <Building2 className="w-4 h-4 text-[#22D3EE] shrink-0" aria-hidden="true" />
                  <span>Estrutura preparada para evoluções futuras</span>
                </div>
                <ul className="space-y-3">
                  {FUTURE_EXPANSION_SLOTS.map((slot) => (
                    <li
                      key={slot.title}
                      className="text-xs border-b border-white/5 last:border-b-0 pb-2.5 last:pb-0"
                    >
                      <p className="font-medium text-slate-200">{slot.title}</p>
                      <p className="text-slate-400 mt-0.5 leading-relaxed">
                        {slot.description}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
};
