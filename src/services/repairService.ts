import { User } from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  writeBatch,
} from 'firebase/firestore';
import {
  BLUEPRINT_CONSTRAINTS,
  PROBLEM_TYPE_LABELS,
  ProblemType,
  PublicSiteConfig,
  ServiceHistoryEntry,
  ServiceRequestInput,
  ServiceRequestRecord,
  ServiceStatus,
} from '../types/repair';
import { auth, db, handleFirestoreError, OperationType } from './firebase';

const BOOTSTRAPPED_ADMIN_EMAIL = 'gabrielsommer00@gmail.com';

export type ValidationErrors = Partial<Record<keyof ServiceRequestInput, string>>;

function toDateOrNull(val: unknown): Date | null {
  if (val instanceof Timestamp) {
    return val.toDate();
  }
  return null;
}

export function generateProtocolCode(): string {
  const year = new Date().getFullYear();
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  const randomBytes = new Uint32Array(6);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(randomBytes);
    for (let i = 0; i < 6; i += 1) {
      suffix += chars[randomBytes[i] % chars.length];
    }
  } else {
    for (let i = 0; i < 6; i += 1) {
      suffix += chars[Math.floor(Math.random() * chars.length)];
    }
  }
  return `OC-${year}-${suffix}`;
}

export function sanitizeServiceRequestInput(input: ServiceRequestInput): ServiceRequestInput {
  return {
    customerName: input.customerName.trim().slice(0, BLUEPRINT_CONSTRAINTS.customerName.maxLength),
    whatsapp: input.whatsapp.trim().slice(0, BLUEPRINT_CONSTRAINTS.whatsapp.maxLength),
    deviceBrand: input.deviceBrand.trim().slice(0, BLUEPRINT_CONSTRAINTS.deviceBrand.maxLength),
    deviceModel: input.deviceModel.trim().slice(0, BLUEPRINT_CONSTRAINTS.deviceModel.maxLength),
    problemType: input.problemType,
    serviceCategory: input.serviceCategory
      .trim()
      .slice(0, BLUEPRINT_CONSTRAINTS.serviceCategory.maxLength),
    defectDescription: input.defectDescription
      .trim()
      .slice(0, BLUEPRINT_CONSTRAINTS.defectDescription.maxLength),
    additionalNotes: input.additionalNotes
      .trim()
      .slice(0, BLUEPRINT_CONSTRAINTS.additionalNotes.maxLength),
  };
}

export function validateServiceRequestInput(input: ServiceRequestInput): ValidationErrors {
  const clean = sanitizeServiceRequestInput(input);
  const errors: ValidationErrors = {};

  if (clean.customerName.length < BLUEPRINT_CONSTRAINTS.customerName.minLength) {
    errors.customerName = 'Informe o nome completo (mínimo de 2 caracteres).';
  }

  const digitsOnly = clean.whatsapp.replace(/\D/g, '');
  if (
    !BLUEPRINT_CONSTRAINTS.whatsapp.pattern.test(clean.whatsapp) ||
    digitsOnly.length < 10 ||
    digitsOnly.length > 13
  ) {
    errors.whatsapp = 'Informe um número de WhatsApp válido com DDD (ex: (11) 99999-9999).';
  }

  if (clean.deviceBrand.length < BLUEPRINT_CONSTRAINTS.deviceBrand.minLength) {
    errors.deviceBrand = 'Informe a marca do aparelho.';
  }

  if (clean.deviceModel.length < BLUEPRINT_CONSTRAINTS.deviceModel.minLength) {
    errors.deviceModel = 'Informe o modelo do aparelho.';
  }

  if (!Object.prototype.hasOwnProperty.call(PROBLEM_TYPE_LABELS, clean.problemType)) {
    errors.problemType = 'Selecione o tipo de problema.';
  }

  if (clean.defectDescription.length < BLUEPRINT_CONSTRAINTS.defectDescription.minLength) {
    errors.defectDescription = 'Descreva o defeito apresentado com pelo menos 5 caracteres.';
  }

  return errors;
}

