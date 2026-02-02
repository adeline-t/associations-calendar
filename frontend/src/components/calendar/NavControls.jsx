export default function NavControls({ label, onPrev, onNext }) {
  return (
    <div className="nav-controls">
      <button className="nav-button" onClick={onPrev}>
        ‹
      </button>

      <span className="nav-label">{label}</span>

      <button className="nav-button" onClick={onNext}>
        ›
      </button>
    </div>
  );
}
