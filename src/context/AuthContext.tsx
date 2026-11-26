import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  GoogleAuthProvider,
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { CLUB_LOCATIONS, ClubId, MembershipTierId, normalizeClubId } from '../data/clubData';

export interface UserProfile {
  uid: string;
  displayName: string;
  email?: string;
  photoURL?: string;
  membershipTier: MembershipTierId;
  preferredClub: ClubId;
  pushEnabled: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface BookingRecord {
  id: string;
  userId: string;
  clubId: ClubId;
  discipline: string;
  dateStr: string;
  timeSlot: string;
  coachName?: string;
  bookingType: 'class' | 'tour' | 'consultation';
  status: 'confirmed' | 'cancelled';
  createdAtMs?: number;
}

export interface NotificationItem {
  id: string;
  userId?: string;
  title: string;
  message: string;
  category: 'booking' | 'club' | 'membership' | 'system';
  read: boolean;
  createdAtLabel: string;
  createdAtMs: number;
}

export interface LiveOccupancyItem {
  id: ClubId;
  name: string;
  percentage: number;
  activeMembers: number;
  capacity: number;
  status: 'Quiet Hours' | 'Optimal' | 'Moderate';
}

interface ToastAlert {
  id: string;
  title: string;
  message: string;
  category: 'booking' | 'club' | 'membership' | 'system';
}

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  authReady: boolean;
  bookings: BookingRecord[];
  notifications: NotificationItem[];
  unreadCount: number;
  occupancy: Record<ClubId, LiveOccupancyItem>;
  toasts: ToastAlert[];
  browserPushPermission: NotificationPermission | 'unsupported';
  wsConnected: boolean;
  signInWithGoogle: () => Promise<User | null>;
  signOut: () => Promise<void>;
  createBooking: (input: {
    clubId: ClubId;
    discipline: string;
    dateStr: string;
    timeSlot: string;
    coachName?: string;
    bookingType: 'class' | 'tour' | 'consultation';
  }) => Promise<boolean>;
  cancelBooking: (bookingId: string) => Promise<void>;
  updateMembershipTier: (tier: MembershipTierId) => Promise<void>;
  updateProfilePreferences: (prefs: { preferredClub?: ClubId; pushEnabled?: boolean; displayName?: string }) => Promise<void>;
  pushLiveNotification: (input: {
    title: string;
    message: string;
    category: 'booking' | 'club' | 'membership' | 'system';
  }) => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  dismissNotification: (id: string) => Promise<void>;
  requestBrowserPushPermission: () => Promise<NotificationPermission | 'unsupported'>;
  dismissToast: (id: string) => void;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const initialOccupancy: Record<ClubId, LiveOccupancyItem> = CLUB_LOCATIONS.reduce(
  (acc, club) => {
    acc[club.id] = {
      id: club.id,
      name: club.name,
      percentage: club.defaultOccupancy,
      activeMembers: club.defaultMembers,
      capacity: club.capacity,
      status: club.defaultOccupancy < 45 ? 'Quiet Hours' : 'Optimal',
    };
    return acc;
  },
  {} as Record<ClubId, LiveOccupancyItem>
);

function formatTimestampMs(ts: unknown): { ms: number; label: string } {
  if (ts && typeof ts === 'object' && 'toMillis' in ts && typeof (ts as { toMillis: () => number }).toMillis === 'function') {
    const ms = (ts as { toMillis: () => number }).toMillis();
    return {
      ms,
      label: new Date(ms).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
  }
  const now = Date.now();
  return {
    ms: now,
    label: new Date(now).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [firestoreNotifications, setFirestoreNotifications] = useState<NotificationItem[]>([]);
  const [localNotifications, setLocalNotifications] = useState<NotificationItem[]>([]);
  const [occupancy, setOccupancy] = useState<Record<ClubId, LiveOccupancyItem>>(initialOccupancy);
  const [toasts, setToasts] = useState<ToastAlert[]>([]);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [wsConnected, setWsConnected] = useState(false);
  const [browserPushPermission, setBrowserPushPermission] = useState<NotificationPermission | 'unsupported'>(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return window.Notification.permission;
    }
    return 'unsupported';
  });

  const seenNotifIdsRef = useRef<Set<string>>(new Set());
  const inFlightProfileRef = useRef<Map<string, Promise<void>>>(new Map());
  const pushEnabledRef = useRef<boolean>(true);
  useEffect(() => {
    pushEnabledRef.current = profile?.pushEnabled ?? true;
  }, [profile]);

  const showToastAndNativePush = useCallback(
    (title: string, message: string, category: 'booking' | 'club' | 'membership' | 'system') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [{ id, title, message, category }, ...prev].slice(0, 4));
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 6000);

