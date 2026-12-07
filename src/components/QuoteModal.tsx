import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Edit3,
  ExternalLink,
  MessageCircle,
  X,
} from 'lucide-react';
import {
  COMMON_BRANDS,
  COMPANY_INFO,
  QUOTE_SERVICE_OPTIONS,
} from '../config/company';
import {
  buildQuoteWhatsAppMessage,
  buildWhatsAppForwardUrl,
  formatWhatsAppDisplay,
} from '../services/repairService';
import { BLUEPRINT_CONSTRAINTS } from '../types/repair';

interface QuoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialServiceType?: string;
  whatsappNumber?: string;
}

interface QuoteFormState {
  customerName: string;
  deviceBrand: string;
  deviceModel: string;
  serviceType: string;
  customService: string;
  problemDescription: string;
  additionalNotes: string;
}

type QuoteErrors = Partial<Record<keyof QuoteFormState, string>>;

const INITIAL_QUOTE_STATE: QuoteFormState = {
  customerName: '',
  deviceBrand: '',
  deviceModel: '',
  serviceType: QUOTE_SERVICE_OPTIONS[0],
  customService: '',
  problemDescription: '',
  additionalNotes: '',
};

export const QuoteModal: React.FC<QuoteModalProps> = ({
  isOpen,
  onClose,
  initialServiceType,
  whatsappNumber = COMPANY_INFO.officialWhatsappNumber,
}) => {
  const [form, setForm] = useState<QuoteFormState>(INITIAL_QUOTE_STATE);
  const [errors, setErrors] = useState<QuoteErrors>({});
  const [preparedMessage, setPreparedMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const waLinkRef = useRef<HTMLAnchorElement | null>(null);
  const firstInputRef = useRef<HTMLInputElement | null>(null);

  const activeWhatsappNumber = whatsappNumber || COMPANY_INFO.officialWhatsappNumber;

  useEffect(() => {
    if (!isOpen) return;

    if (initialServiceType) {
      const matched = QUOTE_SERVICE_OPTIONS.find(
        (opt) => opt.toLowerCase() === initialServiceType.toLowerCase()
      );
      setForm((prev) => ({
        ...prev,
        serviceType: matched ?? 'Outros reparos',
        customService: matched ? '' : initialServiceType,
      }));
    }

    setPreparedMessage(null);
    setErrors({});
    setCopied(false);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      firstInputRef.current?.focus();
    }, 80);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, initialServiceType, onClose]);

  const isCustomServiceSelected =
    form.serviceType === 'Outros reparos' ||
    form.serviceType === 'Outro problema (descrever abaixo)';

  const handleFieldChange = <K extends keyof QuoteFormState>(
    field: K,
    value: QuoteFormState[K]
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validate = (): QuoteErrors => {
    const nextErrors: QuoteErrors = {};
    if (form.customerName.trim().length < 2) {
      nextErrors.customerName = 'Informe seu nome completo (mínimo de 2 caracteres).';
    }
    if (form.deviceBrand.trim().length < 1) {
      nextErrors.deviceBrand = 'Informe a marca do aparelho.';
    }
    if (form.deviceModel.trim().length < 1) {
      nextErrors.deviceModel = 'Informe o modelo do celular.';
    }
    if (!form.serviceType.trim()) {
      nextErrors.serviceType = 'Selecione o tipo de serviço desejado.';
    }
    if (
      form.serviceType === 'Outro problema (descrever abaixo)' &&
      form.customService.trim().length < 3
    ) {
      nextErrors.customService = 'Informe resumidamente qual é o serviço ou problema.';
    }
    if (form.problemDescription.trim().length < 5) {
      nextErrors.problemDescription =
        'Descreva o problema apresentado com pelo menos 5 caracteres.';
    }
    return nextErrors;
  };

  const preparedWhatsappUrl = useMemo(() => {
    if (!preparedMessage) return null;
    return buildWhatsAppForwardUrl(activeWhatsappNumber, preparedMessage);
  }, [activeWhatsappNumber, preparedMessage]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const message = buildQuoteWhatsAppMessage({
      customerName: form.customerName,
      deviceBrand: form.deviceBrand,
      deviceModel: form.deviceModel,
      serviceType: form.serviceType,
      customService: form.customService,
      problemDescription: form.problemDescription,
      additionalNotes: form.additionalNotes,
    });

    const url = buildWhatsAppForwardUrl(activeWhatsappNumber, message);
    setPreparedMessage(message);

    if (url && waLinkRef.current) {
      waLinkRef.current.href = url;
      waLinkRef.current.click();
    }
  };

  const handleCopyMessage = async () => {
    if (!preparedMessage) return;
    try {
      await navigator.clipboard.writeText(preparedMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quote-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="w-full sm:max-w-2xl bg-[#11151D] border border-white/15 rounded-t-2xl sm:rounded-2xl shadow-2xl shadow-black/60 max-h-[92vh] flex flex-col overflow-hidden"
          >
            {/* Hidden anchor for synchronous user-gesture navigation to WhatsApp app / WhatsApp Web */}
            <a
              ref={waLinkRef}
              href={preparedWhatsappUrl ?? COMPANY_INFO.officialWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden"
              aria-hidden="true"
              tabIndex={-1}
            >
              WhatsApp
            </a>

            {/* Modal Header */}
            <div className="px-5 sm:px-6 py-4 border-b border-white/10 flex items-center justify-between gap-4 bg-[#0D1017] shrink-0">
              <div className="space-y-0.5">
                <p className="text-xs font-medium text-[#22D3EE]">
                  Orçamento Direto · WhatsApp {formatWhatsAppDisplay(activeWhatsappNumber)}
                </p>
                <h2
                  id="quote-modal-title"
                  className="font-display text-lg sm:text-xl font-bold text-white"
                >
                  Solicitar Orçamento Técnico
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar formulário de orçamento"
                className="min-h-[44px] min-w-[44px] rounded-xl border border-white/10 bg-[#11151D] text-slate-300 hover:text-white hover:border-white/25 transition-colors flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-5 sm:p-6 overflow-y-auto">
              {preparedMessage && preparedWhatsappUrl ? (
                <div className="space-y-5" role="status" aria-live="polite">
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="space-y-1">
                      <h3 className="font-display text-lg font-bold text-white">
                        Mensagem pronta para envio no WhatsApp
                      </h3>
                      <p className="text-sm text-slate-300 leading-relaxed">
                        Caso o WhatsApp não tenha aberto automaticamente no seu dispositivo, clique no botão abaixo para abrir a conversa com todas as informações já preenchidas.
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#080A0F] border border-white/10 p-4">
                    <p className="text-xs font-medium text-[#22D3EE] mb-2">
                      Prévia da mensagem gerada
                    </p>
                    <pre className="text-xs sm:text-sm text-slate-200 whitespace-pre-wrap font-sans leading-relaxed">
                      {preparedMessage}
                    </pre>
                  </div>

                  <div className="space-y-3">
                    <a
                      href={preparedWhatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full min-h-[50px] px-5 py-3.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-sm tracking-wide hover:bg-emerald-400 transition-colors inline-flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
                    >
                      <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                      ABRIR WHATSAPP DA ONOFRE'S CELL
                      <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </a>

                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <button
                        type="button"
                        onClick={handleCopyMessage}
                        className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl border border-white/15 bg-[#080A0F] text-xs sm:text-sm font-medium text-slate-200 hover:border-white/30 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        {copied ? (
                          <>
                            <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                            Mensagem copiada
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" aria-hidden="true" />
                            Copiar mensagem
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setPreparedMessage(null)}
                        className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl border border-white/15 bg-[#080A0F] text-xs sm:text-sm font-medium text-slate-200 hover:border-[#8B5CF6]/60 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" aria-hidden="true" />
                        Editar informações
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    Preencha os dados do aparelho para gerar uma solicitação organizada. Os valores e prazos de reparo são informados após análise técnica.
                  </p>

                  {/* Nome do cliente */}
                  <div>
                    <label
                      htmlFor="quote-customer-name"
                      className="block text-sm font-medium text-slate-200 mb-1.5"
                    >
                      Nome do cliente <span className="text-[#FB923C]">*</span>
                    </label>
                    <input
                      ref={firstInputRef}
                      id="quote-customer-name"
                      type="text"
                      required
                      maxLength={BLUEPRINT_CONSTRAINTS.customerName.maxLength}
                      value={form.customerName}
                      onChange={(e) => handleFieldChange('customerName', e.target.value)}
                      placeholder="Seu nome completo"
                      className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#080A0F] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6]"
                    />
                    {errors.customerName && (
                      <p className="mt-1.5 text-xs text-red-400 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        {errors.customerName}
                      </p>
                    )}
                  </div>

                  {/* Marca & Modelo */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="quote-brand"
                        className="block text-sm font-medium text-slate-200 mb-1.5"
                      >
                        Marca do aparelho <span className="text-[#FB923C]">*</span>
                      </label>
                      <input
                        id="quote-brand"
                        type="text"
                        list="quote-brand-list"
                        required
                        maxLength={BLUEPRINT_CONSTRAINTS.deviceBrand.maxLength}
                        value={form.deviceBrand}
                        onChange={(e) => handleFieldChange('deviceBrand', e.target.value)}
                        placeholder="Ex: Apple, Samsung, Motorola"
                        className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#080A0F] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6]"
                      />
                      <datalist id="quote-brand-list">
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

                    <div>
                      <label
                        htmlFor="quote-model"
                        className="block text-sm font-medium text-slate-200 mb-1.5"
                      >
                        Modelo do celular <span className="text-[#FB923C]">*</span>
                      </label>
                      <input
                        id="quote-model"
                        type="text"
                        required
                        maxLength={BLUEPRINT_CONSTRAINTS.deviceModel.maxLength}
                        value={form.deviceModel}
                        onChange={(e) => handleFieldChange('deviceModel', e.target.value)}
                        placeholder="Ex: iPhone 14, Galaxy S23"
                        className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#080A0F] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6]"
                      />
                      {errors.deviceModel && (
                        <p className="mt-1.5 text-xs text-red-400 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          {errors.deviceModel}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Tipo de serviço desejado */}
                  <div>
                    <label
                      htmlFor="quote-service-type"
                      className="block text-sm font-medium text-slate-200 mb-1.5"
                    >
                      Tipo de serviço desejado <span className="text-[#FB923C]">*</span>
                    </label>
                    <select
                      id="quote-service-type"
                      value={form.serviceType}
                      onChange={(e) => handleFieldChange('serviceType', e.target.value)}
                      className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#080A0F] border border-white/15 text-sm text-white focus:outline-none focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6]"
                    >
                      {QUOTE_SERVICE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                    {errors.serviceType && (
                      <p className="mt-1.5 text-xs text-red-400 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        {errors.serviceType}
                      </p>
                    )}
                  </div>

                  {/* Campo livre para problema não listado */}
                  {isCustomServiceSelected && (
                    <div>
                      <label
                        htmlFor="quote-custom-service"
                        className="block text-sm font-medium text-slate-200 mb-1.5"
                      >
                        Qual serviço ou problema específico?{' '}
                        {form.serviceType === 'Outro problema (descrever abaixo)' && (
                          <span className="text-[#FB923C]">*</span>
                        )}
                      </label>
                      <input
                        id="quote-custom-service"
                        type="text"
                        maxLength={100}
                        value={form.customService}
                        onChange={(e) => handleFieldChange('customService', e.target.value)}
                        placeholder="Ex: Botão power afundado, troca da tampa traseira..."
                        className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#080A0F] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#22D3EE] focus:ring-1 focus:ring-[#22D3EE]"
                      />
                      {errors.customService && (
                        <p className="mt-1.5 text-xs text-red-400 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          {errors.customService}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Descrição do problema apresentado */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="quote-description"
                        className="block text-sm font-medium text-slate-200"
                      >
                        Descrição do problema apresentado <span className="text-[#FB923C]">*</span>
                      </label>
                      <span className="text-xs text-slate-400 tabular-nums">
                        {form.problemDescription.length}/
                        {BLUEPRINT_CONSTRAINTS.defectDescription.maxLength}
                      </span>
                    </div>
                    <textarea
                      id="quote-description"
                      rows={3}
                      required
                      maxLength={BLUEPRINT_CONSTRAINTS.defectDescription.maxLength}
                      value={form.problemDescription}
                      onChange={(e) => handleFieldChange('problemDescription', e.target.value)}
                      placeholder="Explique o que está acontecendo com o aparelho..."
                      className="w-full px-4 py-2.5 rounded-xl bg-[#080A0F] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6] resize-y"
                    />
                    {errors.problemDescription && (
                      <p className="mt-1.5 text-xs text-red-400 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        {errors.problemDescription}
                      </p>
                    )}
                  </div>

                  {/* Observações adicionais */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="quote-notes"
                        className="block text-sm font-medium text-slate-200"
                      >
                        Observações adicionais (opcional)
                      </label>
                      <span className="text-xs text-slate-400 tabular-nums">
                        {form.additionalNotes.length}/
                        {BLUEPRINT_CONSTRAINTS.additionalNotes.maxLength}
                      </span>
                    </div>
                    <textarea
                      id="quote-notes"
                      rows={2}
                      maxLength={BLUEPRINT_CONSTRAINTS.additionalNotes.maxLength}
                      value={form.additionalNotes}
                      onChange={(e) => handleFieldChange('additionalNotes', e.target.value)}
                      placeholder="Ex: aparelho caiu na água, urgência no contato..."
                      className="w-full px-4 py-2.5 rounded-xl bg-[#080A0F] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#8B5CF6] focus:ring-1 focus:ring-[#8B5CF6] resize-y"
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="w-full min-h-[50px] px-6 py-3.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-sm tracking-wide hover:bg-emerald-400 active:scale-[0.99] transition-all inline-flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
                    >
                      <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                      ENVIAR ORÇAMENTO PELO WHATSAPP
                    </button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
