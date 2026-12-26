const MAX_SQUAT_CLIP_SECONDS = 20;

export default function SquatCoachPage({
  onBack,
  handleSquatCoachAnalyze,
  squatCoachCameraView,
  setSquatCoachCameraView,
  squatCoachInputRef,
  handleSquatCoachVideoChange,
  squatCoachPreviewUrl,
  handleSquatCoachMetadata,
  squatCoachVideo,
  squatCoachDuration,
  clearSquatCoachVideo,
  squatCoachError,
  squatCoachAnalyzing,
  squatCoachResult,
}) {
  return (
    <section className="squat-coach-page">
      <button type="button" className="profile-page-back" onClick={onBack}>← Back to feed</button>
      <header className="squat-coach-hero">
        <div>
          <span className="workout-kicker">POWERME MOVEMENT LAB</span>
          <h1>Squat technique check</h1>
          <p>Upload a short clip to track your reps and get movement cues from your squat footage.</p>
          <div className="squat-coach-stack"><span>OpenCV</span><span>MediaPipe pose</span><span>NumPy cues</span><span>PyTorch training ready</span></div>
        </div>
        <span className="squat-coach-hero-mark" aria-hidden="true"><svg viewBox="0 0 48 48"><path d="M7 17h34M12 17v7m24-7v7M9 25h30m-24 0 3 9m18-9-3 9m-15 0 9 4 9-4m-18 0-4 7m22-7 4 7M18 10v7m12-7v7" /></svg></span>
      </header>

      <div className="squat-coach-layout">
        <section className="workout-section squat-upload-card" aria-labelledby="squat-upload-heading">
          <div className="workout-section-heading"><div><span className="workout-kicker">YOUR VIDEO</span><h2 id="squat-upload-heading">Upload a squat set</h2></div><span className="squat-private-pill">Private analysis</span></div>
          <form className="squat-upload-form" onSubmit={handleSquatCoachAnalyze}>
            <label className="squat-camera-field" htmlFor="squat-camera-view">Camera view
              <select id="squat-camera-view" value={squatCoachCameraView} onChange={(event) => setSquatCoachCameraView(event.target.value)}>
                <option value="side">Side view · depth and torso</option>
                <option value="front">Front view · knee tracking</option>
                <option value="auto">Not sure · general rep tracking</option>
              </select>
            </label>
            <input ref={squatCoachInputRef} className="squat-video-input" id="squat-video-file" type="file" accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm" onChange={handleSquatCoachVideoChange} />
            {squatCoachPreviewUrl ? <div className="squat-video-preview-wrap">
              <video className="squat-video-preview" src={squatCoachPreviewUrl} controls playsInline preload="metadata" onLoadedMetadata={handleSquatCoachMetadata} />
              <div className="squat-video-file-meta"><span>{squatCoachVideo?.name}</span><span>{squatCoachDuration ? `${squatCoachDuration.toFixed(1)} sec` : "Reading video…"}</span></div>
              <button type="button" className="squat-clear-video" onClick={clearSquatCoachVideo}>Remove video</button>
            </div> : <label className="squat-video-drop" htmlFor="squat-video-file">
              <span className="squat-upload-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 16V4m-5 5 5-5 5 5M4 15v5h16v-5" /></svg></span>
              <strong>Choose a squat video</strong><small>MP4, MOV, or WebM · up to 20 sec · 50 MB max</small>
              <span className="squat-browse-button">Browse videos</span>
            </label>}
            {squatCoachError && <div className="inline-error squat-coach-error" role="alert">{squatCoachError}</div>}
            <button type="submit" className="squat-analyze-button" disabled={!squatCoachVideo || squatCoachAnalyzing || squatCoachDuration > MAX_SQUAT_CLIP_SECONDS}>
              {squatCoachAnalyzing ? <><span className="loading-spinner" aria-hidden="true" /> Analyzing your squat…</> : <><span aria-hidden="true">✦</span> Analyze technique</>}
            </button>
            <p className="squat-upload-note">Your clip is analyzed for feedback and is not added to your feed. For the clearest cues, use a stable camera at hip height and keep your full body in frame.</p>
          </form>
        </section>

        <section className={`workout-section squat-results-card${squatCoachResult ? " has-squat-results" : ""}`} aria-live="polite">
          {squatCoachResult ? <>
            <div className="workout-section-heading"><div><span className="workout-kicker">ANALYSIS READY</span><h2>Your squat notes</h2></div><span className="squat-model-status">{squatCoachResult.model_status === "trained" ? "PyTorch model" : "Pose analysis"}</span></div>
            <div className="squat-result-stats">
              <article><span>REPS TRACKED</span><strong>{Number(squatCoachResult.reps_detected || 0)}</strong></article>
              <article><span>FRAMES READ</span><strong>{Number(squatCoachResult.frames_analyzed || 0)}</strong></article>
              <article><span>CLIP LENGTH</span><strong>{Number(squatCoachResult.duration_seconds || 0).toFixed(1)}<small> sec</small></strong></article>
            </div>
            {Array.isArray(squatCoachResult.feedback) && squatCoachResult.feedback.length ? <div className="squat-feedback-list">
              {squatCoachResult.feedback.map((cue, index) => <article className={`squat-feedback-item is-${cue.severity || "info"}`} key={`${cue.code || cue.title}-${index}`}>
                <span className="squat-feedback-mark" aria-hidden="true">{cue.severity === "watch" ? "!" : cue.severity === "good" ? "✓" : "↗"}</span>
                <div><strong>{cue.title}</strong><p>{cue.detail}</p></div>
              </article>)}
            </div> : <div className="squat-result-empty"><strong>No clear movement cues found</strong><p>Try a brighter, steadier clip with your full body in frame.</p></div>}
            <p className="squat-result-disclaimer">Computer vision can miss details because of camera angle, clothing, or occlusion. Use these cues as a training aid, not a substitute for a qualified coach.</p>
          </> : <div className="squat-result-empty squat-result-placeholder"><span className="squat-placeholder-icon" aria-hidden="true">⌁</span><strong>Your feedback will appear here</strong><p>We’ll look for your squat reps and highlight movement patterns the selected camera view can assess.</p><div className="squat-analyze-steps"><span><b>01</b> Upload a clip</span><span><b>02</b> Pick the camera view</span><span><b>03</b> Review cues</span></div></div>}
        </section>
      </div>
    </section>
  );
}
