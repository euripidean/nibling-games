import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { collection, doc, onSnapshot, runTransaction } from "firebase/firestore";
import { auth, configured, db } from "./firebase";
import { isBetter } from "./results";

const LeaderboardContext = createContext(null);
const QUEUE_KEY = "gamedeck-pending-scores";

function loadPending() {
  try {
    const stored = localStorage.getItem(QUEUE_KEY);
    if (!stored) return { entries: [], error: "" };
    const entries = JSON.parse(stored);
    if (!Array.isArray(entries) || entries.some((entry) => !entry || typeof entry.uid !== "string" ||
      typeof entry.player !== "string" || typeof entry.game !== "string" ||
      typeof entry.variant !== "string" || !Number.isInteger(entry.value))) {
      return { entries: [], error: "Waiting scores on this device could not be read." };
    }
    return { entries, error: "" };
  } catch {
    return { entries: [], error: "Waiting scores on this device could not be read." };
  }
}

export function LeaderboardProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(configured);
  const [player, setPlayer] = useState(null);
  const [records, setRecords] = useState([]);
  const [recordsStatus, setRecordsStatus] = useState("idle");
  const [recordsAttempt, setRecordsAttempt] = useState(0);
  const [initialQueue] = useState(loadPending);
  const [error, setError] = useState(initialQueue.error);
  const [pending, setPending] = useState(initialQueue.entries);
  const pendingRef = useRef(initialQueue.entries);
  const runningRef = useRef(false);

  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, (nextUser) => {
      setRecords([]);
      setRecordsStatus("idle");
      setUser(nextUser);
      setAuthLoading(false);
    }, () => {
      setAuthLoading(false);
      setError("Could not check the family sign-in. Please refresh and try again.");
    });
  }, []);

  useEffect(() => {
    if (!user || !db) return;
    setRecords([]);
    setRecordsStatus("loading");
    return onSnapshot(collection(db, "leaderboard"), (snapshot) => {
      setRecords(snapshot.docs.map((item) => item.data()));
      setRecordsStatus("ready");
    }, () => {
      setRecordsStatus("error");
      setError("Could not load the leaderboard. Check your connection and Firebase rules.");
    });
  }, [user, recordsAttempt]);

  const updatePending = useCallback((entries) => {
    pendingRef.current = entries;
    setPending(entries);
    try {
      localStorage.setItem(QUEUE_KEY, JSON.stringify(entries));
      return true;
    } catch {
      setError("Waiting scores could not be stored on this device. Keep this page open and retry.");
      return false;
    }
  }, []);

  const flush = useCallback(async () => {
    if (runningRef.current || !auth?.currentUser || !db) return;
    runningRef.current = true;
    try {
      while (pendingRef.current.length) {
        const entry = pendingRef.current[0];
        if (auth.currentUser?.uid !== entry.uid) {
          setError("Sign in with the same family account to save the waiting scores.");
          return;
        }
        const ref = doc(db, "leaderboard", `${entry.player}_${entry.game}_${entry.variant}`);
        await runTransaction(db, async (transaction) => {
          const previous = await transaction.get(ref);
          if (isBetter(entry.game, entry.value, previous.exists() ? previous.data().value : undefined)) {
            const { uid, ...record } = entry;
            transaction.set(ref, record);
          }
        });
        if (!updatePending(pendingRef.current.slice(1))) return;
      }
      setError("");
    } catch {
      setError("A score could not be saved. Check your connection and Firebase rules, then retry.");
    } finally {
      runningRef.current = false;
    }
  }, [updatePending]);

  useEffect(() => {
    if (user && pendingRef.current.length) flush();
  }, [user, flush]);

  const recordScore = useCallback((playerName, uid, event) => {
    if (!uid || !playerName) return;
    const entry = { ...event, player: playerName, uid };
    updatePending([...pendingRef.current, entry]);
    flush();
  }, [flush, updatePending]);

  const login = async (email, password) => {
    setError("");
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch {
      setError("Sign-in failed. Check the email, password and connection, then try again.");
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setPlayer(null);
      setError("");
    } catch {
      setError("Could not sign out. Please try again.");
    }
  };

  return (
    <LeaderboardContext.Provider value={{ configured, authLoading, user, player, setPlayer, records, recordsStatus, refreshRecords: () => setRecordsAttempt((n) => n + 1), error, pending, login, logout, recordScore, retry: flush }}>
      {children}
      {(error || pending.length > 0) && (
        <div className="leaderboard-notice" role="status">
          <span>{error || (user ? "Saving score…" : "Sign in to save waiting scores.")}</span>
          {error && pending.length > 0 && user && <button type="button" onClick={flush}>Retry</button>}
          {error && pending.length === 0 && <button type="button" onClick={() => setError("")}>Dismiss</button>}
        </div>
      )}
    </LeaderboardContext.Provider>
  );
}

export const useLeaderboard = () => useContext(LeaderboardContext);
