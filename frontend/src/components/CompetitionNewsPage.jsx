export default function CompetitionNewsPage({ competitions, onBack }) {
  return (
    <section className="competition-page">
      <button type="button" className="profile-page-back" onClick={onBack}>← Back to feed</button>
      <section className="competition-hub competition-page-hub" aria-label="Upcoming powerlifting competitions">
        <header className="competition-hub-heading">
          <div>
            <span className="competition-hub-kicker">POWERLIFTING · MEET CALENDAR</span>
            <h1>Competition news</h1>
            <p>Keep an eye on the meets ahead and plan your next training block.</p>
          </div>
          <span className="competition-hub-count">{String(competitions.length).padStart(2, "0")} EVENTS</span>
        </header>
        <div className="competition-hub-grid">
          {competitions.map((competition, index) => (
            <article className="competition-feature-card" key={competition.title}>
              <div className="competition-feature-art">
                <span className="competition-date-badge">{competition.dateBadge}</span>
                <span className="competition-year-label">{competition.yearLabel}</span>
                <svg viewBox="0 0 160 72" aria-hidden="true" className="competition-barbell-art">
                  <path d="M16 36h128M28 20v32M38 14v44M48 24v24M112 24v24M122 14v44M132 20v32" />
                </svg>
                <span className="competition-art-index">PM / {String(index + 1).padStart(2, "0")}</span>
              </div>
              <div className="competition-feature-body">
                <div className="competition-feature-status"><span className="competition-status-dot" />{competition.status}</div>
                <h2>{competition.title}</h2>
                <p className="competition-feature-date">{competition.date}</p>
                <p className="competition-feature-location">{competition.location}</p>
                <p className="competition-feature-detail">{competition.detail}</p>
                <a href={competition.url} target="_blank" rel="noreferrer">View official details <span aria-hidden="true">↗</span></a>
              </div>
            </article>
          ))}
        </div>
      </section>
    </section>
  );
}
