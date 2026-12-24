import { isBetter } from "./results";
import { REEF_MULTIPLIERS } from "../reefSwim/scoring";

export const STORAGE_KEY = "gamedeck-leaderboard";
export const PLAYERS = ["Dylan", "Theo"];

export function loadRecords() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === null) return [];
  const records = JSON.parse(stored);
  if (!Array.isArray(records) || records.some((record) =>
    !record || !PLAYERS.includes(record.player) || typeof record.game !== "string" ||
    typeof record.variant !== "string" || !Number.isInteger(record.value) || record.value < 0 ||
    (record.game === "reefSwim" && !Object.hasOwn(REEF_MULTIPLIERS, record.variant))
  )) {
    throw new Error("Invalid leaderboard data");
  }
  return records;
}

export function saveRecord(entry) {
  const records = loadRecords();
  const index = records.findIndex((record) =>
    record.player === entry.player && record.game === entry.game && record.variant === entry.variant
  );
  if (isBetter(entry.game, entry.value, index < 0 ? undefined : records[index].value, entry.variant)) {
    if (index < 0) records.push(entry);
    else records[index] = entry;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  }
  return records;
}
