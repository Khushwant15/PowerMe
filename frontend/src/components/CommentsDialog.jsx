export default function CommentsDialog({
  commentPost,
  setCommentPost,
  commentPagesByPost,
  loadOlderComments,
  commentsByPost,
  openPostComments,
  token,
  handleAddComment,
  commentDrafts,
  setCommentDrafts,
}) {
  if (!commentPost) return null;

  const page = commentPagesByPost[commentPost.id];
  const comments = commentsByPost[commentPost.id] || [];

  return (
    <div
      className="comment-dialog-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Comments on ${commentPost.username}'s post`}
      onMouseDown={(event) => { if (event.target === event.currentTarget) setCommentPost(null); }}
    >
      <section className="comment-dialog">
        <div className="comment-dialog-header"><strong>Comments</strong><button type="button" onClick={() => setCommentPost(null)} aria-label="Close comments">×</button></div>
        <div className="comment-dialog-post"><strong>{commentPost.username}</strong>{commentPost.content && <p>{commentPost.content}</p>}</div>
        <div className="comment-dialog-list">
          {page?.hasMore && !page?.error && <button type="button" className="pagination-control comment-pagination" onClick={() => loadOlderComments(commentPost.id)} disabled={page?.loading}>{page?.loading && <span className="loading-spinner" aria-hidden="true" />}{page?.loading ? "Loading older comments…" : "Load older comments"}</button>}
          {page?.loading && !comments.length ? (
            <p className="no-comments loading-state" role="status"><span className="loading-spinner" aria-hidden="true" />Loading comments…</p>
          ) : comments.length ? comments.map((comment) => (
            <div className="comment-item" key={comment.id}><strong>{comment.username}</strong><span>{comment.createdAt ? new Date(comment.createdAt).toLocaleString() : ""}</span><p>{comment.content}</p></div>
          )) : page?.error ? (
            <div className="inline-error comment-load-error" role="alert"><span>{page.error}</span><button type="button" onClick={() => openPostComments(commentPost)}>Retry</button></div>
          ) : <p className="no-comments">No comments yet</p>}
          {comments.length > 0 && page?.error && <div className="inline-error comment-load-error" role="alert"><span>{page.error}</span><button type="button" onClick={() => loadOlderComments(commentPost.id)}>Retry</button></div>}
        </div>
        {token && <form className="comment-form" onSubmit={(event) => handleAddComment(event, commentPost.id)}>
          <input
            autoFocus
            type="text"
            value={commentDrafts[commentPost.id] || ""}
            onChange={(event) => setCommentDrafts((current) => ({ ...current, [commentPost.id]: event.target.value }))}
            placeholder="Your thoughts..."
            aria-label="Your thoughts"
            maxLength={1000}
            required
          />
        </form>}
      </section>
    </div>
  );
}
