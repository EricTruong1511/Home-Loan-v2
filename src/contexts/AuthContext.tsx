import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut as firebaseSignOut, User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../lib/firebase';

export type WorkspaceRole =
  | 'customer'
  | 'broker'
  | 'banker'
  | 'credit_officer'
  | 'settlements'
  | 'admin';

export const ROLE_LABELS: Record<WorkspaceRole, string> = {
  customer: 'Customer',
  broker: 'Broker',
  banker: 'Banker',
  credit_officer: 'Credit Officer',
  settlements: 'Settlements',
  admin: 'Admin',
};

const BOOTSTRAPPED_ADMIN_EMAIL = 'truonghung1511@gmail.com';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  role: WorkspaceRole;
  displayName: string;
  isAdmin: boolean;
  isStaff: boolean;
  isCreditOrAdmin: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  authError: string | null;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function sanitizeDisplayName(raw: string | null | undefined, fallback = 'Eric Home User'): string {
  const cleaned = (raw ?? '').trim().slice(0, 120);
  return cleaned.length > 0 ? cleaned : fallback;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [role, setRole] = useState<WorkspaceRole>('customer');
  const [displayName, setDisplayName] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setRole('customer');
        setDisplayName('');
        setAuthReady(true);
        return;
      }

      const safeName = sanitizeDisplayName(nextUser.displayName, nextUser.email?.split('@')[0]);
      setDisplayName(safeName);

      // Ensure public profile and isolated private PII doc exist
      try {
        const profileRef = doc(db, 'users', nextUser.uid);
        const snap = await getDoc(profileRef);

        if (snap.exists()) {
          const data = snap.data() as { role?: WorkspaceRole; displayName?: string };
          const storedRole: WorkspaceRole = data.role ?? 'customer';
          const isBootAdmin =
            nextUser.emailVerified && nextUser.email === BOOTSTRAPPED_ADMIN_EMAIL;
          setRole(isBootAdmin ? 'admin' : storedRole);
          setDisplayName(sanitizeDisplayName(data.displayName, safeName));
        } else {
          // New profiles always start as 'customer' in Firestore per Zero-Trust rules
          if (nextUser.emailVerified) {
            await setDoc(profileRef, {
              uid: nextUser.uid,
              displayName: safeName,
              role: 'customer',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            const privateRef = doc(db, 'users', nextUser.uid, 'private', 'info');
            await setDoc(privateRef, {
              uid: nextUser.uid,
              email: (nextUser.email ?? 'unknown@example.com').slice(0, 180),
              updatedAt: serverTimestamp(),
            });
          }
          setRole(
            nextUser.emailVerified && nextUser.email === BOOTSTRAPPED_ADMIN_EMAIL
              ? 'admin'
              : 'customer'
          );
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `users/${nextUser.uid}`);
      } finally {
        setAuthReady(true);
      }
    });

    return unsubscribe;
  }, []);

  const signInWithGoogle = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google sign-in failed.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError('Could not complete Google sign-in. Please allow popups and try again.');
      }
    }
  };

  const signOut = async () => {
    setAuthError(null);
    await firebaseSignOut(auth);
  };

  const isAdmin =
    !!user &&
    (role === 'admin' || (user.emailVerified && user.email === BOOTSTRAPPED_ADMIN_EMAIL));
  const isCreditOrAdmin = isAdmin || role === 'credit_officer';
  const isStaff =
    isAdmin ||
    role === 'broker' ||
    role === 'banker' ||
    role === 'credit_officer' ||
    role === 'settlements';

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        role,
        displayName,
        isAdmin,
        isStaff,
        isCreditOrAdmin,
        signInWithGoogle,
        signOut,
        authError,
        clearAuthError: () => setAuthError(null),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
