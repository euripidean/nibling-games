import { Route, Routes } from "react-router-dom";
import Home from "./Components/Home/Home";
import TitanicQuiz from "./Components/TitanicQuiz/TitanicQuiz";
import Tetris from "./Components/Tetris/Tetris";
import ReefSwim from "./Components/ReefSwim/ReefSwim";
import Jigsaw from "./Components/Jigsaw/Jigsaw";
import WhackAMole from "./Components/WhackAMole/WhackAMole";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/titanic-quiz" element={<TitanicQuiz />} />
      <Route path="/tetris" element={<Tetris />} />
      <Route path="/reef-swim" element={<ReefSwim />} />
      <Route path="/jigsaw" element={<Jigsaw />} />
      <Route path="/whack-a-mole" element={<WhackAMole />} />
    </Routes>
  );
}
