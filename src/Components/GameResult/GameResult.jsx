import { useEffect, useRef } from "react";
import AllGamesLink from "../AllGamesLink/AllGamesLink";
import "./GameResult.css";

export default function GameResult({ label, children }) {
  const resultRef = useRef(null);

  useEffect(() => {
    resultRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="game-result" role="dialog" aria-label={label} tabIndex={-1} ref={resultRef}>
      <AllGamesLink />
      <div className="game-result-content">{children}</div>
    </div>
  );
}
