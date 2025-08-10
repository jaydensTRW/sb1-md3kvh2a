export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'employee';
  companyId?: string;
  companyName?: string;
  timezone?: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface Company {
  id: string;
  name: string;
  timezone: string;
  createdAt: string;
}

export interface TimeLog {
  id: string;
  userId: string;
  clockInAt: string;
  clockOutAt: string | null;
  date: string;
  duration: number | null; // in minutes
  location?: string;
  notes?: string;
}

export interface LeaveRequest {
  id: string;
  userId: string;
  startDate: string;
  endDate: string;
  type: 'vacation' | 'sick' | 'personal';
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  approverId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  id: string;
  recipientId: string;
  type: 'clock_reminder' | 'leave_approved' | 'leave_rejected' | 'system';
  message: string;
  readAt: string | null;
  createdAt: string;
}

export interface GmailIntegration {
  id: string;
  userId: string;
  provider: 'gmail';
  tokenEncrypted: string;
  linkedAt: string;
}

export interface CalendarSync {
  id: string;
  userId: string;
  eventId: string;
  calendarProvider: 'google';
  syncedAt: string;
}