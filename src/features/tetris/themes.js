import pawHeader from "../../Components/Tetris/images/header.png";
import pawGif from "../../Components/Tetris/images/paw-patrol-gif.gif";
import pawBackdrop from "../../Components/Tetris/images/pawpatrol_backdrop.jpeg";

// Each theme "skins" the same game. colors[0] is the empty square; 1-7 are the
// seven piece types.
export const THEMES = {
  pawpatrol: {
    id: "pawpatrol",
    name: "Paw Patrol",
    emoji: "🐾",
    title: "Paw Patrol Tetris",
    header: pawHeader,
    mascot: pawGif,
    background: `url(${pawBackdrop}) center / cover no-repeat`,
    colors: ["#fefefe", "#ff9f1a", "#ffc71b", "#0053a0", "#b3197d", "#3cbef5", "#b7e021", "#c8102e"],
    pausedText: "Paws-d!",
    gameOverText: "Game Over!",
    textColor: "#0053a0",
    buttonColor: "#ffb800",
  },
  titanic: {
    id: "titanic",
    name: "Titanic",
    emoji: "🚢",
    title: "Titanic Tetris",
    header: null,
    mascot: null,
    background: "linear-gradient(#0b1d3a, #14395f 55%, #1d5b82)",
    // empty water, then: gold, funnel buff, hull navy, lifeboat white, iceberg blue, deck teak, funnel red
    colors: ["#0f2747", "#e6b422", "#d98b3a", "#264b8f", "#f4efe1", "#8fd3f4", "#8b5a2b", "#b22b2b"],
    pausedText: "All aboard!",
    gameOverText: "Iceberg ahead!",
    textColor: "#f2d98c",
    buttonColor: "#f2d98c",
  },
};

export const DEFAULT_THEME = "pawpatrol";
