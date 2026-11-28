import type { Session } from "@supabase/supabase-js";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { isMobileSnapshot, pushMobileProgress, reconcileMobileProgress } from "@/lib/mobileSync";
import { cloudConfigured, getSupabase } from "@/lib/supabase";
import { useApp, type AppController, type MobileSnapshot } from "@/state/app-store";

type Status = "idle" | "saving" | "saved" | "error";

export type MobileSyncController = {
  configured: boolean;
  ready: boolean;
  status: Status;
  message: string | null;
  session: Session | null;
  email: string;
  setEmail: (value: string) => void;
  code: string;
  setCode: (value: string) => void;
  busy: "idle" | "sending" | "verifying" | "signing-out";
  otpSent: boolean;
  authError: string | null;
  sendCode: () => Promise<void>;
  verifyCode: () => Promise<void>;
  signOut: () => Promise<void>;
  syncNow: () => Promise<void>;
};

const CloudSyncContext = createContext<MobileSyncController | null>(null);

function useMobileSync(app: AppController): MobileSyncController {
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(!cloudConfigured);
  const [syncedUser, setSyncedUser] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState<MobileSyncController["busy"]>("idle");
  const [otpSent, setOtpSent] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const appRef = useRef(app);
  const reconciled = useRef<string | null>(null);
  const suppressing = useRef(false);
  const lastSynced = useRef("");

  const ready = authReady && (!session || syncedUser === session.user.id);

  useEffect(() => {
    appRef.current = app;
  }, [app]);

  const snapshotOf = useCallback(() => {
    const current = appRef.current;
    return {
      profile: current.profile,
      planner: current.planner,
      syllabus: current.syllabus,
      attempts: current.attempts,
      mistakes: current.mistakes,
      mistakeFixes: current.mistakeFixes,
      answerLog: current.answerLog,
      notes: current.notes,
      mockResults: current.mockResults,
      xp: current.xp,
      streak: current.streak,
      bestStreak: current.bestStreak,
      lastActive: current.lastActive,
      updatedAt: current.updatedAt,
    } satisfies MobileSnapshot;
  }, []);

  useEffect(() => {
    const client = getSupabase();
    if (!client) return;
    let active = true;
    client.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return;
        setSession(data.session);
        setAuthReady(true);
      })
      .catch(() => {
        if (active) setAuthReady(true);
      });
    const { data } = client.auth.onAuthStateChange((_event, next) => {
      if (active) setSession(next);
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const saveNow = useCallback(
    async (userId: string) => {
      const client = getSupabase();
      if (!client) return;
      const snapshot = snapshotOf();
      const serialized = JSON.stringify(snapshot);
      if (serialized === lastSynced.current) {
        setStatus("saved");
        return;
      }
      suppressing.current = true;
      setStatus("saving");
      try {
        await pushMobileProgress(userId, snapshot);
        lastSynced.current = serialized;
        setMessage(null);
        setStatus("saved");
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Auto-save could not finish. Local save is still here.");
        setStatus("error");
      } finally {
        suppressing.current = false;
      }
    },
    [snapshotOf],
  );

  useEffect(() => {
    const client = getSupabase();
    if (!authReady || !session || !client) return;
    const userId = session.user.id;
    if (reconciled.current === userId) return;
    reconciled.current = userId;
    suppressing.current = true;
    let cancelled = false;

    void (async () => {
      setStatus("saving");
      try {
        const snapshot = snapshotOf();
        const result = await reconcileMobileProgress(userId, snapshot, snapshot.updatedAt);
        if (result.action === "restored-cloud" && isMobileSnapshot(result.snapshot)) {
          appRef.current.applySnapshot(result.snapshot);
          setMessage("Your account's save was restored here.");
        } else {
          setMessage("This device's save went to your account.");
        }
        lastSynced.current = JSON.stringify(snapshotOf());
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Auto-sync could not finish. Local save is still here.");
        setStatus("error");
      } finally {
        suppressing.current = false;
        if (!cancelled) {
          setStatus((current) => (current === "error" ? "error" : "saved"));
          setSyncedUser(userId);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authReady, session, snapshotOf]);

  useEffect(() => {
    if (!ready || !session || suppressing.current || reconciled.current !== session.user.id) return;
    if (JSON.stringify(snapshotOf()) === lastSynced.current) return;
    const timer = setTimeout(() => {
      void saveNow(session.user.id);
    }, 1200);
    return () => clearTimeout(timer);
  }, [ready, session, app.updatedAt, saveNow, snapshotOf]);

  const sendCode = useCallback(async () => {
    const client = getSupabase();
    if (!client || !email.trim()) return;
    setBusy("sending");
    setAuthError(null);
    setMessage(null);
    try {
      const { error } = await client.auth.signInWithOtp({
        email: email.trim(),
        options: { shouldCreateUser: true },
      });
      if (error) throw new Error(error.message);
      setOtpSent(true);
      setMessage("Email bheja. Ab 6-digit code daalo.");
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Email bhejne mein dikkat aayi.");
    } finally {
      setBusy("idle");
    }
  }, [email]);

  const verifyCode = useCallback(async () => {
    const client = getSupabase();
    if (!client || !email.trim() || code.trim().length < 6) return;
    setBusy("verifying");
    setAuthError(null);
    try {
      const { error } = await client.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: "email" });
      if (error) throw new Error(error.message);
      setOtpSent(false);
      setCode("");
      setMessage("Signed in. Your desk is syncing...");
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Code check nahi ho paya.");
    } finally {
      setBusy("idle");
    }
  }, [email, code]);

  const signOut = useCallback(async () => {
    const client = getSupabase();
    if (!client) return;
    setBusy("signing-out");
    const { error } = await client.auth.signOut();
    if (error) setAuthError(error.message);
    else {
      reconciled.current = null;
      setSyncedUser(null);
      setSession(null);
      setMessage("Signed out. Local desk is still here.");
    }
    setBusy("idle");
  }, []);

  const syncNow = useCallback(async () => {
    if (!session) return;
    lastSynced.current = "";
    await saveNow(session.user.id);
  }, [session, saveNow]);

  return useMemo(
    () => ({
      configured: cloudConfigured,
      ready,
      status,
      message,
      session,
      email,
      setEmail,
      code,
      setCode,
      busy,
      otpSent,
      authError,
      sendCode,
      verifyCode,
      signOut,
      syncNow,
    }),
    [ready, status, message, session, email, code, busy, otpSent, authError, sendCode, verifyCode, signOut, syncNow],
  );
}

export function CloudSyncProvider({ children }: { children: ReactNode }) {
  const app = useApp();
  const value = useMobileSync(app);
  return <CloudSyncContext.Provider value={value}>{children}</CloudSyncContext.Provider>;
}

export function useCloudSync() {
  const value = useContext(CloudSyncContext);
  if (!value) throw new Error("useCloudSync must be used inside CloudSyncProvider");
  return value;
}
