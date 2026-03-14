import { create } from 'zustand';
import { VisitLog, VisitState, OutcomeStatus } from '../types';
import {
  loadVisits,
  saveVisit,
  saveVisits,
  deleteVisitFromStorage,
} from '../services/storage';
import { syncToBackend } from '../services/syncService';
import { generateSummary } from '../services/aiService';

function uuid(): string {
  return 'xxxx-xxxx-4xxx-yxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

export const useVisitStore = create<VisitState>((set, get) => ({
  visits: [],
  isLoading: false,

  initialize: async () => {
    set({ isLoading: true });
    const visits = await loadVisits();
    set({ visits, isLoading: false });
  },

  addVisit: async (data) => {
    const now = new Date().toISOString();
    const visit: VisitLog = {
      ...data,
      id: uuid(),
      syncStatus: 'draft',
      createdAt: now,
      updatedAt: now,
    };
    await saveVisit(visit);
    set((s) => ({ visits: [visit, ...s.visits] }));
    return visit;
  },

  updateVisit: async (id, updates) => {
    const visits = get().visits;
    const idx = visits.findIndex((v) => v.id === id);
    if (idx < 0) return;
    const updated: VisitLog = {
      ...visits[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    // If meaningful content changed, reset sync status to draft
    const contentFields: (keyof VisitLog)[] = [
      'customerName', 'contactPerson', 'location', 'visitDateTime',
      'rawNotes', 'outcomeStatus', 'nextFollowUpDate',
    ];
    const contentChanged = contentFields.some(
      (f) => updates[f] !== undefined && updates[f] !== visits[idx][f]
    );
    if (contentChanged && !updates.syncStatus) {
      updated.syncStatus = 'draft';
    }
    const next = [...visits];
    next[idx] = updated;
    await saveVisit(updated);
    set({ visits: next });
  },

  deleteVisit: async (id) => {
    await deleteVisitFromStorage(id);
    set((s) => ({ visits: s.visits.filter((v) => v.id !== id) }));
  },

  syncVisit: async (id) => {
    const { visits, updateVisit } = get();
    const visit = visits.find((v) => v.id === id);
    if (!visit) return;
    await updateVisit(id, { syncStatus: 'syncing', syncError: undefined });
    try {
      await syncToBackend({ ...visit, syncStatus: 'syncing' });
      await updateVisit(id, { syncStatus: 'synced' });
    } catch (err: any) {
      await updateVisit(id, {
        syncStatus: 'failed',
        syncError: err?.message ?? 'Sync failed',
      });
    }
  },

  syncAll: async () => {
    const { visits, syncVisit } = get();
    const pending = visits.filter((v) => v.syncStatus === 'draft' || v.syncStatus === 'failed');
    await Promise.all(pending.map((v) => syncVisit(v.id)));
  },

  generateAISummary: async (id, apiKey) => {
    const { visits, updateVisit } = get();
    const visit = visits.find((v) => v.id === id);
    if (!visit) return;
    const summary = await generateSummary(visit, apiKey);
    await updateVisit(id, { aiSummary: summary });
  },
}));
