import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { signInWithPopup, signOut, User } from 'firebase/auth';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Clock,
  Loader2,
  Lock,
  LogIn,
  LogOut,
  MessageCircle,
  RefreshCw,
  Save,
  Search,
  Settings,
  ShieldAlert,
  Smartphone,
} from 'lucide-react';
import { FUTURE_EXPANSION_SLOTS } from '../config/company';
import { BrandLogo } from './BrandLogo';
import { ScrollReveal } from './ScrollReveal';
import { TypewriterHeading } from './TypewriterHeading';
import { auth, googleProvider } from '../services/firebase';
import {
  buildWhatsAppForwardUrl,
  getServiceRequestHistory,
  listServiceRequests,
  savePublicSiteConfig,
  updateServiceRequestWithHistory,
} from '../services/repairService';
import {
  BLUEPRINT_CONSTRAINTS,
  PROBLEM_TYPE_LABELS,
  PublicSiteConfig,
  SERVICE_STATUS_OPTIONS,
  ServiceHistoryEntry,
  ServiceRequestRecord,
  ServiceStatus,
} from '../types/repair';

interface AdminPanelProps {
  authReady: boolean;
  user: User | null;
  isAuthorizedAdmin: boolean;
  siteConfig: PublicSiteConfig;
  onSiteConfigUpdated: (nextConfig: PublicSiteConfig) => void;
  onBackToPublic: () => void;
}