      if (
        pushEnabledRef.current &&
        typeof window !== 'undefined' &&
        'Notification' in window &&
        window.Notification.permission === 'granted'
      ) {
        try {
          new window.Notification(`Aura Athletics · ${title}`, {
            body: message,
            tag: id,
          });
        } catch {
          // Ignore environments blocking Notification constructor
        }
      }
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Real-time WebSocket connection for live club occupancy & push notifications
  useEffect(() => {
    let ws: WebSocket | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let isMounted = true;

    const connect = () => {
      if (!isMounted) return;
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      try {
        ws = new WebSocket(wsUrl);
        ws.onopen = () => {
          if (isMounted) setWsConnected(true);
        };
        ws.onmessage = (event) => {
          try {
            const parsed = JSON.parse(event.data) as {
              event?: string;
              payload?: unknown;
            };
            if (
              (parsed.event === 'occupancy:init' || parsed.event === 'occupancy:update') &&
              Array.isArray(parsed.payload)
            ) {
              const nextMap = { ...initialOccupancy };
              for (const item of parsed.payload as LiveOccupancyItem[]) {
                if (item && (item.id === 'sarojini' || item.id === 'khan-market' || item.id === 'connaught')) {
                  nextMap[item.id] = item;
                }
              }
              setOccupancy(nextMap);
            } else if (parsed.event === 'notification:push' && parsed.payload && typeof parsed.payload === 'object') {
              const data = parsed.payload as {
                id?: string;
                title?: string;
                message?: string;
                category?: 'booking' | 'club' | 'membership' | 'system';
              };
              const notifId = data.id || `ws-${Date.now()}`;
              if (!seenNotifIdsRef.current.has(notifId)) {
                seenNotifIdsRef.current.add(notifId);
                const item: NotificationItem = {
                  id: notifId,
                  title: data.title || 'Club Dispatch',
                  message: data.message || '',
                  category: data.category || 'system',
                  read: false,
                  createdAtLabel: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                  createdAtMs: Date.now(),
                };
                setLocalNotifications((prev) => [item, ...prev].slice(0, 20));
                showToastAndNativePush(item.title, item.message, item.category);
              }
            }
          } catch {
            // Ignore malformed socket frames
          }
        };
        ws.onclose = () => {
          if (isMounted) {
            setWsConnected(false);
            reconnectTimer = setTimeout(connect, 4000);
          }
        };
        ws.onerror = () => {
          ws?.close();
        };
      } catch {
        // Fallback to HTTP occupancy polling if WebSocket blocked
      }
    };

    connect();
    return () => {
      isMounted = false;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      ws?.close();
    };
  }, [showToastAndNativePush]);

