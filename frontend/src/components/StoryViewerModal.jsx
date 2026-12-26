import { apiAssetUrl } from "../config/api";

export default function StoryViewerModal({
  storyViewer,
  stories,
  getOrderedStories,
  getStoriesForAuthor,
  closeStoryViewer,
  storyMenuOpen,
  setStoryMenuOpen,
  isStoryOwned,
  deletingStories,
  handleDeleteStory,
  openStoryViewer,
  likingStories,
  handleToggleStoryLike,
  openStoryViewers,
  storyViewersOpen,
  setStoryViewersOpen,
  storyViewers,
  storyViewersLoading,
  storyViewersError,
  openPublicProfile,
}) {
  const orderedStories = getOrderedStories(stories);
  const currentOrderedIndex = orderedStories.findIndex((story) => story.id === storyViewer.id);
  const currentAuthorStories = getStoriesForAuthor(stories, storyViewer.username);
  const currentAuthorIndex = currentAuthorStories.findIndex((story) => story.id === storyViewer.id);

  return (
    <div
      className="story-viewer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`${storyViewer.username}'s Vibe`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeStoryViewer();
      }}
    >
      <section
        className="story-viewer"
        onMouseDown={(event) => {
          if (storyMenuOpen && !event.target.closest(".story-menu-wrap")) {
            setStoryMenuOpen(false);
          }
        }}
      >
        {currentAuthorStories.length > 0 && (
          <div className="story-progress-bars" aria-label="Vibe segments">
            {currentAuthorStories.map((segment, segmentIndex) => (
              <button
                key={segment.id}
                type="button"
                className={`story-progress-segment ${segmentIndex < currentAuthorIndex ? "is-done" : ""} ${segmentIndex === currentAuthorIndex ? "is-active" : ""}`}
                onClick={() => openStoryViewer(segment)}
                aria-label={`View Vibe ${segmentIndex + 1} of ${currentAuthorStories.length}`}
              />
            ))}
          </div>
        )}

        <div className="story-viewer-topbar">
          <strong>{storyViewer.username}</strong>
          <span>{new Date(storyViewer.createdAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</span>
          {currentAuthorStories.length > 1 && (
            <span className="story-counter">{currentAuthorIndex + 1} / {currentAuthorStories.length}</span>
          )}
          <div className="story-viewer-topbar-actions">
            {isStoryOwned(storyViewer) && (
              <div className="story-menu-wrap">
                <button
                  type="button"
                  className="story-menu-button"
                  aria-label="Vibe options"
                  aria-expanded={storyMenuOpen}
                  onClick={() => setStoryMenuOpen((current) => !current)}
                >
                  ⋯
                </button>
                {storyMenuOpen && (
                  <div className="story-menu-dropdown">
                    <button
                      type="button"
                      disabled={deletingStories.includes(storyViewer.id)}
                      onClick={() => handleDeleteStory(storyViewer.id)}
                    >
                      {deletingStories.includes(storyViewer.id) ? "Deleting..." : "Delete Vibe"}
                    </button>
                  </div>
                )}
              </div>
            )}
            <button type="button" className="story-close-button" onClick={closeStoryViewer} aria-label="Close Vibe">×</button>
          </div>
        </div>

        {storyViewer.videoUrl ? (
          <video src={apiAssetUrl(storyViewer.videoUrl)} controls autoPlay playsInline />
        ) : (
          <img src={apiAssetUrl(storyViewer.imageUrl)} alt={`Vibe by ${storyViewer.username}`} />
        )}

        <div className="story-viewer-controls">
          <button
            type="button"
            onClick={() => {
              if (currentOrderedIndex > 0) openStoryViewer(orderedStories[currentOrderedIndex - 1]);
            }}
            disabled={currentOrderedIndex <= 0}
            aria-label="Previous Vibe"
          >‹</button>
          <button
            type="button"
            onClick={() => {
              if (currentOrderedIndex >= 0 && currentOrderedIndex < orderedStories.length - 1) {
                openStoryViewer(orderedStories[currentOrderedIndex + 1]);
              }
            }}
            disabled={currentOrderedIndex < 0 || currentOrderedIndex >= orderedStories.length - 1}
            aria-label="Next Vibe"
          >›</button>
        </div>

        <div className="story-viewer-footer">
          <button
            type="button"
            className={`story-like-button ${storyViewer.liked ? "is-liked" : ""}`}
            onClick={() => handleToggleStoryLike(storyViewer)}
            disabled={likingStories.includes(storyViewer.id)}
            aria-pressed={Boolean(storyViewer.liked)}
            aria-label={storyViewer.liked ? `Unlike Vibe by ${storyViewer.username}` : `Like Vibe by ${storyViewer.username}`}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78Z" />
            </svg>
            <span>{Number(storyViewer.likeCount || 0)}</span>
          </button>
          {isStoryOwned(storyViewer) && (
            <button type="button" className="story-viewers-trigger" onClick={() => openStoryViewers(storyViewer.id)} aria-label="See who watched this Vibe">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              <span>{Number(storyViewer.viewCount || 0)} {Number(storyViewer.viewCount || 0) === 1 ? "view" : "views"}</span>
            </button>
          )}
        </div>

        {storyViewersOpen && (
          <div className="story-viewers-backdrop" onMouseDown={(event) => {
            if (event.target === event.currentTarget) setStoryViewersOpen(false);
          }}>
            <div className="story-viewers-sheet" role="region" aria-label="Vibe viewers">
              <div className="story-viewers-header">
                <strong>Watched by ({storyViewers.length})</strong>
                <button type="button" onClick={() => setStoryViewersOpen(false)} aria-label="Close viewers list">×</button>
              </div>
              <div className="story-viewers-list">
                {storyViewersLoading ? (
                  <p className="story-viewers-empty">Loading…</p>
                ) : storyViewersError ? (
                  <p className="story-viewers-empty">{storyViewersError}</p>
                ) : storyViewers.length ? (
                  storyViewers.map((viewer) => (
                    <button
                      key={viewer.id}
                      type="button"
                      className="story-viewer-person"
                      onClick={() => { closeStoryViewer(); openPublicProfile(viewer.username); }}
                    >
                      <span className="search-result-avatar">
                        {(viewer.username || "P").charAt(0).toUpperCase()}
                        {viewer.profilePhotoUrl && (
                          <img
                            src={apiAssetUrl(viewer.profilePhotoUrl)}
                            alt=""
                            onError={(event) => { event.currentTarget.style.display = "none"; }}
                          />
                        )}
                      </span>
                      <span className="story-viewer-person-info">
                        <strong>{viewer.username}</strong>
                        {viewer.fullName && <small>{viewer.fullName}</small>}
                      </span>
                      <span className="story-viewer-time">
                        {viewer.viewedAt ? new Date(viewer.viewedAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : ""}
                      </span>
                    </button>
                  ))
                ) : (
                  <p className="story-viewers-empty">No one has watched this Vibe yet.</p>
                )}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
