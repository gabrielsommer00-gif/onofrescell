import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  MessageCircle,
  RotateCcw,
  Send,
} from 'lucide-react';
import { COMMON_BRANDS } from '../config/company';
import {
  buildFormattedWhatsAppMessage,
  buildWhatsAppForwardUrl,
  createServiceRequest,
  validateServiceRequestInput,
  ValidationErrors,
} from '../services/repairService';
import {
  BLUEPRINT_CONSTRAINTS,
  PROBLEM_TYPE_LABELS,
  PROBLEM_TYPE_OPTIONS,
  ProblemType,
  PublicSiteConfig,
  ServiceRequestInput,
  ServiceRequestRecord,
} from '../types/repair';
import { ScrollReveal } from './ScrollReveal';
import { TypewriterHeading } from './TypewriterHeading';

interface RequestFormSectionProps {
  selectedCategory: string;
  selectedProblemType: ProblemType;
  siteConfig: PublicSiteConfig;
}

const INITIAL_FORM: ServiceRequestInput = {
  customerName: '',
  whatsapp: '',
  deviceBrand: '',
  deviceModel: '',
  problemType: 'tela_quebrada',
  serviceCategory: '',
  defectDescription: '',
  additionalNotes: '',
};

function formatPhoneInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export const RequestFormSection: React.FC<RequestFormSectionProps> = ({
  selectedCategory,
  selectedProblemType,
  siteConfig,
}) => {
  const [form, setForm] = useState<ServiceRequestInput>({
    ...INITIAL_FORM,
    serviceCategory: selectedCategory,
    problemType: selectedProblemType,
  });
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<ServiceRequestRecord | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      serviceCategory: selectedCategory || prev.serviceCategory,
      problemType: selectedProblemType || prev.problemType,
    }));
  }, [selectedCategory, selectedProblemType]);

  const handleFieldChange = <K extends keyof ServiceRequestInput>(
    field: K,
    value: ServiceRequestInput[K]
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (submitError) setSubmitError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const validationErrors = validateServiceRequestInput(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      const saved = await createServiceRequest(form);
      setSubmittedRecord(saved);
      setErrors({});
    } catch (err) {
      console.error('Erro ao salvar solicitação:', err);
      setSubmitError(
        'Não foi possível registrar sua solicitação no servidor neste momento. Verifique sua conexão e tente novamente.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmittedRecord(null);
    setSubmitError(null);
    setErrors({});
    setCopiedSummary(false);
    setForm({
      ...INITIAL_FORM,
      serviceCategory: '',
      problemType: 'tela_quebrada',
    });
  };

  const handleCopySummary = async () => {
    if (!submittedRecord) return;
    const text = buildFormattedWhatsAppMessage(submittedRecord);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2500);
    } catch {
      setCopiedSummary(false);
    }
  };

  const whatsappUrl = submittedRecord
    ? buildWhatsAppForwardUrl(
        siteConfig.whatsappNumber,
        buildFormattedWhatsAppMessage(submittedRecord)
      )
    : null;

  return (
    <section id="solicitar" className="py-14 md:py-20 border-b border-white/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left column: Process guide */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <ScrollReveal>
                <p className="text-xs sm:text-sm font-medium text-[#22D3EE]">
                  Solicitação de Assistência
                </p>
              </ScrollReveal>
              <TypewriterHeading
                as="h2"
                text="Envie os detalhes do aparelho para avaliação"
                charDelayMs={28}
                startDelayMs={80}
                className="font-display font-bold tracking-tight text-white leading-tight"
                style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', textWrap: 'balance' }}
              />
              <ScrollReveal delayMs={100}>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  Preencha o formulário com a marca, o modelo e a descrição do defeito. Sua solicitação é registrada diretamente em nosso sistema com número de protocolo individual.
                </p>
              </ScrollReveal>
            </div>

            <div className="pt-4 border-t border-white/10 space-y-5">
              <ScrollReveal delayMs={120} className="space-y-1">
                <p className="text-sm font-semibold text-white">
                  <span className="font-mono text-xs text-[#FB923C] mr-1.5">01.</span>
                  Registro da solicitação
                </p>
                <p className="text-sm text-slate-400">
                  Os dados do aparelho e do problema são validados e salvos com código de protocolo.
                </p>
              </ScrollReveal>
              <ScrollReveal delayMs={200} className="space-y-1">
                <p className="text-sm font-semibold text-white">
                  <span className="font-mono text-xs text-[#FB923C] mr-1.5">02.</span>
                  Triagem e disponibilidade
                </p>
                <p className="text-sm text-slate-400">
                  Nossa equipe técnica analisa o relato para confirmar a viabilidade e disponibilidade de atendimento.
                </p>
              </ScrollReveal>
              <ScrollReveal delayMs={280} className="space-y-1">
                <p className="text-sm font-semibold text-white">
                  <span className="font-mono text-xs text-[#FB923C] mr-1.5">03.</span>
                  Orçamento transparente
                </p>
                <p className="text-sm text-slate-400">
                  Nenhum reparo é executado sem a sua confirmação prévia após avaliação técnica.
                </p>
              </ScrollReveal>
            </div>
          </div>

          {/* Right column: Validated form or real persistence confirmation */}
          <ScrollReveal delayMs={140} className="lg:col-span-7">
            <div className="bg-[#11151D] border border-white/10 rounded-xl p-5 sm:p-8">
              {submittedRecord ? (
                <div className="space-y-6" role="status" aria-live="polite">
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="space-y-1">
                      <h3 className="font-display text-xl font-bold text-white">
                        Solicitação registrada com sucesso
                      </h3>
                      <p className="text-sm text-slate-300">
                        Guarde seu número de protocolo para referência no atendimento.
                      </p>
                    </div>
                  </div>

                  <div className="bg-[#080A0F] border border-white/10 rounded-lg p-4 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-xs text-slate-400">Protocolo da solicitação</p>
                      <p className="font-mono text-lg font-semibold text-[#22D3EE] tabular-nums">
                        {submittedRecord.protocolCode}
                      </p>
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="text-xs text-slate-400">Status inicial</p>
                      <p className="text-sm font-medium text-white">
                        {submittedRecord.status}
                      </p>
                    </div>
                  </div>

                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm border-t border-b border-white/10 py-4">
                    <div>
                      <dt className="text-xs text-slate-400">Cliente</dt>
                      <dd className="text-slate-100 font-medium mt-0.5">
                        {submittedRecord.customerName}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-400">WhatsApp para retorno</dt>
                      <dd className="text-slate-100 font-medium mt-0.5 tabular-nums">
                        {submittedRecord.whatsapp}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-400">Aparelho</dt>
                      <dd className="text-slate-100 font-medium mt-0.5">
                        {submittedRecord.deviceBrand} {submittedRecord.deviceModel}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-400">Tipo de problema</dt>
                      <dd className="text-slate-100 font-medium mt-0.5">
                        {PROBLEM_TYPE_LABELS[submittedRecord.problemType]}
                      </dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="text-xs text-slate-400">Descrição do defeito</dt>
                      <dd className="text-slate-200 mt-0.5 leading-relaxed">
                        {submittedRecord.defectDescription}
                      </dd>
                    </div>
                    {submittedRecord.additionalNotes && (
                      <div className="sm:col-span-2">
                        <dt className="text-xs text-slate-400">Observações adicionais</dt>
                        <dd className="text-slate-300 mt-0.5 leading-relaxed">
                          {submittedRecord.additionalNotes}
                        </dd>
                      </div>
                    )}
                  </dl>

                  {whatsappUrl ? (
                    <div className="space-y-3">
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full min-h-[48px] px-5 py-3 rounded-lg bg-emerald-500 text-slate-950 font-semibold text-sm hover:bg-emerald-400 transition-colors inline-flex items-center justify-center gap-2"
                      >
                        <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        Encaminhar solicitação pelo WhatsApp
                      </a>
                    </div>
                  ) : (
                    <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200 space-y-1">
                      <p className="font-medium text-amber-100">
                        Encaminhamento direto via WhatsApp pendente de configuração
                      </p>
                      <p className="text-xs text-amber-200/80 leading-relaxed">
                        O número oficial do WhatsApp comercial ainda está sendo configurado pelo responsável da loja. Sua solicitação já está salva em nossa fila com o protocolo acima.
                      </p>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <button
                      type="button"
                      onClick={handleCopySummary}
                      className="flex-1 min-h-[44px] px-4 py-2.5 rounded-lg border border-white/15 bg-[#080A0F] text-sm font-medium text-slate-200 hover:border-white/30 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {copiedSummary ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                          Resumo copiado
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" aria-hidden="true" />
                          Copiar resumo
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleReset}
                      className="flex-1 min-h-[44px] px-4 py-2.5 rounded-lg border border-white/15 bg-[#080A0F] text-sm font-medium text-slate-200 hover:border-[#06B6D4]/50 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" aria-hidden="true" />
                      Enviar outra solicitação
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  {form.serviceCategory && (
                    <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/10 text-sm">
                      <div>
                        <span className="text-slate-400">Categoria selecionada: </span>
                        <span className="font-medium text-[#22D3EE]">
                          {form.serviceCategory}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleFieldChange('serviceCategory', '')}
                        className="text-xs text-slate-400 hover:text-white underline cursor-pointer shrink-0"
                      >
                        Limpar
                      </button>
                    </div>
                  )}

                  {submitError && (
                    <div
                      role="alert"
                      className="rounded-lg border border-red-500/40 bg-red-500/10 p-3.5 flex items-start gap-2.5 text-sm text-red-200"
                    >
                      <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Nome do cliente */}
                    <div>
                      <label
                        htmlFor="customerName"
                        className="block text-sm font-medium text-slate-200 mb-1.5"
                      >
                        Nome do cliente <span className="text-[#FB923C]">*</span>
                      </label>
                      <input
                        id="customerName"
                        name="customerName"
                        type="text"
                        required
                        maxLength={BLUEPRINT_CONSTRAINTS.customerName.maxLength}
                        value={form.customerName}
                        onChange={(e) => handleFieldChange('customerName', e.target.value)}
                        placeholder="Seu nome completo"
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#080A0F] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6]"
                      />
                      {errors.customerName && (
                        <p className="mt-1.5 text-xs text-red-400 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          {errors.customerName}
                        </p>
                      )}
                    </div>

                    {/* WhatsApp */}
                    <div>
                      <label
                        htmlFor="whatsapp"
                        className="block text-sm font-medium text-slate-200 mb-1.5"
                      >
                        WhatsApp <span className="text-[#FB923C]">*</span>
                      </label>
                      <input
                        id="whatsapp"
                        name="whatsapp"
                        type="tel"
                        inputMode="tel"
                        required
                        maxLength={BLUEPRINT_CONSTRAINTS.whatsapp.maxLength}
                        value={form.whatsapp}
                        onChange={(e) =>
                          handleFieldChange('whatsapp', formatPhoneInput(e.target.value))
                        }
                        placeholder="(11) 99999-9999"
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#080A0F] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6] tabular-nums"
                      />
                      {errors.whatsapp && (
                        <p className="mt-1.5 text-xs text-red-400 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          {errors.whatsapp}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Marca */}
                    <div>
                      <label
                        htmlFor="deviceBrand"
                        className="block text-sm font-medium text-slate-200 mb-1.5"
                      >
                        Marca do celular <span className="text-[#FB923C]">*</span>
                      </label>
                      <input
                        id="deviceBrand"
                        name="deviceBrand"
                        type="text"
                        list="brand-suggestions"
                        required
                        maxLength={BLUEPRINT_CONSTRAINTS.deviceBrand.maxLength}
                        value={form.deviceBrand}
                        onChange={(e) => handleFieldChange('deviceBrand', e.target.value)}
                        placeholder="Ex: Apple, Samsung, Motorola"
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#080A0F] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6]"
                      />
                      <datalist id="brand-suggestions">
                        {COMMON_BRANDS.map((brand) => (
                          <option key={brand} value={brand} />
                        ))}
                      </datalist>
                      {errors.deviceBrand && (
                        <p className="mt-1.5 text-xs text-red-400 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          {errors.deviceBrand}
                        </p>
                      )}
                    </div>

                    {/* Modelo */}
                    <div>
                      <label
                        htmlFor="deviceModel"
                        className="block text-sm font-medium text-slate-200 mb-1.5"
                      >
                        Modelo do aparelho <span className="text-[#FB923C]">*</span>
                      </label>
                      <input
                        id="deviceModel"
                        name="deviceModel"
                        type="text"
                        required
                        maxLength={BLUEPRINT_CONSTRAINTS.deviceModel.maxLength}
                        value={form.deviceModel}
                        onChange={(e) => handleFieldChange('deviceModel', e.target.value)}
                        placeholder="Ex: iPhone 13, Galaxy A54"
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#080A0F] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6]"
                      />
                      {errors.deviceModel && (
                        <p className="mt-1.5 text-xs text-red-400 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          {errors.deviceModel}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Tipo de problema */}
                  <div>
                    <label
                      htmlFor="problemType"
                      className="block text-sm font-medium text-slate-200 mb-1.5"
                    >
                      Tipo de problema <span className="text-[#FB923C]">*</span>
                    </label>
                    <select
                      id="problemType"
                      name="problemType"
                      value={form.problemType}
                      onChange={(e) =>
                        handleFieldChange('problemType', e.target.value as ProblemType)
                      }
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#080A0F] border border-white/15 text-sm text-white focus:outline-none focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6]"
                    >
                      {PROBLEM_TYPE_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    {errors.problemType && (
                      <p className="mt-1.5 text-xs text-red-400 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        {errors.problemType}
                      </p>
                    )}
                  </div>

                  {/* Descrição do defeito */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="defectDescription"
                        className="block text-sm font-medium text-slate-200"
                      >
                        Descrição do defeito <span className="text-[#FB923C]">*</span>
                      </label>
                      <span className="text-xs text-slate-400 tabular-nums">
                        {form.defectDescription.length}/{BLUEPRINT_CONSTRAINTS.defectDescription.maxLength}
                      </span>
                    </div>
                    <textarea
                      id="defectDescription"
                      name="defectDescription"
                      rows={4}
                      required
                      maxLength={BLUEPRINT_CONSTRAINTS.defectDescription.maxLength}
                      value={form.defectDescription}
                      onChange={(e) => handleFieldChange('defectDescription', e.target.value)}
                      placeholder="Descreva o que aconteceu com o aparelho e os sintomas percebidos..."
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#080A0F] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6] resize-y"
                    />
                    {errors.defectDescription && (
                      <p className="mt-1.5 text-xs text-red-400 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        {errors.defectDescription}
                      </p>
                    )}
                  </div>

                  {/* Observações adicionais */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="additionalNotes"
                        className="block text-sm font-medium text-slate-200"
                      >
                        Observações adicionais (opcional)
                      </label>
                      <span className="text-xs text-slate-400 tabular-nums">
                        {form.additionalNotes.length}/{BLUEPRINT_CONSTRAINTS.additionalNotes.maxLength}
                      </span>
                    </div>
                    <textarea
                      id="additionalNotes"
                      name="additionalNotes"
                      rows={2}
                      maxLength={BLUEPRINT_CONSTRAINTS.additionalNotes.maxLength}
                      value={form.additionalNotes}
                      onChange={(e) => handleFieldChange('additionalNotes', e.target.value)}
                      placeholder="Ex: aparelho sofreu contato com umidade, melhor horário para retorno..."
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#080A0F] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6] resize-y"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full min-h-[48px] px-6 py-3 rounded-lg bg-[#7C3AED] text-white font-semibold text-sm tracking-wide hover:bg-[#8B5CF6] disabled:opacity-60 disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6]"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                        REGISTRANDO SOLICITAÇÃO...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                        ENVIAR SOLICITAÇÃO
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
};
