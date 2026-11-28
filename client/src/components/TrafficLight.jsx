const LABELS = {
  GREEN: 'Green: on track, on budget',
  YELLOW: 'Yellow: time or budget at risk',
  RED: 'Red: time or budget not met',
};

/** Red / yellow / green light. With no status (no follow-ups yet) all lights are off (gray). */
export default function TrafficLight({ status, showLabel = false }) {
  const label = LABELS[status] || 'No status yet';
  return (
    <span className="traffic-wrap">
      <span className="traffic" role="img" aria-label={`Status: ${label}`} title={label}>
        {['RED', 'YELLOW', 'GREEN'].map((c) => <span key={c} className={`${c} ${status === c ? 'on' : ''}`} />)}
      </span>
      {showLabel && <span className="traffic-label muted">{label}</span>}
    </span>
  );
}
