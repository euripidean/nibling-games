import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { loadRecords, saveRecord, STORAGE_KEY } from "./storage";

const LeaderboardContext = createContext(null);

function readRecords() {
  try {
    return { records: loadRecords(), error: "" };
  } catch {
    return { records: [], error: "Scores could not be read on this device. Check browser storage and try again." };
  }
}

export function LeaderboardProvider({ children }) {
  const [player, setPlayer] = useState(null);
  const [initial] = useState(readRecords);
  const [records, setRecords] = useState(initial.records);
  const [error, setError] = useState(initial.error);
  const pending = useRef([]);

  const retry = useCallback(() => {
    try {
      let updated = loadRecords();
      while (pending.current.length) {
        updated = saveRecord(pending.current[0]);
        pending.current.shift();
      }
      setRecords(updated);
      setError("");
    } catch {
      setError("Scores could not be read or saved on this device. Keep this page open and try again.");
    }
  }, []);

  const recordScore = useCallback((playerName, event) => {
    pending.current.push({ ...event, player: playerName });
    retry();
  }, [retry]);

  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === STORAGE_KEY || event.key === null) retry();
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [retry]);

  return (
    <LeaderboardContext.Provider value={{ player, setPlayer, records, recordScore }}>
      {children}
      {error && (
        <div className="leaderboard-notice" role="alert">
          <span>{error}</span>
          <button type="button" onClick={retry}>Try again</button>
        </div>
      )}
    </LeaderboardContext.Provider>
  );
}

export const useLeaderboard = () => useContext(LeaderboardContext);