function formatDateTime(date: Date | null): string {
  if (!date) return 'Recente';
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(date);
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  authReady,
  user,
  isAuthorizedAdmin,
  siteConfig,
  onSiteConfigUpdated,
  onBackToPublic,
}) => {
  const [activeTab, setActiveTab] = useState<'requests' | 'config'>('requests');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [requests, setRequests] = useState<ServiceRequestRecord[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [requestsError, setRequestsError] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [editStatus, setEditStatus] = useState<ServiceStatus>('Solicitação recebida');
  const [editTechNotes, setEditTechNotes] = useState('');
  const [historyNote, setHistoryNote] = useState('');
  const [savingUpdate, setSavingUpdate] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const [historyEntries, setHistoryEntries] = useState<ServiceHistoryEntry[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Store configuration state
  const [cfgWhatsapp, setCfgWhatsapp] = useState(siteConfig.whatsappNumber);
  const [cfgPhone, setCfgPhone] = useState(siteConfig.phoneDisplay);
  const [cfgHours, setCfgHours] = useState(siteConfig.businessHours);
  const [cfgLogoUrl, setCfgLogoUrl] = useState(siteConfig.officialLogoUrl);
  const [savingConfig, setSavingConfig] = useState(false);
  const [configFeedback, setConfigFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    setCfgWhatsapp(siteConfig.whatsappNumber);
    setCfgPhone(siteConfig.phoneDisplay);
    setCfgHours(siteConfig.businessHours);
    setCfgLogoUrl(siteConfig.officialLogoUrl);
  }, [siteConfig]);

  const loadRequests = useCallback(async () => {
    if (!user || !isAuthorizedAdmin) return;
    setLoadingRequests(true);
    setRequestsError(null);
    try {
      const items = await listServiceRequests();
      setRequests(items);
      if (items.length > 0 && !selectedId) {
        setSelectedId(items[0].id);
      }
    } catch (err) {
      console.error('Erro ao carregar solicitações:', err);
      setRequestsError('Não foi possível carregar as solicitações do banco de dados.');
    } finally {
      setLoadingRequests(false);
    }
  }, [user, isAuthorizedAdmin, selectedId]);

  useEffect(() => {
    if (authReady && user && isAuthorizedAdmin) {
      void loadRequests();
    }
  }, [authReady, user, isAuthorizedAdmin, loadRequests]);

  const selectedRequest = useMemo(
    () => requests.find((r) => r.id === selectedId) ?? null,
    [requests, selectedId]
  );

  useEffect(() => {
    if (!selectedRequest) {
      setHistoryEntries([]);
      return;
    }
    setEditStatus(selectedRequest.status);
    setEditTechNotes(selectedRequest.technicalNotes);
    setHistoryNote('');
    setSaveFeedback(null);

    let active = true;
    const fetchHistory = async () => {
      setLoadingHistory(true);
      try {
        const items = await getServiceRequestHistory(selectedRequest.id);
        if (active) setHistoryEntries(items);
      } catch (err) {
        console.error('Erro ao carregar histórico:', err);
      } finally {
        if (active) setLoadingHistory(false);
      }
    };
    void fetchHistory();

    return () => {
      active = false;
    };
  }, [selectedRequest]);

  const filteredRequests = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return requests.filter((req) => {
      const matchesStatus = statusFilter === 'ALL' || req.status === statusFilter;
      if (!matchesStatus) return false;
      if (!term) return true;
      return (
        req.protocolCode.toLowerCase().includes(term) ||
        req.customerName.toLowerCase().includes(term) ||
        req.deviceBrand.toLowerCase().includes(term) ||
        req.deviceModel.toLowerCase().includes(term) ||
        req.whatsapp.toLowerCase().includes(term)
      );
    });
  }, [requests, statusFilter, searchTerm]);

  const metrics = useMemo(() => {
    const total = requests.length;
    const pending = requests.filter((r) =>
      ['Solicitação recebida', 'Aguardando avaliação', 'Aguardando aprovação'].includes(r.status)
    ).length;
    const active = requests.filter((r) =>
      ['Em diagnóstico', 'Orçamento enviado', 'Em manutenção'].includes(r.status)
    ).length;
    const finished = requests.filter((r) =>
      ['Concluído', 'Entregue'].includes(r.status)
    ).length;
    return { total, pending, active, finished };
  }, [requests]);

  const handleGoogleLogin = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error('Erro no login administrativo:', err);
      setAuthError('Não foi possível concluir a autenticação com a conta Google.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setRequests([]);
    setSelectedId(null);
  };

  const handleSaveRequestUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRequest) return;
    setSavingUpdate(true);
    setSaveFeedback(null);
    try {
      await updateServiceRequestWithHistory({
        requestId: selectedRequest.id,
        status: editStatus,
        technicalNotes: editTechNotes,
        historyNote,
      });
      await loadRequests();
      const updatedHistory = await getServiceRequestHistory(selectedRequest.id);
      setHistoryEntries(updatedHistory);
      setHistoryNote('');
      setSaveFeedback({
        type: 'success',
        text: 'Atendimento e histórico atualizados no banco de dados.',
      });
    } catch (err) {
      console.error('Erro ao atualizar atendimento:', err);
      setSaveFeedback({
        type: 'error',
        text: 'Falha ao salvar alterações. Verifique suas permissões de administrador.',
      });
    } finally {
      setSavingUpdate(false);
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingConfig(true);
    setConfigFeedback(null);
    try {
      const saved = await savePublicSiteConfig({
        whatsappNumber: cfgWhatsapp,
        phoneDisplay: cfgPhone,
        businessHours: cfgHours,
        officialLogoUrl: cfgLogoUrl,
      });
      onSiteConfigUpdated(saved);
      setConfigFeedback({
        type: 'success',
        text: 'Configurações oficiais da loja salvas e publicadas.',
      });
    } catch (err) {
      setConfigFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erro ao salvar configurações.',
      });
    } finally {
      setSavingConfig(false);
    }
  };

  // Auth initializing state
  if (!authReady) {
    return (
      <section className="py-20 max-w-4xl mx-auto px-4 sm:px-6">
        <div className="bg-[#11151D] border border-white/10 rounded-xl p-10 flex flex-col items-center justify-center gap-3 text-center">
          <Loader2 className="w-6 h-6 text-[#22D3EE] animate-spin" aria-hidden="true" />
          <p className="text-sm text-slate-300">Verificando sessão administrativa...</p>
        </div>
      </section>
    );
  }

  // Unauthenticated Gate
  if (!user) {
    return (
      <section className="py-14 md:py-20 max-w-lg mx-auto px-4 sm:px-6">
        <div className="bg-[#11151D] border border-white/10 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="pb-2 border-b border-white/10">
            <BrandLogo variant="header" />
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#080A0F] border border-white/10 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5 text-[#22D3EE]" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-white">
                Painel Administrativo
              </h1>
              <p className="text-xs text-slate-400">
                Acesso protegido — Equipe ONOFRE'S CELL
              </p>
            </div>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed">
            Para visualizar solicitações de clientes, atualizar status de reparo ou configurar os canais oficiais da loja, faça login com uma conta Google autorizada.
          </p>

          {authError && (
            <div
              role="alert"
              className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 flex items-start gap-2 text-xs text-red-200"
            >
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{authError}</span>
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={authLoading}
              className="w-full min-h-[48px] px-5 py-3 rounded-lg bg-[#7C3AED] text-white font-semibold text-sm hover:bg-[#8B5CF6] disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {authLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  Autenticando...
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" aria-hidden="true" />
                  Entrar com Google
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onBackToPublic}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-lg border border-white/15 bg-[#080A0F] text-sm font-medium text-slate-300 hover:text-white transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Voltar à página pública
            </button>
          </div>
        </div>
      </section>
    );
  }

  // Signed in, but NOT authorized admin
  if (!isAuthorizedAdmin) {
    return (
      <section className="py-14 md:py-20 max-w-lg mx-auto px-4 sm:px-6">
        <div className="bg-[#11151D] border border-red-500/30 rounded-xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-3 text-red-400">
            <ShieldAlert className="w-6 h-6 shrink-0" aria-hidden="true" />
            <h1 className="font-display text-lg font-bold text-white">
              Acesso restrito a administradores
            </h1>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">
            A conta <span className="font-medium text-white">{user.email}</span> não possui permissão administrativa cadastrada para acessar os dados operacionais da ONOFRE'S CELL.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={handleLogout}
              className="flex-1 min-h-[44px] px-4 py-2.5 rounded-lg bg-white/10 text-white text-sm font-medium hover:bg-white/15 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              Sair da conta
            </button>
            <button
              type="button"
              onClick={onBackToPublic}
              className="flex-1 min-h-[44px] px-4 py-2.5 rounded-lg border border-white/15 text-slate-300 text-sm font-medium hover:text-white transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Voltar ao site
            </button>
          </div>
        </div>
      </section>
    );
  }

  // Authorized Admin Workspace
  return (
    <section className="py-8 md:py-12 max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
      {/* Top Workspace Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <p className="text-xs font-medium text-[#22D3EE]">
            Painel Operacional · {user.email}
          </p>
          <TypewriterHeading
            as="h1"
            text="Gestão de Assistência Técnica"
            triggerOnMount
            charDelayMs={28}
            startDelayMs={80}
            className="font-display text-2xl sm:text-3xl font-bold text-white mt-1"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void loadRequests()}
            disabled={loadingRequests}
            className="min-h-[40px] px-3.5 py-2 rounded-lg border border-white/15 bg-[#11151D] text-xs font-medium text-slate-200 hover:border-[#06B6D4]/60 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loadingRequests ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            Atualizar
          </button>

          <button
            type="button"
            onClick={onBackToPublic}
            className="min-h-[40px] px-3.5 py-2 rounded-lg border border-white/15 bg-[#11151D] text-xs font-medium text-slate-200 hover:text-white transition-colors inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Site público
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="min-h-[40px] px-3.5 py-2 rounded-lg border border-red-500/30 bg-red-500/10 text-xs font-medium text-red-200 hover:bg-red-500/20 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            Sair
          </button>
        </div>
      </div>

      {/* Segmented Control Tabs */}
      <div className="inline-flex items-center gap-1 p-1 bg-[#11151D] border border-white/10 rounded-lg">
        <button
          type="button"
          onClick={() => setActiveTab('requests')}
          className={`px-4 py-2 min-h-[40px] rounded-md text-xs sm:text-sm font-medium transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap ${
            activeTab === 'requests'
              ? 'bg-[#7C3AED] text-white font-semibold'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          <ClipboardList className="w-4 h-4 shrink-0" aria-hidden="true" />
          Solicitações ({requests.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('config')}
          className={`px-4 py-2 min-h-[40px] rounded-md text-xs sm:text-sm font-medium transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap ${
            activeTab === 'config'
              ? 'bg-[#7C3AED] text-white font-semibold'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          <Settings className="w-4 h-4 shrink-0" aria-hidden="true" />
          Configurações da Loja
        </button>
      </div>

      {activeTab === 'requests' ? (
        <div className="space-y-6">
          {/* KPI Metrics Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <ScrollReveal immediate delayMs={0} className="bg-[#11151D] border border-white/10 rounded-xl p-4">
              <p className="text-xs text-slate-400">Total de solicitações</p>
              <p className="font-display text-2xl font-bold text-white mt-1 tabular-nums">
                {metrics.total}
              </p>
            </ScrollReveal>
            <ScrollReveal immediate delayMs={70} className="bg-[#11151D] border border-white/10 rounded-xl p-4">
              <p className="text-xs text-slate-400">Aguardando análise</p>
              <p className="font-display text-2xl font-bold text-[#22D3EE] mt-1 tabular-nums">
                {metrics.pending}
              </p>
            </ScrollReveal>
            <ScrollReveal immediate delayMs={140} className="bg-[#11151D] border border-white/10 rounded-xl p-4">
              <p className="text-xs text-slate-400">Em diagnóstico / reparo</p>
              <p className="font-display text-2xl font-bold text-amber-300 mt-1 tabular-nums">
                {metrics.active}
              </p>
            </ScrollReveal>
            <ScrollReveal immediate delayMs={210} className="bg-[#11151D] border border-white/10 rounded-xl p-4">
              <p className="text-xs text-slate-400">Concluídos / entregues</p>
              <p className="font-display text-2xl font-bold text-emerald-400 mt-1 tabular-nums">
                {metrics.finished}
              </p>
            </ScrollReveal>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar por protocolo, cliente, aparelho ou WhatsApp..."
                className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-lg bg-[#11151D] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#8B5CF6]"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filtrar por status"
              className="min-h-[44px] px-3.5 py-2 rounded-lg bg-[#11151D] border border-white/10 text-sm text-white focus:outline-none focus:border-[#8B5CF6]"
            >
              <option value="ALL">Todos os status</option>
              {SERVICE_STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          {requestsError && (
            <div
              role="alert"
              className="rounded-lg border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-200 flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" aria-hidden="true" />
              <span>{requestsError}</span>
            </div>
          )}

          {/* Master-detail queue */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Queue List */}
            <div className="lg:col-span-5 space-y-2.5">
              {loadingRequests && requests.length === 0 ? (
                <div className="bg-[#11151D] border border-white/10 rounded-xl p-8 flex items-center justify-center gap-2 text-sm text-slate-400">
                  <Loader2 className="w-4 h-4 animate-spin text-[#22D3EE]" aria-hidden="true" />
                  Carregando solicitações...
                </div>
              ) : filteredRequests.length === 0 ? (
                <div className="bg-[#11151D] border border-white/10 rounded-xl p-8 text-center space-y-2">
                  <Smartphone className="w-8 h-8 text-slate-500 mx-auto" aria-hidden="true" />
                  <p className="text-sm font-medium text-slate-200">
                    Nenhuma solicitação encontrada
                  </p>
                  <p className="text-xs text-slate-400">
                    As solicitações enviadas pelo formulário aparecerão automaticamente aqui.
                  </p>
                </div>
              ) : (
                filteredRequests.map((req) => {
                  const isSelected = req.id === selectedId;
                  return (
                    <button
                      key={req.id}
                      type="button"
                      onClick={() => setSelectedId(req.id)}
                      className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#161C28] border-[#8B5CF6]'
                          : 'bg-[#11151D] border-white/10 hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="font-mono text-xs font-semibold text-[#22D3EE] tabular-nums">
                          {req.protocolCode}
                        </span>
                        <span className="text-xs text-slate-400 tabular-nums">
                          {formatDateTime(req.createdAt)}
                        </span>
                      </div>
                      <p className="font-display text-sm font-semibold text-white truncate">
                        {req.customerName}
                      </p>
                      <p className="text-xs text-slate-300 mt-0.5 truncate">
                        {req.deviceBrand} {req.deviceModel} · {PROBLEM_TYPE_LABELS[req.problemType]}
                      </p>
                      <p className="text-xs text-slate-400 mt-2 font-medium">
                        Status: <span className="text-slate-200">{req.status}</span>
                      </p>
                    </button>
                  );
                })
              )}
            </div>

            {/* Selected Request Detail */}
            <div className="lg:col-span-7">
              {selectedRequest ? (
                <div className="bg-[#11151D] border border-white/10 rounded-xl p-5 sm:p-6 space-y-6">
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-white/10">
                    <div>
                      <p className="font-mono text-xs text-[#22D3EE] tabular-nums">
                        {selectedRequest.protocolCode}
                      </p>
                      <h2 className="font-display text-xl font-bold text-white mt-1">
                        {selectedRequest.customerName}
                      </h2>
                      <p className="text-xs text-slate-400 mt-1">
                        Registrado em {formatDateTime(selectedRequest.createdAt)}
                      </p>
                    </div>

                    {(() => {
                      const clientDigits = selectedRequest.whatsapp.replace(/\D/g, '');
                      const clientWaUrl = buildWhatsAppForwardUrl(
                        clientDigits.startsWith('55') ? clientDigits : `55${clientDigits}`,
                        `Olá ${selectedRequest.customerName}, aqui é da ONOFRE'S CELL sobre o protocolo ${selectedRequest.protocolCode} (${selectedRequest.deviceBrand} ${selectedRequest.deviceModel}).`
                      );
                      return clientWaUrl ? (
                        <a
                          href={clientWaUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[40px] px-3.5 py-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 text-xs font-semibold hover:bg-emerald-500/20 transition-colors inline-flex items-center gap-1.5"
                        >
                          <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          Contatar cliente
                        </a>
                      ) : null;
                    })()}
                  </div>

                  {/* Customer & Device Data */}
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div>
                      <dt className="text-xs text-slate-400">WhatsApp informado</dt>
                      <dd className="text-slate-100 font-mono tabular-nums mt-0.5">
                        {selectedRequest.whatsapp}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-400">Aparelho</dt>
                      <dd className="text-slate-100 font-medium mt-0.5">
                        {selectedRequest.deviceBrand} {selectedRequest.deviceModel}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-400">Problema selecionado</dt>
                      <dd className="text-slate-100 mt-0.5">
                        {PROBLEM_TYPE_LABELS[selectedRequest.problemType]}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-400">Categoria de card</dt>
                      <dd className="text-slate-100 mt-0.5">
                        {selectedRequest.serviceCategory || 'Não especificada'}
                      </dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="text-xs text-slate-400">Defeito relatado</dt>
                      <dd className="text-slate-200 mt-1 bg-[#080A0F] border border-white/10 rounded-lg p-3 leading-relaxed">
                        {selectedRequest.defectDescription}
                      </dd>
                    </div>
                    {selectedRequest.additionalNotes && (
                      <div className="sm:col-span-2">
                        <dt className="text-xs text-slate-400">Observações do cliente</dt>
                        <dd className="text-slate-300 mt-1 bg-[#080A0F] border border-white/10 rounded-lg p-3 leading-relaxed">
                          {selectedRequest.additionalNotes}
                        </dd>
                      </div>
                    )}
                  </dl>

                  {/* Update Form */}
                  <form
                    onSubmit={handleSaveRequestUpdate}
                    className="pt-5 border-t border-white/10 space-y-4"
                  >
                    <h3 className="font-display text-base font-semibold text-white">
                      Atualização operacional
                    </h3>

                    {saveFeedback && (
                      <div
                        role="status"
                        className={`rounded-lg border p-3 text-xs flex items-center gap-2 ${
                          saveFeedback.type === 'success'
                            ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                            : 'border-red-500/40 bg-red-500/10 text-red-200'
                        }`}
                      >
                        {saveFeedback.type === 'success' ? (
                          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                        ) : (
                          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        )}
                        <span>{saveFeedback.text}</span>
                      </div>
                    )}

                    <div>
                      <label
                        htmlFor="admin-status"
                        className="block text-xs font-medium text-slate-300 mb-1.5"
                      >
                        Status do atendimento
                      </label>
                      <select
                        id="admin-status"
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value as ServiceStatus)}
                        className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-[#080A0F] border border-white/15 text-sm text-white focus:outline-none focus:border-[#8B5CF6]"
                      >
                        {SERVICE_STATUS_OPTIONS.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="admin-tech-notes"
                        className="block text-xs font-medium text-slate-300 mb-1.5"
                      >
                        Observações técnicas internas
                      </label>
                      <textarea
                        id="admin-tech-notes"
                        rows={3}
                        maxLength={BLUEPRINT_CONSTRAINTS.technicalNotes.maxLength}
                        value={editTechNotes}
                        onChange={(e) => setEditTechNotes(e.target.value)}
                        placeholder="Registre achados de bancada, peças verificadas ou observações para a equipe..."
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#080A0F] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#8B5CF6]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="admin-history-note"
                        className="block text-xs font-medium text-slate-300 mb-1.5"
                      >
                        Registro no histórico desta movimentação (opcional)
                      </label>
                      <input
                        id="admin-history-note"
                        type="text"
                        maxLength={BLUEPRINT_CONSTRAINTS.historyNote.maxLength}
                        value={historyNote}
                        onChange={(e) => setHistoryNote(e.target.value)}
                        placeholder="Ex: Diagnóstico concluído e orçamento enviado ao cliente"
                        className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-[#080A0F] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#8B5CF6]"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={savingUpdate}
                      className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#7C3AED] text-white font-semibold text-sm hover:bg-[#8B5CF6] disabled:opacity-60 transition-colors inline-flex items-center gap-2 cursor-pointer"
                    >
                      {savingUpdate ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                          Salvando...
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4" aria-hidden="true" />
                          Salvar atualização
                        </>
                      )}
                    </button>
                  </form>

                  {/* Service History */}
                  <div className="pt-5 border-t border-white/10 space-y-3">
                    <div className="flex items-center gap-2 text-sm font-semibold text-white">
                      <Clock className="w-4 h-4 text-[#22D3EE]" aria-hidden="true" />
                      <h3>Histórico de serviços</h3>
                    </div>

                    {loadingHistory ? (
                      <p className="text-xs text-slate-400">Carregando histórico...</p>
                    ) : historyEntries.length === 0 ? (
                      <p className="text-xs text-slate-400">
                        Nenhuma movimentação técnica registrada ainda após o recebimento inicial.
                      </p>
                    ) : (
                      <ul className="space-y-2.5">
                        {historyEntries.map((entry) => (
                          <li
                            key={entry.id}
                            className="bg-[#080A0F] border border-white/10 rounded-lg p-3 text-xs space-y-1"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-semibold text-[#22D3EE]">
                                {entry.status}
                              </span>
                              <span className="text-slate-400 tabular-nums">
                                {formatDateTime(entry.createdAt)}
                              </span>
                            </div>
                            <p className="text-slate-200">{entry.note}</p>
                            <p className="text-slate-500">Por: {entry.updatedByEmail}</p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              ) : (
                <div className="bg-[#11151D] border border-white/10 rounded-xl p-10 text-center text-sm text-slate-400">
                  Selecione uma solicitação na lista ao lado para visualizar os detalhes e atualizar o andamento.
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Store Configuration & Expansion Tab */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSaveConfig}
            className="lg:col-span-7 bg-[#11151D] border border-white/10 rounded-xl p-6 space-y-5"
          >
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Configurações oficiais de contato e marca
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Os campos abaixo alimentam em tempo real a seção Contato e o botão de encaminhamento pelo WhatsApp após o envio de solicitações.
              </p>
            </div>

            {configFeedback && (
              <div
                role="status"
                className={`rounded-lg border p-3 text-xs flex items-center gap-2 ${
                  configFeedback.type === 'success'
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                    : 'border-red-500/40 bg-red-500/10 text-red-200'
                }`}
              >
                {configFeedback.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>{configFeedback.text}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="cfg-whatsapp"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                WhatsApp comercial oficial (somente dígitos com DDI, ex: 5511999999999)
              </label>
              <input
                id="cfg-whatsapp"
                type="text"
                inputMode="numeric"
                maxLength={20}
                value={cfgWhatsapp}
                onChange={(e) => setCfgWhatsapp(e.target.value)}
                placeholder="Deixe em branco enquanto não estiver definido"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-[#080A0F] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#8B5CF6] font-mono tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="cfg-phone"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Telefone comercial para exibição
              </label>
              <input
                id="cfg-phone"
                type="text"
                maxLength={BLUEPRINT_CONSTRAINTS.siteConfig.phoneDisplayMaxLength}
                value={cfgPhone}
                onChange={(e) => setCfgPhone(e.target.value)}
                placeholder="Ex: (11) 4221-0000"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-[#080A0F] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#8B5CF6]"
              />
            </div>

            <div>
              <label
                htmlFor="cfg-hours"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Horário de funcionamento
              </label>
              <textarea
                id="cfg-hours"
                rows={2}
                maxLength={BLUEPRINT_CONSTRAINTS.siteConfig.businessHoursMaxLength}
                value={cfgHours}
                onChange={(e) => setCfgHours(e.target.value)}
                placeholder="Ex: Segunda a sexta das 9h às 18h · Sábado das 9h às 13h"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#080A0F] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#8B5CF6]"
              />
            </div>

            <div>
              <label
                htmlFor="cfg-logo"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                URL da logo oficial (HTTPS)
              </label>
              <input
                id="cfg-logo"
                type="url"
                maxLength={BLUEPRINT_CONSTRAINTS.siteConfig.officialLogoUrlMaxLength}
                value={cfgLogoUrl}
                onChange={(e) => setCfgLogoUrl(e.target.value)}
                placeholder="https://..."
                className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-[#080A0F] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#8B5CF6]"
              />
            </div>

            <button
              type="submit"
              disabled={savingConfig}
              className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#7C3AED] text-white font-semibold text-sm hover:bg-[#8B5CF6] disabled:opacity-60 transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              {savingConfig ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  Salvando...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" aria-hidden="true" />
                  Salvar configurações
                </>
              )}
            </button>
          </form>

          <div className="lg:col-span-5 bg-[#11151D] border border-white/10 rounded-xl p-6 space-y-4">
            <h3 className="font-display text-base font-semibold text-white">
              Módulos preparados para expansão
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Esta versão inicial prioriza operação institucional e recebimento de solicitações, mantendo a arquitetura pronta para as próximas fases:
            </p>
            <ul className="space-y-3 pt-2 border-t border-white/10">
              {FUTURE_EXPANSION_SLOTS.map((slot) => (
                <li key={slot.title} className="text-xs">
                  <p className="font-semibold text-slate-200">{slot.title}</p>
                  <p className="text-slate-400 mt-0.5">{slot.description}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
};
