export default function SectionMarker({ no, label, note, light = false, actions = null }) {
  const withActions = Boolean(actions);
  return (
    <div
      className={`section-marker${light ? ' section-marker--light' : ''}${withActions ? ' section-marker--actions' : ''}`}
    >
      <span className="section-marker__no">({no})</span>
      <span className="section-marker__label">{label}</span>
      <span className="section-marker__line" aria-hidden="true" />
      {note ? <span className="section-marker__note">{note}</span> : null}
      {withActions ? <div className="section-marker__actions">{actions}</div> : null}
    </div>
  );
}
