
import { useCallback, useEffect, useState } from "react";
import "./App.css";

const API_BASE_URL = "http://localhost:8080/api";

function App() {
  const [posts, setPosts] = useState([]);
  const [token, setToken] = useState(
    () => sessionStorage.getItem("powermeToken") || ""
  );

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [content, setContent] = useState("");

  const [loading, setLoading] = useState(true);
  const [loginLoading, setLoginLoading] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [likingPosts, setLikingPosts] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadPosts = useCallback(async () => {
    try {
      setError("");

      const response = await fetch(`${API_BASE_URL}/posts`, {
        headers: token
          ? { Authorization: `Bearer ${token}` }
          : {},
      });

      if (!response.ok) {
        throw new Error(`Unable to load posts (${response.status}).`);
      }

      const data = await response.json();
      setPosts(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        `${err.message} Make sure the PowerMe backend is running on port 8080.`
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  async function handleLogin(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoginLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || data.error || "Login failed. Check your credentials."
        );
      }

      const receivedToken = data.token || data.accessToken || data.jwt;

      if (!receivedToken) {
        throw new Error(
          "Login succeeded, but no token was found in the response. Check your backend login response."
        );
      }

      sessionStorage.setItem("powermeToken", receivedToken);
      setToken(receivedToken);
      setPassword("");
      setMessage("Logged in successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoginLoading(false);
    }
  }

  function handleLogout() {
    sessionStorage.removeItem("powermeToken");
    setToken("");
    setMessage("You have logged out.");
    setError("");
  }

  async function handleCreatePost(event) {
    event.preventDefault();

    if (!token) {
      setError("Please log in before publishing a post.");
      return;
    }

    const trimmedContent = content.trim();

    if (!trimmedContent) {
      setError("Write something before publishing.");
      return;
    }

    setPublishing(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API_BASE_URL}/posts`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content: trimmedContent }),
      });

      const data = await response.json().catch(() => ({}));

      if (response.status === 401 || response.status === 403) {
        throw new Error("Your session may have expired. Please log in again.");
      }

      if (!response.ok) {
        throw new Error(data.message || data.error || "Could not publish post.");
      }

      setContent("");
      setMessage("Post published successfully.");
      await loadPosts();
    } catch (err) {
      setError(err.message);
    } finally {
      setPublishing(false);
    }
  }

  async function handleToggleLike(post) {
    if (!token) {
      setError("Please log in to like or unlike a post.");
      return;
    }

    if (likingPosts.includes(post.id)) {
      return;
    }

    setError("");
    setMessage("");

    const wasLiked = Boolean(post.liked);

    setLikingPosts((current) => [...current, post.id]);

    // Update the interface immediately while the API request runs.
    setPosts((currentPosts) =>
      currentPosts.map((item) =>
        item.id === post.id
          ? {
              ...item,
              liked: !wasLiked,
              likeCount: Math.max(
                0,
                Number(item.likeCount || 0) + (wasLiked ? -1 : 1)
              ),
            }
          : item
      )
    );

    try {
      const response = await fetch(
        `${API_BASE_URL}/posts/${post.id}/likes`,
        {
          method: wasLiked ? "DELETE" : "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json().catch(() => ({}));

      if (response.status === 401 || response.status === 403) {
        throw new Error("Your session may have expired. Please log in again.");
      }

      if (!response.ok) {
        throw new Error(data.message || data.error || "Could not update like.");
      }

      setPosts((currentPosts) =>
        currentPosts.map((item) =>
          item.id === post.id
            ? {
                ...item,
                liked:
                  typeof data.liked === "boolean"
                    ? data.liked
                    : !wasLiked,
                likeCount:
                  typeof data.likeCount === "number"
                    ? data.likeCount
                    : item.likeCount,
              }
            : item
        )
      );
    } catch (err) {
      // Restore the previous state if the API request fails.
      setPosts((currentPosts) =>
        currentPosts.map((item) =>
          item.id === post.id
            ? {
                ...item,
                liked: wasLiked,
                likeCount: Number(post.likeCount || 0),
              }
            : item
        )
      );

      setError(err.message);
    } finally {
      setLikingPosts((current) =>
        current.filter((id) => id !== post.id)
      );
    }
  }

  return (
    <div className="powerme-app">
      <header className="topbar">
        <a className="brand" href="#home">
          POWER<span>ME</span>
        </a>

        <div className="topbar-right">
          <span className="community-label">POWERLIFTING COMMUNITY</span>
          {token && (
            <button className="logout-button" onClick={handleLogout}>
              Log out
            </button>
          )}
        </div>
      </header>

      <main className="main-content" id="home">
        <section className="welcome-section">
          <p className="eyebrow">TRAIN. SHARE. GET STRONGER.</p>
          <h1>Your strength community.</h1>
          <p className="welcome-description">
            Share your progress, celebrate PRs, and connect with lifters.
          </p>
        </section>

        {error && (
          <div className="notice error-notice" role="alert">
            {error}
          </div>
        )}

        {message && (
          <div className="notice success-notice" role="status">
            {message}
          </div>
        )}

        <section className="account-panel">
          {token ? (
            <div className="logged-in-panel">
              <div>
                <span className="status-dot" />
                <strong>You are logged in</strong>
                <p>You can publish posts and like other lifters' posts.</p>
              </div>
            </div>
          ) : (
            <>
              <div className="section-heading">
                <h2>Log in to PowerMe</h2>
                <p>Use your existing PowerMe account.</p>
              </div>

              <form className="login-form" onSubmit={handleLogin}>
                <label>
                  Email
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="Enter your registered email"
                    autoComplete="email"
                    required
                  />
                </label>

                <label>
                  Password
                  <input
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                  />
                </label>

                <button
                  className="primary-button"
                  type="submit"
                  disabled={loginLoading}
                >
                  {loginLoading ? "Logging in..." : "Log in"}
                </button>
              </form>
            </>
          )}
        </section>

        {token && (
          <section className="create-post-panel">
            <div className="section-heading">
              <h2>Share your training</h2>
              <p>Tell the community what you are working on.</p>
            </div>

            <form onSubmit={handleCreatePost}>
              <textarea
                value={content}
                onChange={(event) => setContent(event.target.value)}
                placeholder="Hit a new PR? Share your progress..."
                rows={4}
                maxLength={2000}
                required
              />

              <div className="composer-footer">
                <span>{content.length}/2000</span>
                <button
                  className="primary-button"
                  type="submit"
                  disabled={publishing || !content.trim()}
                >
                  {publishing ? "Publishing..." : "Publish post"}
                </button>
              </div>
            </form>
          </section>
        )}

        <section className="feed-section">
          <div className="feed-heading">
            <div>
              <p className="eyebrow">THE COMMUNITY</p>
              <h2>Latest posts</h2>
            </div>

            <button
              className="refresh-button"
              onClick={loadPosts}
              disabled={loading}
            >
              {loading ? "Loading..." : "Refresh"}
            </button>
          </div>

          {loading ? (
            <div className="empty-state">Loading posts...</div>
          ) : posts.length === 0 ? (
            <div className="empty-state">
              <h3>No posts yet</h3>
              <p>Be the first to share your training journey.</p>
            </div>
          ) : (
            <div className="post-list">
              {posts.map((post) => {
                const isLiking = likingPosts.includes(post.id);

                return (
                  <article className="post-card" key={post.id}>
                    <div className="post-author-row">
                      <div className="avatar">
                        {(post.username || "P")
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      <div className="post-author">
                        <strong>{post.username || "PowerMe member"}</strong>
                        <span>
                          {post.createdAt
                            ? new Date(post.createdAt).toLocaleString()
                            : ""}
                        </span>
                      </div>
                    </div>

                    <p className="post-content">{post.content}</p>

                    <div className="post-actions">
                      <button
                        type="button"
                        className={`like-button ${post.liked ? "is-liked" : ""}`}
                        onClick={() => handleToggleLike(post)}
                        disabled={isLiking}
                        aria-pressed={Boolean(post.liked)}
                        aria-label={
                          post.liked
                            ? `Unlike post by ${post.username}`
                            : `Like post by ${post.username}`
                        }
                      >
                        <span className="heart-icon" aria-hidden="true">
                          {post.liked ? "♥" : "♡"}
                        </span>
                        <span>
                          {isLiking
                            ? "Updating..."
                            : post.liked
                              ? "Unlike"
                              : "Like"}
                        </span>
                      </button>

                      <span className="like-count">
                        {Number(post.likeCount || 0)}{" "}
                        {Number(post.likeCount || 0) === 1 ? "like" : "likes"}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <footer className="footer">
        POWERME · Built for the strength community
      </footer>
    </div>
  );
}

export default App;
