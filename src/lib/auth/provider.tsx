import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';
import { AppState, Platform } from 'react-native';
import type { Session, SupabaseClient } from '@supabase/supabase-js';
import { getAuthClient } from './client';
import type { Database } from './database.types';

type AuthState = {
  status: 'loading' | 'unconfigured' | 'ready' | 'error';
  session: Session | null;
  client: SupabaseClient<Database> | null;
  retry: () => void;
};
const AuthContext = createContext<AuthState>({
  status: 'unconfigured',
  session: null,
  client: null,
  retry: () => {},
});

export function AuthProvider({ children }: PropsWithChildren) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<Omit<AuthState, 'retry'>>({
    status: 'loading',
    session: null,
    client: null,
  });
  const generation = useRef(0);
  useEffect(() => {
    const current = ++generation.current;
    let disposed = false;
    let events = 0;
    let subscription: { unsubscribe: () => void } | undefined;
    let lifecycle: { remove: () => void } | undefined;
    let client: SupabaseClient<Database> | null = null;
    const active = () => !disposed && current === generation.current;
    const fail = () => {
      if (active()) setState({ status: 'error', session: null, client });
    };
    async function connect() {
      try {
        client = await getAuthClient();
        if (!active()) return;
        if (!client) {
          setState({ status: 'unconfigured', session: null, client: null });
        } else {
          const connected = client;
          setState({ status: 'loading', session: null, client });
          subscription = connected.auth.onAuthStateChange((_event, session) => {
            events++;
            if (active())
              setState({ status: 'ready', session, client: connected });
          }).data.subscription;
          const startingEvents = events;
          void connected.auth
            .getSession()
            .then(({ data, error }) => {
              if (!active() || events !== startingEvents) return;
              if (error) fail();
              else
                setState({
                  status: 'ready',
                  session: data.session,
                  client: connected,
                });
            })
            .catch(fail);
          if (Platform.OS !== 'web') {
            const refresh = (status: string) => {
              if (status === 'active') connected.auth.startAutoRefresh();
              else connected.auth.stopAutoRefresh();
            };
            refresh(AppState.currentState ?? 'unknown');
            lifecycle = AppState.addEventListener('change', refresh);
          }
        }
      } catch {
        fail();
      }
    }
    void connect();
    return () => {
      disposed = true;
      subscription?.unsubscribe();
      lifecycle?.remove();
      if (Platform.OS !== 'web') client?.auth.stopAutoRefresh();
    };
  }, [attempt]);
  return (
    <AuthContext.Provider
      value={{ ...state, retry: () => setAttempt((value) => value + 1) }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
