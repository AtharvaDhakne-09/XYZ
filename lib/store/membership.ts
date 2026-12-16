import fs from 'fs';
import path from 'path';

// ---------------------------------------------------------------------------
// Membership form store: draft (admin editing) vs published (live) versions,
// Google Forms integration settings, and submitted applications.
// Runtime data lives in data/ (gitignored); committed defaults in lib/store/.
// ---------------------------------------------------------------------------

export type QuestionType =
  | 'short'
  | 'long'
  | 'multiple_choice'
  | 'checkboxes'
  | 'dropdown'
  | 'email'
  | 'phone'
  | 'date';

export const QUESTION_TYPES: QuestionType[] = [
  'short',
  'long',
  'multiple_choice',
  'checkboxes',
  'dropdown',
  'email',
  'phone',
  'date',
];

export interface MembershipQuestion {
  id: string;
  label: string;
  type: QuestionType;
  description: string;
  placeholder: string;
  required: boolean;
  enabled: boolean;
  options: string[];
}

export interface MembershipForm {
  title: string;
  description: string;
  confirmationMessage: string;
  open: boolean;
  submitText: string;
  questions: MembershipQuestion[];
}

export interface GoogleIntegrationSettings {
  googleFormId: string;
  googleFormUrl: string;
  lastSyncAt: string | null;
  lastSyncStatus: string;
}

export interface MembershipStoreFile {
  draft: MembershipForm;
  published: MembershipForm;
  integration: GoogleIntegrationSettings;
}

export interface Application {
  id: string;
  submittedAt: string;
  answers: Record<string, string | string[]>;
}

const STORE_DIR = path.join(process.cwd(), 'data');
const MEMBERSHIP_STORE_PATH = path.join(STORE_DIR, 'membership.json');
const APPLICATIONS_STORE_PATH = path.join(STORE_DIR, 'applications.json');
const DEFAULT_PATH = path.join(process.cwd(), 'lib', 'store', 'membership.json');

function ensureDir() {
  if (!fs.existsSync(STORE_DIR)) fs.mkdirSync(STORE_DIR, { recursive: true });
}

function readJson<T>(storePath: string, fallback: () => T): T {
  try {
    if (fs.existsSync(storePath)) return JSON.parse(fs.readFileSync(storePath, 'utf8')) as T;
  } catch {
    console.warn(`Failed to read ${storePath}, falling back to default`);
  }
  return fallback();
}

function writeJson(storePath: string, data: unknown) {
  ensureDir();
  fs.writeFileSync(storePath, JSON.stringify(data, null, 2));
}

function defaultStore(): MembershipStoreFile {
  return JSON.parse(fs.readFileSync(DEFAULT_PATH, 'utf8')) as MembershipStoreFile;
}

export function getMembershipStore(): MembershipStoreFile {
  return readJson<MembershipStoreFile>(MEMBERSHIP_STORE_PATH, defaultStore);
}

export function saveMembershipStore(store: MembershipStoreFile): MembershipStoreFile {
  writeJson(MEMBERSHIP_STORE_PATH, store);
  return store;
}

export function getDraftForm(): MembershipForm {
  return getMembershipStore().draft;
}

export function getPublishedForm(): MembershipForm {
  return getMembershipStore().published;
}

