export type SyncStatus = 'draft' | 'syncing' | 'synced' | 'failed';

export type OutcomeStatus =
  | 'follow-up needed'
  | 'deal closed'
  | 'no interest'
  | 'needs evaluation'
  | 'pending decision';

export interface AISummary {
  meetingSummary: string;
  painPoints: string[];
  actionItems: string[];
  recommendedNextStep: string;
}

export interface VisitLog {
  id: string;
  customerName: string;
  contactPerson: string;
  location: string;
  visitDateTime: string; // ISO string
  rawNotes: string;
  outcomeStatus: OutcomeStatus;
  nextFollowUpDate?: string; // ISO string, required when outcome is 'follow-up needed'
  aiSummary?: AISummary;
  syncStatus: SyncStatus;
  syncError?: string;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  initialize: () => Promise<void>;
}

export interface VisitState {
  visits: VisitLog[];
  isLoading: boolean;
  initialize: () => Promise<void>;
  addVisit: (visit: Omit<VisitLog, 'id' | 'syncStatus' | 'createdAt' | 'updatedAt'>) => Promise<VisitLog>;
  updateVisit: (id: string, updates: Partial<VisitLog>) => Promise<void>;
  deleteVisit: (id: string) => Promise<void>;
  syncVisit: (id: string) => Promise<void>;
  syncAll: () => Promise<void>;
  generateAISummary: (id: string, apiKey: string) => Promise<void>;
}
