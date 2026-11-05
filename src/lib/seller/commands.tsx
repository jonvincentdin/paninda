import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { randomUUID } from 'expo-crypto';
import type { Client } from '@/lib/discovery/data';
import type { Json } from '@/lib/auth/database.types';
import { sellerError } from './validation';
type Pending = {
  id: string;
  actor: string;
  shop: string | null;
  action: string;
  payload: Record<string, Json>;
};
const storageKey = (userId: string) => `paninda.seller.pending.${userId}`;
async function read(userId: string) {
  if (Platform.OS !== 'web')
    return SecureStore.getItemAsync(storageKey(userId));
  const key = Object.keys(window.localStorage)
    .filter((key) => key.startsWith(`${storageKey(userId)}.`))
    .sort()[0];
  return key ? window.localStorage.getItem(key) : null;
}
async function write(
  userId: string,
  value: Pending | null,
  operationId?: string,
) {
  const key = storageKey(userId);
  if (Platform.OS === 'web') {
    if (value)
      window.localStorage.setItem(`${key}.${value.id}`, JSON.stringify(value));
    else window.localStorage.removeItem(`${key}.${operationId}`);
  } else if (value) await SecureStore.setItemAsync(key, JSON.stringify(value));
  else await SecureStore.deleteItemAsync(key);
}
type Commands = {
  blocked: boolean;
  busy: boolean;
  pending: Pending | null;
  error: string;
  message: string;
  version: number;
  run: (
    shop: string | null,
    action: string,
    payload: Record<string, Json>,
  ) => Promise<Json | null>;
  retry: () => void;
};
const Context = createContext<Commands | null>(null);
export function useSellerCommands() {
  const value = useContext(Context);
  if (!value) throw new Error('Seller command provider required');
  return value;
}
export function SellerCommands({
  client,
  userId,
  children,
}: PropsWithChildren<{ client: Client; userId: string }>) {
  const [pending, setPending] = useState<Pending | null>(null),
    [busy, setBusy] = useState(false),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(''),
    [message, setMessage] = useState(''),
    [version, setVersion] = useState(0);
  const active = useRef(true),
    locked = useRef(false);
  useEffect(() => {
    active.current = true;
    void read(userId)
      .then((raw) => {
        if (!active.current) return;
        if (raw) {
          const value = JSON.parse(raw) as Pending;
          if (
            value.actor !== userId ||
            typeof value.id !== 'string' ||
            typeof value.action !== 'string' ||
            typeof value.payload !== 'object'
          )
            throw new Error('Invalid pending command');
          setPending(value);
        }
        setLoading(false);
      })
      .catch(() => {
        if (active.current) {
          setError(
            'Pending changes could not be restored. Enable browser storage or restart the app before editing.',
          );
        }
      });
    return () => {
      active.current = false;
    };
  }, [userId]);
  async function execute(operation: Pending) {
    if (locked.current) return null;
    locked.current = true;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      // Persist before sending: uncertain outcomes can retry the same operation after reload.
      await write(userId, operation);
      if (active.current) setPending(operation);
      const result = await client.rpc('seller_command', {
        p_shop_id: operation.shop as string,
        p_action: operation.action,
        p_payload: operation.payload,
        p_operation_id: operation.id,
        p_expected_actor: operation.actor,
      });
      if (result.error) {
        if (
          /^[0-9A-Z]{5}$/.test(result.error.code) &&
          !['57014', '08006', '08000'].includes(result.error.code)
        ) {
          await write(userId, null, operation.id);
          const next = await read(userId);
          if (active.current) {
            setPending(next ? (JSON.parse(next) as Pending) : null);
            setError(sellerError(result.error.message, result.error.code));
          }
        } else if (active.current)
          setError(
            'The result is not confirmed. Retry this same change before making another edit.',
          );
        return null;
      }
      await write(userId, null, operation.id);
      const next = await read(userId);
      if (active.current) {
        setPending(next ? (JSON.parse(next) as Pending) : null);
        setVersion((v) => v + 1);
        setMessage('Change saved.');
      }
      return active.current ? result.data : null;
    } catch {
      if (active.current)
        setError(
          'The result is not confirmed. Check storage and your connection, then retry the same change.',
        );
      return null;
    } finally {
      locked.current = false;
      if (active.current) setBusy(false);
    }
  }
  async function run(
    shop: string | null,
    action: string,
    payload: Record<string, Json>,
  ) {
    if (loading || pending || locked.current) return null;
    return execute({ id: randomUUID(), actor: userId, shop, action, payload });
  }
  return (
    <Context.Provider
      value={{
        blocked: loading || busy || !!pending,
        busy,
        pending,
        error,
        message,
        version,
        run,
        retry: () => {
          if (pending) void execute(pending);
        },
      }}
    >
      {children}
    </Context.Provider>
  );
}
