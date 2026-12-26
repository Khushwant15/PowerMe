import { apiAssetUrl } from "../config/api";

export default function MessagesDialog({
  isOpen,
  closeMessages,
  activeConversation,
  setActiveConversation,
  setConversationMessages,
  loadMessageConversations,
  peerPresence,
  callStarting,
  callError,
  activeCall,
  startVoiceCall,
  messageConversationsLoading,
  messageConversations,
  openDirectConversation,
  conversationListFailure,
  conversationsHasMore,
  conversationsPage,
  conversationsLoadingMore,
  directMessageError,
  conversationLoadFailure,
  loadConversationMessages,
  conversationHasOlder,
  conversationTotalMessages,
  conversationMessages,
  conversationOlderLoading,
  loadOlderConversationMessages,
  conversationLoading,
  profile,
  handleSendDirectMessage,
  directMessageDraft,
  handleMessageDraftChange,
  messageSending,
}) {
  if (!isOpen) return null;

  return (
    <div
      className="messages-dialog-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Messages"
      onMouseDown={(event) => { if (event.target === event.currentTarget) closeMessages(); }}
    >
      <section className="messages-dialog">
        <header className="messages-dialog-header">
          {activeConversation ? (
            <button type="button" className="messages-back-button" onClick={() => { setActiveConversation(null); setConversationMessages([]); loadMessageConversations(); }} aria-label="Back to conversations">←</button>
          ) : <span className="messages-header-spacer" />}
          <div className="messages-header-title">
            <h2>{activeConversation?.username || "Messages"}</h2>
            {activeConversation && <small className={`message-presence ${peerPresence.online ? "is-online" : ""}`}>
              <span aria-hidden="true" />
              {peerPresence.typing ? "Typing…" : peerPresence.online ? "Online" : activeConversation.fullName || "Offline"}
            </small>}
            {activeConversation && callStarting && <small className="call-setup-status" role="status"><span className="loading-spinner" aria-hidden="true" />Starting voice call…</small>}
            {activeConversation && callError && !activeCall && <small className="message-call-error" role="alert">{callError}</small>}
          </div>
          <div className="messages-header-actions">
            {activeConversation && <button type="button" className="voice-call-button" onClick={startVoiceCall} disabled={Boolean(activeCall) || callStarting} aria-label={callStarting ? "Starting voice call" : "Start voice call"} title={callStarting ? "Starting voice call" : "Voice call"}>
              <span className="voice-call-glyph" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.8a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.84.58 2.8.7A2 2 0 0 1 22 16.92z"/><path d="M14.05 4a8 8 0 0 1 5.95 5.95M14.05 8a4 4 0 0 1 1.95 1.95"/></svg></span>
            </button>}
            <button type="button" onClick={closeMessages} aria-label="Close messages">×</button>
          </div>
        </header>

        <div className={`messages-layout ${activeConversation ? "conversation-open" : ""}`}>
          <aside className="message-inbox" aria-label="Conversations">
            {messageConversationsLoading && messageConversations.length === 0 ? (
              <p className="messages-placeholder loading-state" role="status"><span className="loading-spinner" aria-hidden="true" />Loading conversations…</p>
            ) : messageConversations.length ? <>
              {messageConversations.map((conversation) => (
                <button key={conversation.userId} type="button" className={`message-conversation-item ${activeConversation?.userId === conversation.userId ? "is-active" : ""}`} onClick={() => openDirectConversation({ id: conversation.userId, username: conversation.username, fullName: conversation.fullName, profilePhotoUrl: conversation.profilePhotoUrl })}>
                  <span className="message-avatar">{conversation.profilePhotoUrl ? <img src={apiAssetUrl(conversation.profilePhotoUrl)} alt="" onError={(event) => { event.currentTarget.style.display = "none"; }} /> : (conversation.username || "P").charAt(0).toUpperCase()}</span>
                  <span className="message-conversation-copy"><strong>{conversation.username}</strong><small>{conversation.latestMessage}</small></span>
                  {conversation.unreadCount > 0 && <span className="message-unread-count">{conversation.unreadCount}</span>}
                </button>
              ))}
              {conversationListFailure && <div className="inline-error message-error-panel" role="alert"><span>{conversationListFailure.message}</span><button type="button" onClick={() => loadMessageConversations(conversationListFailure.page, conversationListFailure.append)}>Retry</button></div>}
              {conversationsHasMore && !conversationListFailure && <button type="button" className="pagination-control message-pagination" onClick={() => loadMessageConversations(conversationsPage + 1, true)} disabled={conversationsLoadingMore}>{conversationsLoadingMore && <span className="loading-spinner" aria-hidden="true" />}{conversationsLoadingMore ? "Loading conversations…" : "Load more conversations"}</button>}
            </> : conversationListFailure ? (
              <div className="inline-error message-error-panel" role="alert"><span>{conversationListFailure.message}</span><button type="button" onClick={() => loadMessageConversations(conversationListFailure.page, conversationListFailure.append)}>Retry</button></div>
            ) : <p className="messages-placeholder">No conversations yet. Open a profile and send a message to start one.</p>}
          </aside>

          <section className="message-thread" aria-label="Conversation">
            {!activeConversation ? (
              <div className="message-thread-empty"><span aria-hidden="true">✉</span><strong>Your messages</strong><p>Choose a conversation or send a message from someone’s profile.</p>{directMessageError && <p className="messages-error">{directMessageError}</p>}</div>
            ) : <>
              <div className="message-thread-list">
                {directMessageError && <p className="messages-error" role="alert">{directMessageError}</p>}
                {conversationLoadFailure && <div className="inline-error message-error-panel" role="alert"><span>{conversationLoadFailure.message}</span><button type="button" onClick={() => loadConversationMessages(activeConversation.userId, conversationLoadFailure.page, conversationLoadFailure.appendOlder)}>Retry</button></div>}
                {(conversationHasOlder || conversationTotalMessages > conversationMessages.length) && !conversationLoadFailure && <button type="button" className="pagination-control message-pagination older-messages-control" onClick={loadOlderConversationMessages} disabled={conversationOlderLoading}>{conversationOlderLoading && <span className="loading-spinner" aria-hidden="true" />}{conversationOlderLoading ? "Loading previous messages…" : `Load previous messages${conversationTotalMessages > conversationMessages.length ? ` · ${conversationTotalMessages - conversationMessages.length} older` : ""}`}</button>}
                {conversationLoading ? <p className="messages-placeholder loading-state" role="status"><span className="loading-spinner" aria-hidden="true" />Loading messages…</p> : conversationMessages.length ? conversationMessages.map((directMessage) => {
                  const isMine = directMessage.senderId === profile?.id || directMessage.senderUsername === profile?.username;
                  return <article key={directMessage.id} className={`chat-message ${isMine ? "is-mine" : "is-theirs"}`}>
                    <p>{directMessage.content}</p>
                    <time>{new Date(directMessage.createdAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</time>
                  </article>;
                }) : conversationLoadFailure ? null : <p className="messages-placeholder">Start the conversation with {activeConversation.username}.</p>}
              </div>
              <form className="message-compose" onSubmit={handleSendDirectMessage}>
                <input type="text" value={directMessageDraft} onChange={(event) => handleMessageDraftChange(event.target.value)} placeholder="Write a message…" maxLength={2000} required aria-label="Write a message" />
                <button type="submit" disabled={messageSending || !directMessageDraft.trim()} aria-label={messageSending ? "Sending message" : "Send message"} title={messageSending ? "Sending message" : "Send message"}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></svg>
                </button>
              </form>
            </>}
          </section>
        </div>
      </section>
    </div>
  );
}