  // Ensure UserProfile exists in Firestore when signed in (serialized per UID to prevent create/update races)
  const ensureUserProfile = useCallback(async (firebaseUser: User) => {
    const existingPromise = inFlightProfileRef.current.get(firebaseUser.uid);
    if (existingPromise) {
      return existingPromise;
    }

    const task = (async () => {
      const userPath = `users/${firebaseUser.uid}`;
      const ref = doc(db, 'users', firebaseUser.uid);

      let snap;
      try {
        snap = await getDoc(ref);
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, userPath);
      }

      if (!snap.exists()) {
        const displayName = (firebaseUser.displayName || 'Aura Member').trim().slice(0, 100) || 'Aura Member';
        const newProfile = {
          uid: firebaseUser.uid,
          displayName,
          ...(firebaseUser.email ? { email: firebaseUser.email.slice(0, 160) } : {}),
          ...(firebaseUser.photoURL ? { photoURL: firebaseUser.photoURL.slice(0, 500) } : {}),
          membershipTier: 'none' as MembershipTierId,
          preferredClub: 'sarojini' as ClubId,
          pushEnabled: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };

        try {
          await setDoc(ref, newProfile);
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, userPath);
        }

        const notifPath = `users/${firebaseUser.uid}/notifications`;
        try {
          await addDoc(collection(db, notifPath), {
            userId: firebaseUser.uid,
            title: 'Welcome to Aura Athletics',
            message: 'Your private member profile is active. Real-time club updates are enabled.',
            category: 'system',
            read: false,
            createdAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, notifPath);
        }
      }
    })().finally(() => {
      inFlightProfileRef.current.delete(firebaseUser.uid);
    });

    inFlightProfileRef.current.set(firebaseUser.uid, task);
    return task;
  }, []);

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser) {
        try {
          await ensureUserProfile(firebaseUser);
        } catch (err) {
          console.error('Profile bootstrap error:', err);
        }
      } else {
        setProfile(null);
        setBookings([]);
        setFirestoreNotifications([]);
      }
    });
    return () => unsubscribe();
  }, [ensureUserProfile]);

  // Firestore real-time listeners (strictly gated behind authReady && user)
  useEffect(() => {
    if (!authReady || !user) return;

    const profilePath = `users/${user.uid}`;
    const unsubProfile = onSnapshot(
      doc(db, 'users', user.uid),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as UserProfile;
          setProfile({
            ...data,
            preferredClub: normalizeClubId(data.preferredClub),
          });
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, profilePath);
      }
    );

    const bookingsPath = 'bookings';
    const bookingsQuery = query(collection(db, bookingsPath), where('userId', '==', user.uid));
    const unsubBookings = onSnapshot(
      bookingsQuery,
      (snapshot) => {
        const list: BookingRecord[] = snapshot.docs.map((d) => {
          const data = d.data();
          const { ms } = formatTimestampMs(data.createdAt);
          return {
            id: d.id,
            userId: data.userId,
            clubId: normalizeClubId(data.clubId),
            discipline: data.discipline,
            dateStr: data.dateStr,
            timeSlot: data.timeSlot,
            coachName: data.coachName,
            bookingType: data.bookingType,
            status: data.status,
            createdAtMs: ms,
          };
        });
        list.sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
        setBookings(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, bookingsPath);
      }
    );

    const notifPath = `users/${user.uid}/notifications`;
    const notifQuery = query(collection(db, notifPath), where('userId', '==', user.uid));
    const unsubNotifs = onSnapshot(
      notifQuery,
      (snapshot) => {
        const items: NotificationItem[] = snapshot.docs.map((d) => {
          const data = d.data();
          const { ms, label } = formatTimestampMs(data.createdAt);
          return {
            id: d.id,
            userId: data.userId,
            title: data.title,
            message: data.message,
            category: data.category,
            read: Boolean(data.read),
            createdAtLabel: label,
            createdAtMs: ms,
          };
        });
        items.sort((a, b) => b.createdAtMs - a.createdAtMs);
        setFirestoreNotifications(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, notifPath);
      }
    );

    return () => {
      unsubProfile();
      unsubBookings();
      unsubNotifs();
    };
  }, [authReady, user]);

  const signInWithGoogle = useCallback(async () => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const result = await signInWithPopup(auth, provider);
    if (result.user) {
      await ensureUserProfile(result.user);
      setAuthModalOpen(false);
    }
    return result.user;
  }, [ensureUserProfile]);

  const signOut = useCallback(async () => {
    await firebaseSignOut(auth);
    setProfile(null);
    setBookings([]);
    setFirestoreNotifications([]);
  }, []);

  const pushLiveNotification = useCallback(
    async (input: {
      title: string;
      message: string;
      category: 'booking' | 'club' | 'membership' | 'system';
    }) => {
      const safeTitle = input.title.trim().slice(0, 120);
      const safeMessage = input.message.trim().slice(0, 400);
      if (!safeTitle || !safeMessage) return;

      if (user) {
        await ensureUserProfile(user);
        const notifPath = `users/${user.uid}/notifications`;
        try {
          await addDoc(collection(db, notifPath), {
            userId: user.uid,
            title: safeTitle,
            message: safeMessage,
            category: input.category,
            read: false,
            createdAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, notifPath);
        }
      }

      // Broadcast through server WebSocket push channel
      try {
        await fetch('/api/notifications/trigger', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: safeTitle,
            message: safeMessage,
            category: input.category,
          }),
        });
      } catch {
        // Fallback immediate toast if network offline
        showToastAndNativePush(safeTitle, safeMessage, input.category);
      }
    },
    [user, ensureUserProfile, showToastAndNativePush]
  );

  const createBooking = useCallback(
    async (input: {
      clubId: ClubId;
      discipline: string;
      dateStr: string;
      timeSlot: string;
      coachName?: string;
      bookingType: 'class' | 'tour' | 'consultation';
    }) => {
      if (!user) {
        setAuthModalOpen(true);
        return false;
      }

      const bookingsPath = 'bookings';
      try {
        await addDoc(collection(db, bookingsPath), {
          userId: user.uid,
          clubId: input.clubId,
          discipline: input.discipline.trim().slice(0, 120),
          dateStr: input.dateStr.trim().slice(0, 32),
          timeSlot: input.timeSlot.trim().slice(0, 32),
          ...(input.coachName ? { coachName: input.coachName.trim().slice(0, 100) } : {}),
          bookingType: input.bookingType,
          status: 'confirmed',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        const clubName =
          CLUB_LOCATIONS.find((c) => c.id === input.clubId)?.name || 'Sarojini Nagar Market Flagship';
        await pushLiveNotification({
          title:
            input.bookingType === 'tour'
              ? 'Private Tour Confirmed'
              : input.bookingType === 'consultation'
              ? 'Coach Consultation Confirmed'
              : 'Session Reserved',
          message: `${input.discipline} at ${clubName} on ${input.dateStr} · ${input.timeSlot}.`,
          category: 'booking',
        });
        return true;
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, bookingsPath);
      }
    },
    [user, pushLiveNotification]
  );

  const cancelBooking = useCallback(
    async (bookingId: string) => {
      if (!user) return;
      const path = `bookings/${bookingId}`;
      try {
        await updateDoc(doc(db, 'bookings', bookingId), {
          status: 'cancelled',
          updatedAt: serverTimestamp(),
        });
        await pushLiveNotification({
          title: 'Reservation Cancelled',
          message: 'Your booking has been released and your club credit restored.',
          category: 'booking',
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [user, pushLiveNotification]
  );

  const updateMembershipTier = useCallback(
    async (tier: MembershipTierId) => {
      if (!user) {
        setAuthModalOpen(true);
        return;
      }
      await ensureUserProfile(user);
      const path = `users/${user.uid}`;
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          membershipTier: tier,
          updatedAt: serverTimestamp(),
        });
        await pushLiveNotification({
          title: 'Membership Tier Updated',
          message: `Your Aura Athletics status is now ${tier.toUpperCase()}. Digital pass updated.`,
          category: 'membership',
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [user, ensureUserProfile, pushLiveNotification]
  );

  const updateProfilePreferences = useCallback(
    async (prefs: { preferredClub?: ClubId; pushEnabled?: boolean; displayName?: string }) => {
      if (!user) return;
      await ensureUserProfile(user);
      const path = `users/${user.uid}`;
      const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
      if (prefs.preferredClub) payload.preferredClub = prefs.preferredClub;
      if (typeof prefs.pushEnabled === 'boolean') payload.pushEnabled = prefs.pushEnabled;
      if (prefs.displayName && prefs.displayName.trim()) {
        payload.displayName = prefs.displayName.trim().slice(0, 100);
      }

      try {
        await updateDoc(doc(db, 'users', user.uid), payload);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [user, ensureUserProfile]
  );

  const markNotificationRead = useCallback(
    async (id: string) => {
      setLocalNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
      if (!user) return;
      const isFirestoreItem = firestoreNotifications.some((n) => n.id === id);
      if (!isFirestoreItem) return;
      const path = `users/${user.uid}/notifications/${id}`;
      try {
        await updateDoc(doc(db, 'users', user.uid, 'notifications', id), { read: true });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [user, firestoreNotifications]
  );

  const dismissNotification = useCallback(
    async (id: string) => {
      setLocalNotifications((prev) => prev.filter((n) => n.id !== id));
      if (!user) return;
      const isFirestoreItem = firestoreNotifications.some((n) => n.id === id);
      if (!isFirestoreItem) return;
      const path = `users/${user.uid}/notifications/${id}`;
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'notifications', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [user, firestoreNotifications]
  );

  const requestBrowserPushPermission = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setBrowserPushPermission('unsupported');
      return 'unsupported';
    }
    const permission = await window.Notification.requestPermission();
    setBrowserPushPermission(permission);
    if (permission === 'granted') {
      showToastAndNativePush(
        'Push Alerts Enabled',
        'You will receive live club occupancy and session notifications.',
        'system'
      );
    }
    return permission;
  }, [showToastAndNativePush]);

  const mergedNotifications = user ? firestoreNotifications : localNotifications;
  const unreadCount = mergedNotifications.filter((n) => !n.read).length;

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authReady,
        bookings,
        notifications: mergedNotifications,
        unreadCount,
        occupancy,
        toasts,
        browserPushPermission,
        wsConnected,
        signInWithGoogle,
        signOut,
        createBooking,
        cancelBooking,
        updateMembershipTier,
        updateProfilePreferences,
        pushLiveNotification,
        markNotificationRead,
        dismissNotification,
        requestBrowserPushPermission,
        dismissToast,
        authModalOpen,
        setAuthModalOpen,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
