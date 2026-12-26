import { apiAssetUrl } from "../config/api";

export default function PostCard({
  post,
  isLiking,
  isMenuOpen,
  isDeleting,
  onOpenProfile,
  onToggleMenu,
  onDelete,
  onLike,
  onOpenComments,
}) {
  return (
    <article className="post-card" key={post.id}>
      <div className="post-author-row">
        <div className="avatar">
          <span className="post-avatar-fallback">
            {(post.username || "P").charAt(0).toUpperCase()}
          </span>
          {post.profilePhotoUrl && (
            <img
              src={apiAssetUrl(post.profilePhotoUrl)}
              alt=""
              onError={(event) => { event.currentTarget.style.display = "none"; }}
            />
          )}
        </div>

        <div className="post-author">
          <button
            type="button"
            className="post-author-profile-link"
            disabled={!post.username}
            onClick={() => onOpenProfile(post.username)}
          >
            {post.username || "PowerMe member"}
          </button>
          <span>{post.createdAt ? new Date(post.createdAt).toLocaleString() : ""}</span>
        </div>

        {post.owned && (
          <div className="post-menu-wrap">
            <button
              type="button"
              className="post-menu-button"
              aria-label="Post options"
              aria-expanded={isMenuOpen}
              onClick={onToggleMenu}
            >
              ⋯
            </button>
            {isMenuOpen && (
              <div className="post-menu-dropdown">
                <button type="button" disabled={isDeleting} onClick={onDelete}>
                  {isDeleting ? "Deleting..." : "Delete post"}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {post.content && <p className="post-content">{post.content}</p>}

      {post.imageUrl && (
        <div className="post-image-frame">
          <img
            className="post-image"
            src={apiAssetUrl(post.imageUrl)}
            alt={`Post by ${post.username || "PowerMe member"}`}
          />
        </div>
      )}

      {post.videoUrl && (
        <div className="post-video-frame">
          <video
            src={apiAssetUrl(post.videoUrl)}
            controls
            playsInline
            preload="metadata"
            aria-label={`Video post by ${post.username || "PowerMe member"}`}
          />
        </div>
      )}

      <div className="post-actions">
        <button
          type="button"
          className={`like-button ${post.liked ? "is-liked" : ""}`}
          onClick={onLike}
          disabled={isLiking}
          aria-pressed={Boolean(post.liked)}
          aria-label={post.liked ? `Unlike post by ${post.username}` : `Like post by ${post.username}`}
        >
          <span className="heart-icon" aria-hidden="true">{post.liked ? "♥" : "♡"}</span>
        </button>
        <span className="action-count" aria-label={`${Number(post.likeCount || 0)} likes`}>
          {Number(post.likeCount || 0)}
        </span>

        <button
          type="button"
          className="comment-action-button"
          onClick={onOpenComments}
          aria-label={`Comment on post by ${post.username}`}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-5.2A7.5 7.5 0 1 1 20 11.5Z" /></svg>
        </button>
        <span className="action-count" aria-label={`${Number(post.commentCount || 0)} comments`}>
          {Number(post.commentCount || 0)}
        </span>
      </div>
    </article>
  );
}
