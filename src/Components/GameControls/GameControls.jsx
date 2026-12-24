import "./GameControls.css";

export default function GameControls({ children }) {
  return (
    <section className="game-controls" aria-label="Controls">
      <h3 className="game-controls-title">Controls</h3>
      <div className="game-controls-body">{children}</div>
    </section>
  );
}