/** Sanitize + normalize an incoming form payload from the admin UI/API. */
export function sanitizeForm(input: unknown): MembershipForm | null {
  if (!input || typeof input !== 'object') return null;
  const f = input as Partial<MembershipForm>;
  if (!Array.isArray(f.questions)) return null;

  const questions: MembershipQuestion[] = f.questions
    .filter((q) => q && typeof q === 'object')
    .map((raw, i) => {
      const q = raw as Partial<MembershipQuestion>;
      const type = QUESTION_TYPES.includes(q.type as QuestionType)
        ? (q.type as QuestionType)
        : 'short';
      const needsOptions = type === 'multiple_choice' || type === 'checkboxes' || type === 'dropdown';
      const options = needsOptions
        ? (Array.isArray(q.options) ? q.options.map((o) => String(o).trim()).filter(Boolean) : [])
        : [];
      const id = String(q.id || '').trim() || `q-${Date.now()}-${i}`;
      return {
        id,
        label: String(q.label || '').trim() || `Question ${i + 1}`,
        type,
        description: String(q.description || ''),
        placeholder: String(q.placeholder || ''),
        required: Boolean(q.required),
        enabled: q.enabled !== false,
        options,
      };
    });

  return {
    title: String(f.title || 'Membership Application').slice(0, 200),
    description: String(f.description || '').slice(0, 2000),
    confirmationMessage: String(f.confirmationMessage || '').slice(0, 1000),
    open: f.open !== false,
    submitText: String(f.submitText || 'Submit Application').slice(0, 80),
    questions,
  };
}

export function saveDraft(form: MembershipForm): MembershipForm {
  const store = getMembershipStore();
  store.draft = form;
  saveMembershipStore(store);
  return form;
}

export function publishDraft(): MembershipForm {
  const store = getMembershipStore();
  store.published = JSON.parse(JSON.stringify(store.draft)) as MembershipForm;
  saveMembershipStore(store);
  return store.published;
}

export function getIntegration(): GoogleIntegrationSettings {
  return getMembershipStore().integration;
}

export function saveIntegration(patch: Partial<GoogleIntegrationSettings>): GoogleIntegrationSettings {
  const store = getMembershipStore();
  store.integration = { ...store.integration, ...patch };
  saveMembershipStore(store);
  return store.integration;
}

// --- Applications (local submissions; admin-only) ---------------------------

export function getApplications(): Application[] {
  return readJson<Application[]>(APPLICATIONS_STORE_PATH, () => []);
}

export function addApplication(answers: Record<string, string | string[]>): Application {
  const apps = getApplications();
  const app: Application = {
    id: Date.now().toString() + Math.random().toString(36).slice(2, 9),
    submittedAt: new Date().toISOString(),
    answers,
  };
  apps.push(app);
  writeJson(APPLICATIONS_STORE_PATH, apps);
  return app;
}

// --- Validation -------------------------------------------------------------

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+]?[\d\s()\-]{7,20}$/;

/**
 * Validate submitted answers against a form. Returns a map of
 * questionId -> error message (empty object = valid).
 */
export function validateAnswers(
  form: MembershipForm,
  answers: Record<string, unknown>
): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const q of form.questions) {
    if (!q.enabled) continue;
    const raw = answers[q.id];
    const isEmpty =
      raw === undefined ||
      raw === null ||
      (typeof raw === 'string' && raw.trim() === '') ||
      (Array.isArray(raw) && raw.length === 0);

    if (isEmpty) {
      if (q.required) errors[q.id] = 'This field is required.';
      continue;
    }

    if (q.type === 'email' && !EMAIL_RE.test(String(raw).trim())) {
      errors[q.id] = 'Please enter a valid email address.';
    } else if (q.type === 'phone' && !PHONE_RE.test(String(raw).trim())) {
      errors[q.id] = 'Please enter a valid phone number.';
    } else if (q.type === 'checkboxes') {
      const vals = Array.isArray(raw) ? raw.map(String) : [String(raw)];
      const invalid = vals.filter((v) => !q.options.includes(v));
      if (invalid.length) errors[q.id] = 'Please choose from the listed options.';
    } else if (q.type === 'multiple_choice' || q.type === 'dropdown') {
      if (!q.options.includes(String(raw))) errors[q.id] = 'Please choose from the listed options.';
    } else if (q.type === 'date') {
      if (Number.isNaN(Date.parse(String(raw)))) errors[q.id] = 'Please enter a valid date.';
    }
  }
  return errors;
}
