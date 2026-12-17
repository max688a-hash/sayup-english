import { useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    let eventVersion = 0;
    let subscription: { unsubscribe: () => void } | undefined;
    setError(false);
    try {
      const { data } = supabase.auth.onAuthStateChange((_e, s) => {
        if (!active) return;
        eventVersion += 1;
        setError(false);
        setUser(s?.user ?? null);
        setReady(true);
      });
      subscription = data.subscription;
      const versionAtRead = eventVersion;
      void supabase.auth.getSession().then(({ data: d, error: sessionError }) => {
        if (!active || eventVersion !== versionAtRead) return;
        if (sessionError) { setError(true); return; }
        setError(false);
        setUser(d.session?.user ?? null);
        setReady(true);
      }).catch(() => {
        if (active && eventVersion === versionAtRead) setError(true);
      });
    } catch {
      if (active && eventVersion === 0) setError(true);
    }
    return () => { active = false; subscription?.unsubscribe(); };
  }, [attempt]);
  const retry = () => { setReady(false); setError(false); setAttempt(n => n + 1); };
  return { user, ready, error, retry };
}

export async function saveProgress(userId: string, key: string) {
  await supabase.from('learning_progress').upsert({ user_id: userId, item_key: key }, { onConflict: 'user_id,item_key', ignoreDuplicates: true });
}
