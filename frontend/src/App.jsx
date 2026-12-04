
import { useCallback, useEffect, useState } from "react";
import "./App.css";

const API_BASE_URL = "http://localhost:8080/api";

function App() {
  const [posts, setPosts] = useState([]);
  const [token, setToken] = useState(
    () => sessionStorage.getItem("powermeToken") || ""
  );

  const [identifier, setIdentifier] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [emailOtp, setEmailOtp] = useState("");
  const [registrationPending, setRegistrationPending] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [resetMode, setResetMode] = useState(false);
  const [resetStep, setResetStep] = useState("email");
  const [resetEmail, setResetEmail] = useState("");
  const [resetOtp, setResetOtp] = useState("");
  const [resetNewPassword, setResetNewPassword] = useState("");
  const [content, setContent] = useState("");
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");

  const [loading, setLoading] = useState(true);
  const [loginLoading, setLoginLoading] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [likingPosts, setLikingPosts] = useState([]);
  const [commentsByPost, setCommentsByPost] = useState({});
  const [commentDrafts, setCommentDrafts] = useState({});
  const [commentingPosts, setCommentingPosts] = useState([]);
  const [profile, setProfile] = useState(null);
  const [profileUsername, setProfileUsername] = useState("");
  const [profileBio, setProfileBio] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [profilePhotoPreview, setProfilePhotoPreview] = useState("");
  const [profilePhotoVersion, setProfilePhotoVersion] = useState(0);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [profilePageOpen, setProfilePageOpen] = useState(() => window.location.hash === "#profile");
  const [profileEditMode, setProfileEditMode] = useState(false);
  const [postModalOpen, setPostModalOpen] = useState(false);
  const [postMenuId, setPostMenuId] = useState(null);
  const [deletingPosts, setDeletingPosts] = useState([]);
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
      const loadedPosts = Array.isArray(data) ? data : [];
      setPosts(loadedPosts);

      const commentResponses = await Promise.all(
        loadedPosts.map(async (post) => {
          const commentResponse = await fetch(`${API_BASE_URL}/posts/${post.id}/comments`);
          if (!commentResponse.ok) return [post.id, []];
          const comments = await commentResponse.json();
          return [post.id, Array.isArray(comments) ? comments : []];
        })
      );
      setCommentsByPost(Object.fromEntries(commentResponses));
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

  useEffect(() => {
    const syncProfilePage = () => {
      setProfilePageOpen(window.location.hash === "#profile");
    };
    window.addEventListener("hashchange", syncProfilePage);
    return () => window.removeEventListener("hashchange", syncProfilePage);
  }, []);

  useEffect(() => {
    if (!token) {
      setProfile(null);
      return;
    }

    fetch(`${API_BASE_URL}/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => {
        if (!data) return;
        setProfile(data);
        setProfilePhotoVersion(Date.now());
        setProfileUsername(data.username || "");
        setProfileBio(data.bio || "");
      })
      .catch(() => setProfile(null));
  }, [token]);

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
        body: JSON.stringify({ identifier, password }),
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

  async function handleForgotPassword(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoginLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: resetEmail }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || data.error || "Could not send reset OTP.");

      setResetStep("otp");
      setMessage("Password reset OTP sent to your email.");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoginLoading(false);
    }
  }

  async function handleResetPassword(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoginLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: resetEmail, otp: resetOtp, newPassword: resetNewPassword }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || data.error || "Could not reset password.");

      setResetMode(false);
      setResetStep("email");
      setResetEmail("");
      setResetOtp("");
      setResetNewPassword("");
      setIdentifier(resetEmail);
      setAuthMode("login");
      setMessage("Password reset successfully. You can now log in.");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoginLoading(false);
    }
  }

  async function handleRegister(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoginLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          username,
          email,
          phoneNumber,
          dateOfBirth,
          password,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || data.error || "Registration failed.");
      }

      setRegistrationPending(true);
      setEmailOtp("");
      setMessage(
        data.message || "Verification codes sent to your email and phone number."
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoginLoading(false);
    }
  }

  async function handleVerifyRegistration(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoginLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/auth/register/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, emailOtp }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || data.error || "Verification failed.");
      }

      setPassword("");
      setRegistrationPending(false);
      setAuthMode("login");
      setIdentifier(email);
      setMessage("Account created and verified successfully. You can now log in.");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoginLoading(false);
    }
  }

  async function handleUpdateProfile(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setProfileLoading(true);

    try {
      const formData = new FormData();
      formData.append("username", profileUsername);
      formData.append("bio", profileBio);
      if (currentPassword) formData.append("currentPassword", currentPassword);
      if (newPassword) formData.append("newPassword", newPassword);
      if (profilePhoto) formData.append("profilePhoto", profilePhoto);

      const response = await fetch(`${API_BASE_URL}/users/me`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || data.error || "Could not update profile.");
      }

      setProfile(data);
      setProfilePhotoVersion(Date.now());
      setProfileUsername(data.username || "");
      setProfileBio(data.bio || "");
      setCurrentPassword("");
      setNewPassword("");
      setProfilePhoto(null);
      setProfilePhotoPreview("");
      setMessage("Profile updated successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setProfileLoading(false);
    }
  }

  async function handleDeletePost(postId) {
    if (deletingPosts.includes(postId)) return;

    setDeletingPosts((current) => [...current, postId]);
    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API_BASE_URL}/posts/${postId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || data.error || "Could not delete post.");
      }

      setPosts((current) => current.filter((post) => post.id !== postId));
      setPostMenuId(null);
      setMessage("Post deleted successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingPosts((current) => current.filter((id) => id !== postId));
    }
  }

  function handleLogout() {
    sessionStorage.removeItem("powermeToken");
    setToken("");
    setProfileMenuOpen(false);
    
    setProfilePageOpen(false);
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

    if (!photo) {
      setError("Select a photo before publishing.");
      return;
    }

    if (photo && photo.size > 5 * 1024 * 1024) {
      setError("Photo must be 5 MB or smaller.");
      return;
    }

    setPublishing(true);
    setError("");
    setMessage("");

    try {
      const formData = new FormData();
      formData.append("content", trimmedContent);
      formData.append("image", photo);

      const response = await fetch(`${API_BASE_URL}/posts/with-image`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const data = await response.json().catch(() => ({}));

      if (response.status === 401 || response.status === 403) {
        throw new Error("Your session may have expired. Please log in again.");
      }

      if (!response.ok) {
        throw new Error(data.message || data.error || "Could not publish post.");
      }

      setContent("");
      setPhoto(null);
      setPhotoPreview("");
      setPostModalOpen(false);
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

  async function handleAddComment(event, postId) {
    event.preventDefault();

    if (!token) {
      setError("Please log in before adding a comment.");
      return;
    }

    const trimmedComment = (commentDrafts[postId] || "").trim();
    if (!trimmedComment) {
      setError("Write a comment before submitting.");
      return;
    }

    if (commentingPosts.includes(postId)) return;

    setCommentingPosts((current) => [...current, postId]);
    setError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/posts/${postId}/comments`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ content: trimmedComment }),
        }
      );

      const data = await response.json().catch(() => ({}));
      if (response.status === 401 || response.status === 403) {
        throw new Error("Your session may have expired. Please log in again.");
      }
      if (!response.ok) {
        throw new Error(data.message || data.error || "Could not add comment.");
      }

      setCommentsByPost((current) => ({
        ...current,
        [postId]: [...(current[postId] || []), data],
      }));
      setCommentDrafts((current) => ({ ...current, [postId]: "" }));
    } catch (err) {
      setError(err.message);
    } finally {
      setCommentingPosts((current) =>
        current.filter((id) => id !== postId)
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
          {token && profile && (
            <div className="profile-menu">
              <button
                type="button"
                className="profile-avatar-button"
                aria-label="Open profile menu"
                aria-expanded={profileMenuOpen}
                onClick={() => setProfileMenuOpen((open) => !open)}
              >
                {profile.profilePhotoUrl ? (
                  <img
                    src={`http://127.0.0.1:8080${profile.profilePhotoUrl}`}
                    alt="Profile"
                  />
                ) : (
                  (profile.username || "P").charAt(0).toUpperCase()
                )}
              </button>

              {profileMenuOpen && (
                <div className="profile-dropdown">
                  <button
                    type="button"
                    onClick={() => {
                      
                      setProfileMenuOpen(false);
                      setProfilePageOpen(true);
                      window.location.hash = "profile";
                    }}
                  >
                    View profile
                  </button>
                  <button type="button" onClick={handleLogout}>
                    Log out
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      <main className="main-content" id="home">
        {profilePageOpen && profile ? (
          <section className="profile-page">
            <button
              type="button"
              className="profile-page-back"
              onClick={() => {
                setProfilePageOpen(false);
                setProfileEditMode(false);
                window.location.hash = "";
              }}
            >
              ← Back to feed
            </button>

            <div className="profile-page-card">
              <div className="profile-page-header">
                <div className="instagram-profile-avatar">
                  {profilePhotoPreview ? (
                    <img src={profilePhotoPreview} alt="New profile preview" />
                  ) : profile.profilePhotoUrl ? (
                    <img
                      src={`http://127.0.0.1:8080${profile.profilePhotoUrl}`}
                      alt={`${profile.username} profile`}
                    />
                  ) : (
                    <span>{(profile.username || "P").charAt(0).toUpperCase()}</span>
                  )}
                </div>

                <div className="instagram-profile-details">
                  <div className="instagram-profile-name-row">
                    <h1>{profile.username || "PowerMe member"}</h1>
                    <button
                      type="button"
                      className="profile-settings-button"
                      onClick={() => setProfileEditMode((editing) => !editing)}
                      aria-label="Profile settings"
                    >
                      ⚙
                    </button>
                  </div>

                  <div className="instagram-profile-stats">
                    <span><strong>{Number(profile.postCount || 0)}</strong> posts</span>
                    <span><strong>{Number(profile.followersCount || 0)}</strong> followers</span>
                    <span><strong>{Number(profile.followingCount || 0)}</strong> following</span>
                  </div>

                  <div className="instagram-profile-bio">
                    <strong>{profile.fullName || profile.username}</strong>
                    {profile.bio ? (
                      <span className="profile-bio-text">{profile.bio}</span>
                    ) : (
                      <>
                        <span>PowerMe lifter</span>
                        <span>Train. Share. Get stronger.</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="instagram-profile-actions">
                <button type="button" onClick={() => setProfileEditMode((editing) => !editing)}>
                  {profileEditMode ? "Cancel editing" : "Edit profile"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfilePageOpen(false);
                    setProfileEditMode(false);
                    window.location.hash = "";
                    setTimeout(() => document.querySelector(".feed-section")?.scrollIntoView({ behavior: "smooth" }), 50);
                  }}
                >
                  View archive
                </button>
              </div>

              {profileEditMode && (
                <form className="instagram-profile-edit-form" onSubmit={handleUpdateProfile}>
                  <div className="profile-photo-upload-field">
                    <span>Profile photo</span>
                    <input
                      id="profile-photo-input"
                      className="hidden-file-input"
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={(event) => {
                        const selected = event.target.files?.[0] || null;
                        setProfilePhoto(selected);
                        setProfilePhotoPreview(selected ? URL.createObjectURL(selected) : "");
                      }}
                    />
                    <label className="plus-upload-button" htmlFor="profile-photo-input" aria-label="Choose profile photo">
                      +
                    </label>
                  </div>
                  <label>
                    Username
                    <input type="text" value={profileUsername} onChange={(event) => setProfileUsername(event.target.value)} required />
                  </label>
                  <label>
                    Bio
                    <textarea
                      value={profileBio}
                      onChange={(event) => setProfileBio(event.target.value)}
                      placeholder="Tell people about yourself"
                      maxLength={180}
                      rows={3}
                    />
                  </label>
                  <label>
                    Email address
                    <input type="email" value={profile.email || ""} disabled />
                  </label>
                  <label>
                    Phone number
                    <input type="tel" value={profile.phoneNumber || ""} disabled />
                  </label>
                  <label>
                    Current password
                    <input type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} placeholder="Required only to change password" autoComplete="current-password" />
                  </label>
                  <label>
                    New password
                    <input type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} placeholder="At least 8 characters" minLength={newPassword ? 8 : undefined} autoComplete="new-password" />
                  </label>
                  <button className="primary-button" type="submit" disabled={profileLoading}>
                    {profileLoading ? "Saving..." : "Save profile"}
                  </button>
                </form>
              )}
            </div>
          </section>
        ) : (
          <>        <section className="welcome-section">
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
              <div className="auth-tabs">
                <button
                  type="button"
                  className={authMode === "login" ? "active" : ""}
                  onClick={() => setAuthMode("login")}
                >
                  Log in
                </button>
                <button
                  type="button"
                  className={authMode === "register" ? "active" : ""}
                  onClick={() => setAuthMode("register")}
                >
                  Create account
                </button>
              </div>

              {authMode === "login" ? (
                resetMode ? (
                  resetStep === "email" ? (
                    <>
                      <div className="section-heading">
                        <h2>Reset password</h2>
                        <p>Enter your registered email to receive an OTP.</p>
                      </div>
                      <form className="login-form" onSubmit={handleForgotPassword}>
                        <label>
                          Email
                          <input type="email" value={resetEmail} onChange={(event) => setResetEmail(event.target.value)} placeholder="Enter your registered email" required />
                        </label>
                        <button className="primary-button" type="submit" disabled={loginLoading}>
                          {loginLoading ? "Sending OTP..." : "Send reset OTP"}
                        </button>
                        <button type="button" className="text-button" onClick={() => setResetMode(false)}>Back to login</button>
                      </form>
                    </>
                  ) : (
                    <>
                      <div className="section-heading">
                        <h2>Enter reset OTP</h2>
                        <p>Check {resetEmail} for the 6-digit code.</p>
                      </div>
                      <form className="login-form" onSubmit={handleResetPassword}>
                        <label>
                          OTP
                          <input type="text" value={resetOtp} onChange={(event) => setResetOtp(event.target.value)} placeholder="6-digit OTP" maxLength={6} pattern="[0-9]{6}" required />
                        </label>
                        <label>
                          New password
                          <input type="password" value={resetNewPassword} onChange={(event) => setResetNewPassword(event.target.value)} placeholder="At least 8 characters" minLength={8} required />
                        </label>
                        <button className="primary-button" type="submit" disabled={loginLoading}>
                          {loginLoading ? "Resetting..." : "Reset password"}
                        </button>
                        <button type="button" className="text-button" onClick={() => setResetStep("email")}>Use another email</button>
                      </form>
                    </>
                  )
                ) : (
                  <>
                    <div className="section-heading">
                      <h2>Log in to PowerMe</h2>
                      <p>Use your existing PowerMe account.</p>
                    </div>

                    <form className="login-form" onSubmit={handleLogin}>
                      <label>
                        Email, username or phone
                        <input type="text" value={identifier} onChange={(event) => setIdentifier(event.target.value)} placeholder="Enter email, username or phone number" autoComplete="username" required />
                      </label>
                      <label>
                        Password
                        <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" autoComplete="current-password" required />
                      </label>
                      <button className="primary-button" type="submit" disabled={loginLoading}>
                        {loginLoading ? "Logging in..." : "Log in"}
                      </button>
                      <button type="button" className="text-button" onClick={() => setResetMode(true)}>Forgot password?</button>
                    </form>
                  </>
                )
              ) : (
                <>
                  <div className="section-heading">
                    <h2>Create a PowerMe account</h2>
                    <p>Register, then use your email and password to log in.</p>
                  </div>

                  {!registrationPending ? (
                    <form className="login-form" onSubmit={handleRegister}>
                      <label>Full name<input type="text" value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Your full name" required /></label>
                      <label>Username<input type="text" value={username} onChange={(event) => setUsername(event.target.value)} placeholder="Choose a username" required /></label>
                      <label>Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Enter your email" autoComplete="email" required /></label>
                      <label>Phone number<input type="tel" value={phoneNumber} onChange={(event) => setPhoneNumber(event.target.value)} placeholder="+919876543210" required /></label>
                      <label>Date of birth<input type="date" value={dateOfBirth} onChange={(event) => setDateOfBirth(event.target.value)} max={new Date().toISOString().split("T")[0]} required /></label>
                      <label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Create a password (8+ characters)" autoComplete="new-password" minLength={8} required /></label>
                      <button className="primary-button" type="submit" disabled={loginLoading}>
                        {loginLoading ? "Sending OTPs..." : "Send verification OTPs"}
                      </button>
                    </form>
                  ) : (
                    <form className="login-form" onSubmit={handleVerifyRegistration}>
                      <label>Email OTP<input type="text" value={emailOtp} onChange={(event) => setEmailOtp(event.target.value)} placeholder="6-digit email OTP" maxLength={6} pattern="[0-9]{6}" required /></label>
                      <button className="primary-button" type="submit" disabled={loginLoading}>
                        {loginLoading ? "Verifying..." : "Verify and create account"}
                      </button>
                    </form>
                  )}
                </>
              )}
            </>
          )}
        </section>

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

                      {post.owned && (
                        <div className="post-menu-wrap">
                          <button
                            type="button"
                            className="post-menu-button"
                            aria-label="Post options"
                            aria-expanded={postMenuId === post.id}
                            onClick={() =>
                              setPostMenuId((current) =>
                                current === post.id ? null : post.id
                              )
                            }
                          >
                            ⋯
                          </button>
                          {postMenuId === post.id && (
                            <div className="post-menu-dropdown">
                              <button
                                type="button"
                                disabled={deletingPosts.includes(post.id)}
                                onClick={() => handleDeletePost(post.id)}
                              >
                                {deletingPosts.includes(post.id)
                                  ? "Deleting..."
                                  : "Delete post"}
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {post.content && (
                      <p className="post-content">{post.content}</p>
                    )}

                    {post.imageUrl && (
                      <img
                        className="post-image"
                        src={`http://127.0.0.1:8080${post.imageUrl}`}
                        alt={`Post by ${post.username || "PowerMe member"}`}
                      />
                    )}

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

                    <section className="comments-section">
                      <h3>
                        {(commentsByPost[post.id] || []).length} {(commentsByPost[post.id] || []).length === 1 ? "comment" : "comments"}
                      </h3>

                      <div className="comments-list">
                        {(commentsByPost[post.id] || []).map((comment) => (
                          <div className="comment-item" key={comment.id}>
                            <strong>{comment.username}</strong>
                            <span>
                              {comment.createdAt
                                ? new Date(comment.createdAt).toLocaleString()
                                : ""}
                            </span>
                            <p>{comment.content}</p>
                          </div>
                        ))}
                      </div>

                      {token && (
                        <form
                          className="comment-form"
                          onSubmit={(event) => handleAddComment(event, post.id)}
                        >
                          <input
                            type="text"
                            value={commentDrafts[post.id] || ""}
                            onChange={(event) =>
                              setCommentDrafts((current) => ({
                                ...current,
                                [post.id]: event.target.value,
                              }))
                            }
                            placeholder="Write a comment..."
                            maxLength={1000}
                            required
                          />
                          <button
                            type="submit"
                            className="comment-button"
                            disabled={commentingPosts.includes(post.id)}
                          >
                            {commentingPosts.includes(post.id) ? "Adding..." : "Comment"}
                          </button>
                        </form>
                      )}
                    </section>
                  </article>
                );
              })}
            </div>
          )}
        </section>
                </>
        )}
      </main>
      {token && !profilePageOpen && (
        <button
          type="button"
          className="bottom-create-post-button"
          onClick={() => setPostModalOpen(true)}
          aria-label="Create post"
        >
          +
        </button>
      )}

      {postModalOpen && (
        <div
          className="post-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Create post"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setPostModalOpen(false);
          }}
        >
          <section className="create-post-modal">
            <div className="create-post-modal-header">
              <h2>Create post</h2>
              <button
                type="button"
                className="create-post-modal-close"
                onClick={() => setPostModalOpen(false)}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreatePost}>
              <input
                id="modal-post-photo-input"
                className="hidden-file-input"
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={(event) => {
                  const selected = event.target.files?.[0] || null;
                  setPhoto(selected);
                  setPhotoPreview(selected ? URL.createObjectURL(selected) : "");
                }}
              />

              {photoPreview ? (
                <div className="modal-photo-preview">
                  <img src={photoPreview} alt="Selected post preview" />
                  <textarea
                    className="post-caption-input"
                    value={content}
                    onChange={(event) => setContent(event.target.value)}
                    placeholder="Write a caption... (optional)"
                    rows={3}
                    maxLength={2000}
                  />
                </div>
              ) : (
                <label className="modal-photo-picker" htmlFor="modal-post-photo-input">
                  <span className="modal-photo-plus">+</span>
                  <strong>Select photo</strong>
                </label>
              )}

              <div className="create-post-modal-actions">
                {photoPreview && (
                  <label className="change-photo-button" htmlFor="modal-post-photo-input">
                    Change photo
                  </label>
                )}
                <button
                  type="submit"
                  className="primary-button"
                  disabled={publishing || !photo}
                >
                  {publishing ? "Posting..." : "Post"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      <footer className="footer">
        POWERME · Built for the strength community
      </footer>
    </div>
  );
}

export default App;