export async function createServiceRequest(
  rawInput: ServiceRequestInput
): Promise<ServiceRequestRecord> {
  const clean = sanitizeServiceRequestInput(rawInput);
  const validationErrors = validateServiceRequestInput(clean);
  if (Object.keys(validationErrors).length > 0) {
    throw new Error('Dados do formulário inválidos. Verifique os campos obrigatórios.');
  }

  const protocolCode = generateProtocolCode();
  const collectionPath = 'serviceRequests';

  try {
    const docRef = await addDoc(collection(db, collectionPath), {
      protocolCode,
      customerName: clean.customerName,
      whatsapp: clean.whatsapp,
      deviceBrand: clean.deviceBrand,
      deviceModel: clean.deviceModel,
      problemType: clean.problemType,
      serviceCategory: clean.serviceCategory,
      defectDescription: clean.defectDescription,
      additionalNotes: clean.additionalNotes,
      status: 'Solicitação recebida' as ServiceStatus,
      technicalNotes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return {
      id: docRef.id,
      protocolCode,
      ...clean,
      status: 'Solicitação recebida',
      technicalNotes: '',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, collectionPath);
  }
}

export async function checkIsAuthorizedAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) {
    return false;
  }
  if (user.email === BOOTSTRAPPED_ADMIN_EMAIL) {
    return true;
  }
  const path = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function listServiceRequests(): Promise<ServiceRequestRecord[]> {
  if (!auth.currentUser?.uid) {
    return [];
  }
  const collectionPath = 'serviceRequests';
  try {
    const q = query(
      collection(db, collectionPath),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((item) => {
      const data = item.data();
      return {
        id: item.id,
        protocolCode: String(data.protocolCode ?? ''),
        customerName: String(data.customerName ?? ''),
        whatsapp: String(data.whatsapp ?? ''),
        deviceBrand: String(data.deviceBrand ?? ''),
        deviceModel: String(data.deviceModel ?? ''),
        problemType: (data.problemType as ProblemType) ?? 'outro',
        serviceCategory: String(data.serviceCategory ?? ''),
        defectDescription: String(data.defectDescription ?? ''),
        additionalNotes: String(data.additionalNotes ?? ''),
        status: (data.status as ServiceStatus) ?? 'Solicitação recebida',
        technicalNotes: String(data.technicalNotes ?? ''),
        createdAt: toDateOrNull(data.createdAt),
        updatedAt: toDateOrNull(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, collectionPath);
  }
}

export async function getServiceRequestHistory(
  requestId: string
): Promise<ServiceHistoryEntry[]> {
  if (!auth.currentUser?.uid || !requestId) {
    return [];
  }
  const collectionPath = `serviceRequests/${requestId}/history`;
  try {
    const q = query(
      collection(db, 'serviceRequests', requestId, 'history'),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((item) => {
      const data = item.data();
      return {
        id: item.id,
        status: (data.status as ServiceStatus) ?? 'Solicitação recebida',
        note: String(data.note ?? ''),
        updatedByUid: String(data.updatedByUid ?? ''),
        updatedByEmail: String(data.updatedByEmail ?? ''),
        createdAt: toDateOrNull(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, collectionPath);
  }
}

export async function updateServiceRequestWithHistory(params: {
  requestId: string;
  status: ServiceStatus;
  technicalNotes: string;
  historyNote: string;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.email) {
    throw new Error('Sessão administrativa necessária para atualizar o atendimento.');
  }

  const sanitizedTechNotes = params.technicalNotes
    .trim()
    .slice(0, BLUEPRINT_CONSTRAINTS.technicalNotes.maxLength);
  const sanitizedHistoryNote = params.historyNote
    .trim()
    .slice(0, BLUEPRINT_CONSTRAINTS.historyNote.maxLength);

  const requestPath = `serviceRequests/${params.requestId}`;

  try {
    const batch = writeBatch(db);
    const requestRef = doc(db, 'serviceRequests', params.requestId);
    const historyRef = doc(collection(db, 'serviceRequests', params.requestId, 'history'));

    batch.update(requestRef, {
      status: params.status,
      technicalNotes: sanitizedTechNotes,
      updatedAt: serverTimestamp(),
    });

    batch.set(historyRef, {
      status: params.status,
      note: sanitizedHistoryNote || `Status atualizado para "${params.status}".`,
      updatedByUid: user.uid,
      updatedByEmail: user.email,
      createdAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, requestPath);
  }
}

export async function getPublicSiteConfig(): Promise<PublicSiteConfig> {
  const path = 'siteConfig/public';
  try {
    const snap = await getDoc(doc(db, 'siteConfig', 'public'));
    if (!snap.exists()) {
      return {
        whatsappNumber: '',
        phoneDisplay: '',
        businessHours: '',
        officialLogoUrl: '',
        updatedAt: null,
      };
    }
    const data = snap.data();
    return {
      whatsappNumber: String(data.whatsappNumber ?? ''),
      phoneDisplay: String(data.phoneDisplay ?? ''),
      businessHours: String(data.businessHours ?? ''),
      officialLogoUrl: String(data.officialLogoUrl ?? ''),
      updatedAt: toDateOrNull(data.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function savePublicSiteConfig(
  input: Omit<PublicSiteConfig, 'updatedAt'>
): Promise<PublicSiteConfig> {
  const whatsappNumber = input.whatsappNumber.replace(/\D/g, '').slice(0, 20);
  if (
    whatsappNumber !== '' &&
    !BLUEPRINT_CONSTRAINTS.siteConfig.whatsappNumberPattern.test(whatsappNumber)
  ) {
    throw new Error(
      'Número de WhatsApp comercial inválido. Informe entre 10 e 15 dígitos (com DDI, ex: 5511999999999).'
    );
  }

  const officialLogoUrl = input.officialLogoUrl
    .trim()
    .slice(0, BLUEPRINT_CONSTRAINTS.siteConfig.officialLogoUrlMaxLength);
  if (officialLogoUrl !== '') {
    try {
      const parsed = new URL(officialLogoUrl);
      if (parsed.protocol !== 'https:') {
        throw new Error('URL inválida');
      }
    } catch {
      throw new Error('A URL da logo oficial deve utilizar protocolo seguro HTTPS.');
    }
  }

  const phoneDisplay = input.phoneDisplay
    .trim()
    .slice(0, BLUEPRINT_CONSTRAINTS.siteConfig.phoneDisplayMaxLength);
  const businessHours = input.businessHours
    .trim()
    .slice(0, BLUEPRINT_CONSTRAINTS.siteConfig.businessHoursMaxLength);

  const path = 'siteConfig/public';
  try {
    await setDoc(doc(db, 'siteConfig', 'public'), {
      whatsappNumber,
      phoneDisplay,
      businessHours,
      officialLogoUrl,
      updatedAt: serverTimestamp(),
    });
    return {
      whatsappNumber,
      phoneDisplay,
      businessHours,
      officialLogoUrl,
      updatedAt: new Date(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function buildFormattedWhatsAppMessage(record: ServiceRequestRecord): string {
  return [
    `Olá, ONOFRE'S CELL! Segue minha solicitação de assistência técnica:`,
    `Protocolo: ${record.protocolCode}`,
    `Cliente: ${record.customerName}`,
    `WhatsApp: ${record.whatsapp}`,
    `Aparelho: ${record.deviceBrand} ${record.deviceModel}`,
    `Tipo de problema: ${PROBLEM_TYPE_LABELS[record.problemType]}`,
    record.serviceCategory ? `Categoria: ${record.serviceCategory}` : null,
    `Descrição: ${record.defectDescription}`,
    record.additionalNotes ? `Observações: ${record.additionalNotes}` : null,
  ]
    .filter(Boolean)
    .join('\n');
}

export function buildWhatsAppForwardUrl(
  officialWhatsappNumber: string,
  messageText: string
): string | null {
  const digits = officialWhatsappNumber.replace(/\D/g, '');
  if (!BLUEPRINT_CONSTRAINTS.siteConfig.whatsappNumberPattern.test(digits) || digits === '') {
    return null;
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(messageText)}`;
}

export interface QuoteRequestPayload {
  customerName: string;
  deviceBrand: string;
  deviceModel: string;
  serviceType: string;
  customService?: string;
  problemDescription: string;
  additionalNotes?: string;
}

export function buildQuoteWhatsAppMessage(payload: QuoteRequestPayload): string {
  const cleanName = payload.customerName.trim();
  const cleanBrand = payload.deviceBrand.trim();
  const cleanModel = payload.deviceModel.trim();
  const cleanCustom = payload.customService?.trim() || '';
  const selectedService =
    cleanCustom &&
    (payload.serviceType === 'Outros reparos' ||
      payload.serviceType === 'Outro problema (descrever abaixo)')
      ? `${payload.serviceType} — ${cleanCustom}`
      : payload.serviceType;
  const cleanDescription = payload.problemDescription.trim();
  const cleanNotes = payload.additionalNotes?.trim() || 'Nenhuma observação adicional.';

  return [
    'SOLICITAÇÃO DE ORÇAMENTO',
    "ONOFRE'S CELL — Assistência Técnica",
    '',
    'Olá! Gostaria de solicitar um orçamento.',
    '',
    'DADOS DO CLIENTE',
    `Nome: ${cleanName}`,
    '',
    'DADOS DO APARELHO',
    `Marca: ${cleanBrand}`,
    `Modelo: ${cleanModel}`,
    '',
    'SERVIÇO SOLICITADO',
    selectedService,
    '',
    'DESCRIÇÃO DO PROBLEMA',
    cleanDescription,
    '',
    'OBSERVAÇÕES',
    cleanNotes,
    '',
    'Aguardo retorno com informações sobre o orçamento e prazo de reparo.',
    '',
    'Obrigado!',
  ].join('\n');
}

export function formatWhatsAppDisplay(digitsRaw: string): string {
  const digits = digitsRaw.replace(/\D/g, '');
  if (digits.length === 13 && digits.startsWith('55')) {
    return `(${digits.slice(2, 4)}) ${digits.slice(4, 9)}-${digits.slice(9)}`;
  }
  if (digits.length === 11) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }
  return digitsRaw;
}
