export interface Verse {
  id: string;
  granthId: string;
  chapterNumber: number;
  verseNumber: string;
  sanskrit?: string;
  transliteration?: string;
  hindiMeaning: string;
  englishMeaning: string;
  verified: boolean;
  status: 'published' | 'draft';
  sourceEdition: string;
}

export interface Chapter {
  id: string;
  granthId: string;
  number: number;
  title: string;
  titleHindi?: string;
  summary: string;
}

export interface Granth {
  id: string;
  title: string;
  titleHindi: string;
  category:
    | 'Bhagavad Gita'
    | 'Ramayana'
    | 'Mahabharata'
    | 'Vedas'
    | 'Upanishads'
    | 'Puranas'
    | 'Ramcharitmanas'
    | 'Radha Krishna Literature'
    | 'Stotra and Mantra'
    | 'Sant Literature';
  description: string;
  sourceEdition: string;
  availability: 'sample_available' | 'catalog_only';
  status: 'published' | 'draft';
}

export interface AudioItem {
  id: string;
  title: string;
  category: 'Bhajan' | 'Aarti' | 'Mantra' | 'Granth Narration';
  artistOrSource: string;
  durationSeconds: number;
  mode: 'tts_demo' | 'synth_tone';
  ttsText?: string;
  language: 'hi' | 'en' | 'sa';
  status: 'published' | 'draft';
}

export interface PanchangDay {
  date: string; // YYYY-MM-DD
  tithi: string;
  nakshatra: string;
  paksha: 'Shukla' | 'Krishna';
  yoga: string;
  karana: string;
  festival?: string;
  festivalDescription?: string;
  isSampleData: true;
}

export interface CollectiveGroup {
  id: string;
  name: string;
  mantra: string;
  description: string;
  totalCount: number;
  memberIds: string[];
  createdAt: string;
}

export interface QuizQuestion {
  id: string;
  category: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  verified: boolean;
  status: 'published' | 'draft';
}

export interface SankalpItem {
  id: string;
  userId: string;
  title: string;
  mantra?: string;
  targetCount: number;
  currentCount: number;
  targetDate?: string;
  completed: boolean;
  createdAt: string;
}

export interface ReminderItem {
  id: string;
  userId: string;
  title: string;
  time: string;
  frequency: 'daily' | 'weekdays' | 'weekends' | 'custom';
  enabled: boolean;
  createdAt: string;
}

export interface JapEventRecord {
  eventId: string;
  userId: string;
  mantraId: string;
  delta: number;
  timestamp: string;
}

export interface BackupRecord {
  userId: string;
  updatedAt: string;
  payload: unknown;
}

export interface AuditLog {
  id: string;
  actorId: string;
  actorRole: string;
  action: string;
  target: string;
  timestamp: string;
}

export interface AiFeedback {
  id: string;
  question: string;
  helpful: boolean;
  note?: string;
  timestamp: string;
}

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  googleId?: string;
  role: 'user' | 'admin';
  createdAt: string;
}

export interface DatabaseSchema {
  users?: UserRecord[];
  granths: Granth[];
  chapters: Chapter[];
  verses: Verse[];
  audio: AudioItem[];
  panchang: PanchangDay[];
  groups: CollectiveGroup[];
  quizzes: QuizQuestion[];
  sankalps: SankalpItem[];
  reminders: ReminderItem[];
  japEvents: JapEventRecord[];
  backups: BackupRecord[];
  auditLogs: AuditLog[];
  aiFeedback: AiFeedback[];
}
