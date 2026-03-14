import { OutcomeStatus } from '../types';

export interface ValidationErrors {
  customerName?: string;
  contactPerson?: string;
  location?: string;
  visitDateTime?: string;
  rawNotes?: string;
  outcomeStatus?: string;
  nextFollowUpDate?: string;
}

export function validateVisitForm(data: {
  customerName: string;
  contactPerson: string;
  location: string;
  visitDateTime: string;
  rawNotes: string;
  outcomeStatus: string;
  nextFollowUpDate?: string;
}): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!data.customerName.trim()) {
    errors.customerName = 'Customer name is required';
  } else if (data.customerName.trim().length < 2) {
    errors.customerName = 'Must be at least 2 characters';
  }

  if (!data.contactPerson.trim()) {
    errors.contactPerson = 'Contact person is required';
  }

  if (!data.location.trim()) {
    errors.location = 'Location is required';
  }

  if (!data.visitDateTime) {
    errors.visitDateTime = 'Visit date & time is required';
  } else {
    const d = new Date(data.visitDateTime);
    if (isNaN(d.getTime())) {
      errors.visitDateTime = 'Invalid date format';
    }
  }

  if (!data.rawNotes.trim()) {
    errors.rawNotes = 'Meeting notes are required';
  } else if (data.rawNotes.trim().length < 20) {
    errors.rawNotes = 'Notes must be at least 20 characters';
  }

  if (!data.outcomeStatus) {
    errors.outcomeStatus = 'Outcome status is required';
  }

  // Follow-up date required only when outcome is 'follow-up needed'
  if (data.outcomeStatus === 'follow-up needed') {
    if (!data.nextFollowUpDate) {
      errors.nextFollowUpDate = 'Follow-up date is required for this outcome';
    } else {
      const d = new Date(data.nextFollowUpDate);
      if (isNaN(d.getTime())) {
        errors.nextFollowUpDate = 'Invalid date format';
      } else if (d < new Date()) {
        errors.nextFollowUpDate = 'Follow-up date must be in the future';
      }
    }
  }

  return errors;
}

export function hasErrors(errors: ValidationErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function timeAgo(iso: string): string {
  const now = Date.now();
  const then = new Date(iso).getTime();
  const diff = Math.floor((now - then) / 1000);
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}
