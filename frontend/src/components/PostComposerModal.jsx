const MAX_POST_VIDEO_DURATION_SECONDS = 20;

function isSupportedPostVideoSize(width, height) {
  return width === 1080 && (height === 1920 || height === 1350);
}

export default function PostComposerModal({
  isOpen,
  closePostComposer,
  composerMode,
  setComposerMode,
  handleCreatePost,
  handleChoosePostPhoto,
  photoPreview,
  photoPreviewReady,
  setPhotoPreviewReady,
  setError,
  photo,
  content,
  setContent,
  publishing,
  videoPreview,
  setVideoPreview,
  setVideoFile,
  setVideoDurationSeconds,
  setVideoDimensions,
  setPostVideoPreviewError,
  videoFile,
  postVideoPreviewError,
  videoDurationSeconds,
  videoDimensions,
  handleCreateVideo,
}) {
  if (!isOpen) return null;

  return (
    <div
      className="post-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Create a post or video"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closePostComposer();
      }}
    >
      <section className="create-post-modal">
        <div className="create-post-modal-header">
          {composerMode !== "choose" && <button type="button" className="create-post-modal-back" onClick={() => setComposerMode("choose")}>Back</button>}
          <h2>{composerMode === "choose" ? "Create" : composerMode === "post" ? "Create post" : "Create video"}</h2>
          <button type="button" className="create-post-modal-close" onClick={closePostComposer} aria-label="Close">×</button>
        </div>

        {composerMode === "choose" ? (
          <div className="composer-choice-grid">
            <button type="button" className="composer-choice-card" onClick={() => setComposerMode("post")}>
              <span className="composer-choice-badge">PHOTO</span>
              <strong>Post</strong>
              <small>Share a photo with your community.</small>
            </button>
            <button type="button" className="composer-choice-card" onClick={() => setComposerMode("video")}>
              <span className="composer-choice-badge">VIDEO</span>
              <strong>Video</strong>
              <small>Share an MP4 clip up to 20 seconds.</small>
            </button>
          </div>
        ) : composerMode === "post" ? (
          <form onSubmit={handleCreatePost}>
            <input id="modal-post-photo-input" className="hidden-file-input" type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={handleChoosePostPhoto} />
            {photoPreview ? (
              <div className="modal-photo-preview">
                <div className="media-preview-heading"><span>POST PREVIEW</span><strong>Review your photo before posting</strong></div>
                <img
                  src={photoPreview}
                  alt="Selected photo preview before posting"
                  onLoad={() => setPhotoPreviewReady(true)}
                  onError={() => { setPhotoPreviewReady(false); setError("This photo could not be previewed. Choose another image."); }}
                />
                <p className={`media-preview-status${photoPreviewReady ? " is-ready" : ""}`} role="status">
                  {photoPreviewReady ? `Ready to post · ${photo?.name || "Selected photo"}` : <><span className="loading-spinner" aria-hidden="true" />Preparing photo preview…</>}
                </p>
                <textarea className="post-caption-input" value={content} onChange={(event) => setContent(event.target.value)} placeholder="Write a caption... (optional)" rows={3} maxLength={2000} />
              </div>
            ) : (
              <label className="modal-photo-picker" htmlFor="modal-post-photo-input">
                <span className="modal-photo-plus">+</span>
                <strong>Select photo</strong>
              </label>
            )}
            <div className="create-post-modal-actions">
              {photoPreview && <label className="change-photo-button" htmlFor="modal-post-photo-input">Change photo</label>}
              <button type="submit" className="primary-button" disabled={publishing || !photo || !photoPreviewReady}>
                {publishing ? "Posting..." : "Post photo"}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleCreateVideo}>
            <input
              id="modal-post-video-input"
              className="hidden-file-input"
              type="file"
              accept="video/mp4,.mp4"
              onChange={(event) => {
                const selected = event.target.files?.[0] || null;
                event.target.value = "";
                if (videoPreview) URL.revokeObjectURL(videoPreview);
                setVideoFile(selected);
                setVideoDurationSeconds(null);
                setVideoDimensions(null);
                setVideoPreview(selected ? URL.createObjectURL(selected) : "");
                setPostVideoPreviewError("");
                setError("");
              }}
            />
            {videoPreview ? (
              <div className="modal-video-preview">
                <div className="media-preview-heading"><span>VIDEO PREVIEW</span><strong>Review your video before posting</strong></div>
                <video
                  src={videoPreview}
                  controls
                  playsInline
                  preload="metadata"
                  onLoadedMetadata={(event) => {
                    const video = event.currentTarget;
                    const duration = video.duration;
                    setVideoDurationSeconds(Number.isFinite(duration) ? duration : null);
                    setVideoDimensions(video.videoWidth > 0 && video.videoHeight > 0 ? { width: video.videoWidth, height: video.videoHeight } : null);
                  }}
                  onError={() => {
                    setVideoDurationSeconds(null);
                    setVideoDimensions(null);
                    setPostVideoPreviewError("This MP4 video could not be previewed. Choose another video.");
                  }}
                />
                {postVideoPreviewError && <p className="media-preview-error" role="alert">{postVideoPreviewError}</p>}
                {videoFile && !postVideoPreviewError && <p className="media-preview-status is-ready" role="status">Previewing · {videoFile.name}</p>}
                <p className={`video-duration-status ${videoDurationSeconds > MAX_POST_VIDEO_DURATION_SECONDS ? "is-too-long" : ""}`}>
                  {videoDurationSeconds === null
                    ? "Reading video duration..."
                    : videoDurationSeconds > MAX_POST_VIDEO_DURATION_SECONDS
                      ? `This video is ${videoDurationSeconds.toFixed(1)}s. Choose one that is 20 seconds or shorter.`
                      : `Video length: ${videoDurationSeconds.toFixed(1)}s / maximum 20s`}
                </p>
                <p className={`video-duration-status ${videoDimensions && !isSupportedPostVideoSize(videoDimensions.width, videoDimensions.height) ? "is-too-long" : ""}`}>
                  {videoDimensions
                    ? isSupportedPostVideoSize(videoDimensions.width, videoDimensions.height)
                      ? `Resolution: ${videoDimensions.width}x${videoDimensions.height}`
                      : `Resolution ${videoDimensions.width}x${videoDimensions.height} is not supported. Use 1080x1920 or 1080x1350.`
                    : "Reading video dimensions..."}
                </p>
                <textarea className="post-caption-input" value={content} onChange={(event) => setContent(event.target.value)} placeholder="Write a caption... (optional)" rows={3} maxLength={2000} />
              </div>
            ) : (
              <label className="modal-video-picker" htmlFor="modal-post-video-input">
                <span className="modal-video-play" aria-hidden="true">MP4</span>
                <strong>Select MP4 video</strong>
                <small>H.264 MP4 · AAC 44.1 kHz · 30 fps minimum · 1080x1920 or 1080x1350 · maximum 20 seconds / 50 MB</small>
              </label>
            )}
            <div className="create-post-modal-actions">
              {videoPreview && <label className="change-photo-button" htmlFor="modal-post-video-input">Change video</label>}
              <button
                type="submit"
                className="primary-button"
                disabled={publishing || !videoFile || Boolean(postVideoPreviewError) || !Number.isFinite(videoDurationSeconds) || videoDurationSeconds > MAX_POST_VIDEO_DURATION_SECONDS || !videoDimensions || !isSupportedPostVideoSize(videoDimensions.width, videoDimensions.height)}
              >
                {publishing ? "Uploading..." : "Post video"}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
