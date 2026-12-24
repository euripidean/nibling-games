import { useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { useLeaderboard } from "./LeaderboardProvider";
import { scoreEvent } from "./results";

export default function ScoreTracker({ game, children }) {
  const state = useSelector((store) => store[game]);
  const previous = useRef(state);
  const { player, recordScore } = useLeaderboard();
  const playerAtEntry = useRef(player);

  useEffect(() => {
    const result = scoreEvent(game, previous.current, state);
    previous.current = state;
    if (result && playerAtEntry.current) recordScore(playerAtEntry.current, result);
  }, [game, state, recordScore]);

  return children;
}
