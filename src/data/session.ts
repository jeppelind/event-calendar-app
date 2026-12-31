import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';

// Kept in the phone's secure storage only, never in other storage or a log. The key and the shape are
// version 1's, so that people stay signed in after the update.
const key = 'user';

type User = { name: string; email: string; role: number; token: string };

const isUser = (value: unknown): value is User => {
  const { token, role } = (value ?? {}) as Partial<User>;
  return typeof token === 'string' && token !== '' && typeof role === 'number';
};

// Read at once, so that the first request already has the token.
const readUser = (): User | undefined => {
  try {
    const value: unknown = JSON.parse(SecureStore.getItem(key) ?? 'null');
    return isUser(value) ? value : undefined;
  } catch {
    return undefined;
  }
};

const useSession = create<{ user?: User }>(() => ({ user: readUser() }));

/** The signed-in person's name, or nothing when signed out. */
export const useSignedInName = () => useSession(({ user }) => user && (user.name || user.email));

/** The API checks every change too (API spec 6.1). */
export const useIsEditor = () => useSession(({ user }) => user !== undefined && user.role >= 1);

/** Goes with every request, so that editors see their own changes at once (API spec 5.6). */
export const authorization = (): Record<string, string> => {
  const { user } = useSession.getState();
  return user ? { Authorization: `Bearer ${user.token}` } : {};
};

const post = (path: string, options: RequestInit) =>
  fetch(`${process.env.EXPO_PUBLIC_ENDPOINT}${path}`, { method: 'POST', ...options });

export type SignInResult = 'signedIn' | 'wrong' | 'later' | 'offline';

export const signIn = async (email: string, password: string): Promise<SignInResult> => {
  let response: Response;
  try {
    response = await post('/login', {
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
  } catch {
    return 'offline';
  }
  if (response.status === 400) return 'wrong';
  const user: unknown = response.ok ? await response.json().catch(() => null) : null;
  if (!isUser(user)) return 'later';
  useSession.setState({ user });
  try {
    await SecureStore.setItemAsync(key, JSON.stringify(user));
  } catch {
    // The sign-in then lasts until the app is closed.
  }
  return 'signedIn';
};

/** Signs out on the phone also without a connection. */
export const signOut = async () => {
  const headers = authorization();
  useSession.setState({ user: undefined });
  await Promise.allSettled([SecureStore.deleteItemAsync(key), post('/logout', { headers })]);
};
