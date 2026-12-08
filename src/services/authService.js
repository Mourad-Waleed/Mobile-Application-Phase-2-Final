import { isSupabaseConfigured, supabase } from './supabase';

function toAppUser(user) {
  if (!user) return null;
  return {
    userId: user.id,
    displayName: user.user_metadata?.full_name || user.email?.split('@')[0] || 'Akeela user',
    email: user.email || '',
    phone: user.user_metadata?.phone || '',
    savedAddress: null,
  };
}

export async function signIn(email, password) {
  if (!isSupabaseConfigured) throw new Error('Supabase is not configured. Add your project URL and publishable key to .env.');
  const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
  if (error) throw error;
  return toAppUser(data.user);
}

export async function signUp({ fullName, email, password }) {
  if (!isSupabaseConfigured) throw new Error('Supabase is not configured. Add your project URL and publishable key to .env.');
  const { data, error } = await supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: { data: { full_name: fullName.trim() } },
  });
  if (error) throw error;
  if (!data.session) {
    return { user: null, needsEmailConfirmation: true };
  }
  return { user: toAppUser(data.user), needsEmailConfirmation: false };
}

export async function getCurrentUser() {
  if (!isSupabaseConfigured) return null;
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  const user = toAppUser(data.session?.user);
  if (!user) return null;

  const { getLocalProfile, cacheProfileLocally, hasPendingSync } = await import('./database');
  const localProfile = await getLocalProfile(user.userId).catch(() => null);
  let profile = localProfile ? { ...user, ...localProfile } : user;
  const hasLocalChanges = await hasPendingSync(`profiles:${user.userId}`).catch(() => false);
  if (hasLocalChanges) return profile;
  try {
    const { data: row, error: profileError } = await supabase
      .from('profiles')
      .select('phone, default_delivery_address, full_name')
      .eq('id', user.userId)
      .maybeSingle();
    if (!profileError && row) {
      profile = {
        ...profile,
        displayName: row.full_name || profile.displayName,
        phone: row.phone || profile.phone || '',
        savedAddress: row.default_delivery_address || profile.savedAddress || null,
      };
      await cacheProfileLocally(profile);
    }
  } catch {
    
  }
  return profile;
}

export function listenToAuthChanges(callback) {
  if (!isSupabaseConfigured) return () => {};
  const { data } = supabase.auth.onAuthStateChange((event, session) => {
    callback(toAppUser(session?.user), event);
  });
  return () => data.subscription.unsubscribe();
}

export async function signOut() {
  if (!isSupabaseConfigured) return;
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export function startAuthRefresh() {
  if (!isSupabaseConfigured) return;
  supabase.auth.startAutoRefresh();
}

export function stopAuthRefresh() {
  if (!isSupabaseConfigured) return;
  supabase.auth.stopAutoRefresh();
}

export async function updateUserProfile(user) {
  if (!user?.userId) throw new Error('Sign in to update your profile.');
  let saved = {
    ...user,
    displayName: String(user.displayName || '').trim(),
    email: String(user.email || '').trim().toLowerCase(),
    phone: String(user.phone || '').trim(),
    savedAddress: user.savedAddress || null,
  };

  const { saveProfileLocally } = await import('./database');
  await saveProfileLocally(saved);

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.auth.updateUser({
        data: { full_name: saved.displayName, phone: saved.phone },
      });
      if (error) throw error;
      saved = { ...saved, email: data.user?.email || saved.email };
      const { syncPending } = await import('./syncService');
      await syncPending();
      return saved;
    } catch (error) {
      
      if (error?.status === 400 || error?.status === 422) throw error;
      return saved;
    }
  }
  return saved;
}
