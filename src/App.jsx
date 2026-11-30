import { Route, Routes } from "react-router-dom";
import Home from "./Components/Home/Home";
import Codenames from "./Components/Codenames/Codenames";
import TitanicQuiz from "./Components/TitanicQuiz/TitanicQuiz";
import Tetris from "./Components/Tetris/Tetris";
import ReefSwim from "./Components/ReefSwim/ReefSwim";
import Jigsaw from "./Components/Jigsaw/Jigsaw";
import SeaRescue from "./Components/SeaRescue/SeaRescue";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/codenames" element={<Codenames />} />
      <Route path="/titanic-quiz" element={<TitanicQuiz />} />
      <Route path="/tetris" element={<Tetris />} />
      <Route path="/reef-swim" element={<ReefSwim />} />
      <Route path="/jigsaw" element={<Jigsaw />} />
      <Route path="/sea-rescue" element={<SeaRescue />} />
    </Routes>
  );
}
