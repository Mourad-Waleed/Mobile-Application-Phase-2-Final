import { getLocalComplaints, hasPendingSync, saveComplaintLocally } from '../services/database';
import { isSupabaseConfigured } from '../services/supabase';
import { syncPending } from '../services/syncService';

function createComplaintId() {
  return `cmp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export async function submitComplaint({ userId, subject, message, imageUri = null }) {
  if (!userId) throw new Error('Sign in before sending a complaint.');
  const complaint = {
    id: createComplaintId(),
    userId,
    subject: subject.trim(),
    message: message.trim(),
    imageUri,
    status: 'Waiting to sync',
    createdAt: new Date().toISOString(),
  };
  await saveComplaintLocally(complaint);
  if (isSupabaseConfigured) {
    try {
      await syncPending();
      const stillPending = await hasPendingSync(`complaints:${complaint.id}`);
      if (!stillPending) return { ...complaint, status: 'Received' };
    } catch (error) {
      console.warn('Complaint saved locally and will be sent when the connection is available.', error?.code);
    }
  }
  return complaint;
}

export function getMyComplaints(userId) {
  return getLocalComplaints(userId);
}
