export interface MantraConfig {
  id: string;
  label: string;
  sanskritOrHindi?: string;
}

export interface JapEvent {
  eventId: string;
  mantraId: string;
  delta: number;
  timestamp: string;
  synced?: boolean;
}

export interface Sankalp {
  id: string;
  title: string;
  mantra?: string;
  targetCount: number;
  currentCount: number;
  targetDate?: string;
  completed: boolean;
  createdAt: string;
}

export interface Reminder {
  id: string;
  title: string;
  time: string;
  frequency: 'daily' | 'weekdays' | 'weekends' | 'custom';
  enabled: boolean;
  createdAt: string;
}

export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  content: string;
  mood?: string;
  updatedAt: string;
}

export interface Granth {
  id: string;
  title: string;
  titleHindi: string;
  category: string;
  description: string;
  sourceEdition: string;
  availability: 'sample_available' | 'catalog_only';
  status: 'published' | 'draft';
}

export interface Chapter {
  id: string;
  granthId: string;
  number: number;
  title: string;
  titleHindi?: string;
  summary: string;
}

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

export interface AudioItem {
  id: string;
  title: string;
  category: 'Bhajan' | 'Aarti' | 'Mantra' | 'Granth Narration';
  artistOrSource: string;
  durationSeconds: number;
  mode: 'tts_demo' | 'synth_tone';
  ttsText?: string;
  language: 'hi' | 'en' | 'sa';
}

export interface PanchangDay {
  date: string;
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
  memberCount: number;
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
}

export interface QuizAttempt {
  id: string;
  category: string;
  score: number;
  total: number;
  timestamp: string;
}

export interface DemoUser {
  id: string;
  name: string;
  role: 'user' | 'admin';
}
