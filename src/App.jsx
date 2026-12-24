import { useState } from "react";
import { Route, Routes } from "react-router-dom";
import Home from "./Components/Home/Home";
import Leaderboard from "./Components/Home/Leaderboard";
import PlayerSelection from "./Components/Home/PlayerSelection";
import Welcome from "./Components/Welcome/Welcome";
import TitanicQuiz from "./Components/TitanicQuiz/TitanicQuiz";
import Tetris from "./Components/Tetris/Tetris";
import ReefSwim from "./Components/ReefSwim/ReefSwim";
import Jigsaw from "./Components/Jigsaw/Jigsaw";
import WhackAMole from "./Components/WhackAMole/WhackAMole";
import MineMaze from "./Components/MineMaze/MineMaze";
import { LeaderboardProvider, useLeaderboard } from "./features/leaderboard/LeaderboardProvider";
import ScoreTracker from "./features/leaderboard/ScoreTracker";
import "./features/leaderboard/leaderboard.css";

function GameDeck() {
  const { player } = useLeaderboard();
  const [welcomed, setWelcomed] = useState(false);
  if (!welcomed) return <Welcome onContinue={() => setWelcomed(true)} />;
  if (!player) return <PlayerSelection />;

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/leaderboard" element={<Leaderboard />} />
      <Route path="/titanic-quiz" element={<ScoreTracker key="titanicQuiz" game="titanicQuiz"><TitanicQuiz /></ScoreTracker>} />
      <Route path="/tetris" element={<ScoreTracker key="tetris" game="tetris"><Tetris /></ScoreTracker>} />
      <Route path="/reef-swim" element={<ScoreTracker key="reefSwim" game="reefSwim"><ReefSwim /></ScoreTracker>} />
      <Route path="/jigsaw" element={<Jigsaw />} />
      <Route path="/whack-a-mole" element={<ScoreTracker key="whackAMole" game="whackAMole"><WhackAMole /></ScoreTracker>} />
      <Route path="/mine-maze" element={<ScoreTracker key="mineMaze" game="mineMaze"><MineMaze /></ScoreTracker>} />
    </Routes>
  );
}

export default function App() {
  return (
    <LeaderboardProvider>
      <GameDeck />
    </LeaderboardProvider>
  );
}
