import { useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { useLeaderboard } from "./LeaderboardProvider";
import { scoreEvent } from "./results";

export default function ScoreTracker({ game, children }) {
  const state = useSelector((store) => store[game]);
  const previous = useRef(state);
  const { player, user, recordScore } = useLeaderboard();
  const playerAtEntry = useRef(player);
  const uidAtEntry = useRef(user?.uid);

  useEffect(() => {
    const result = scoreEvent(game, previous.current, state);
    previous.current = state;
    if (result && playerAtEntry.current && uidAtEntry.current) recordScore(playerAtEntry.current, uidAtEntry.current, result);
  }, [game, state, user, recordScore]);

  return children;
}
