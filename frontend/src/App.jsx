
import { useCallback, useEffect, useState } from "react";
import "./App.css";

const API_BASE_URL = "http://localhost:8080/api";
const COURSE_CATEGORIES = [
  { id: "powerlifting", name: "Powerlifting", description: "Strength training and lifting technique." },
  { id: "weight-loss", name: "Weight loss", description: "Training plans focused on weight loss." },
  { id: "weight-gain", name: "Weight gain", description: "Training plans focused on weight gain." },
];

function App() {
  const [posts, setPosts] = useState([]);
  const [stories, setStories] = useState([]);
  const [storyViewer, setStoryViewer] = useState(null);
  const [seenStoryIds, setSeenStoryIds] = useState(() => {
    try { return JSON.parse(localStorage.getItem("powermeSeenStoryIds") || "[]"); }
    catch { return []; }
  });
  const [storyUploading, setStoryUploading] = useState(false);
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
  const [otpExpiresSeconds, setOtpExpiresSeconds] = useState(0);
  const [otpResendSeconds, setOtpResendSeconds] = useState(0);
  const [otpResending, setOtpResending] = useState(false);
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
  const [profileSearchOpen, setProfileSearchOpen] = useState(false);
  const [profileSearchQuery, setProfileSearchQuery] = useState("");
  const [profileSearchResults, setProfileSearchResults] = useState([]);
  const [profileSearchLoading, setProfileSearchLoading] = useState(false);
  const [profileSearchHistory, setProfileSearchHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem("powermeProfileSearchHistory") || "[]"); }
    catch { return []; }
  });
  const [viewedProfile, setViewedProfile] = useState(null);
  const [followUpdating, setFollowUpdating] = useState(false);
  const [followListDialog, setFollowListDialog] = useState(null);
  const [followListUsers, setFollowListUsers] = useState([]);
  const [followListLoading, setFollowListLoading] = useState(false);
  const [profilePosts, setProfilePosts] = useState([]);
  const [commentPost, setCommentPost] = useState(null);
  const [messagesPanelOpen, setMessagesPanelOpen] = useState(false);
  const [messageConversations, setMessageConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [conversationMessages, setConversationMessages] = useState([]);
  const [directMessageDraft, setDirectMessageDraft] = useState("");
  const [messageConversationsLoading, setMessageConversationsLoading] = useState(false);
  const [conversationLoading, setConversationLoading] = useState(false);
  const [messageSending, setMessageSending] = useState(false);
  const [directMessageError, setDirectMessageError] = useState("");
  const [coursesPanelOpen, setCoursesPanelOpen] = useState(false);
  const [selectedCourses, setSelectedCourses] = useState(() => {
    try { return JSON.parse(localStorage.getItem("powermeCourses") || "[]"); }
    catch { return []; }
  });
  const [profilePageOpen, setProfilePageOpen] = useState(() => window.location.hash === "#profile");
  const [profileEditMode, setProfileEditMode] = useState(false);
  const [postModalOpen, setPostModalOpen] = useState(false);
  const [postMenuId, setPostMenuId] = useState(null);
  const [deletingPosts, setDeletingPosts] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!registrationPending) return undefined;
    const timer = window.setInterval(() => {
      setOtpExpiresSeconds((remaining) => Math.max(0, remaining - 1));
      setOtpResendSeconds((remaining) => Math.max(0, remaining - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [registrationPending]);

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

  const loadStories = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/stories`);
      if (!response.ok) return;
      const data = await response.json();
      setStories(Array.isArray(data) ? data : []);
    } catch {
      setStories([]);
    }
  }, []);

  function markStorySeen(storyId) {
    const selectedStory = stories.find((story) => story.id === storyId);
    const idsToMarkSeen = selectedStory
      ? stories.filter((story) => story.username === selectedStory.username).map((story) => story.id)
      : [storyId];
    setSeenStoryIds((current) => {
      const next = [...new Set([...current, ...idsToMarkSeen])];
      if (next.length === current.length) return current;
      localStorage.setItem("powermeSeenStoryIds", JSON.stringify(next));
      return next;
    });
  }

  useEffect(() => {
    loadStories();
  }, [loadStories]);

  useEffect(() => {
    if (profileSearchQuery.trim().length < 1) {
      setProfileSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setProfileSearchLoading(true);
      try {
        const response = await fetch(`${API_BASE_URL}/users/search?q=${encodeURIComponent(profileSearchQuery.trim())}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        setProfileSearchResults(response.ok ? await response.json() : []);
      } catch { setProfileSearchResults([]); }
      finally { setProfileSearchLoading(false); }
    }, 220);
    return () => clearTimeout(timer);
  }, [profileSearchQuery, token]);

  async function openPublicProfile(username) {
    setProfileSearchOpen(false);
    setFollowListDialog(null);
    setProfileSearchQuery("");
    if (profile?.username === username) {
      setViewedProfile(null);
      setProfilePageOpen(true);
      window.location.hash = "profile";
      return;
    }
    try {
      const response = await fetch(`${API_BASE_URL}/users/by-username/${encodeURIComponent(username)}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!response.ok) throw new Error("Could not load this profile.");
      const data = await response.json();
      setViewedProfile(data);
      setProfilePosts(posts.filter((post) => post.username === data.username));
      const historyEntry = { id: data.id, username: data.username, fullName: data.fullName, profilePhotoUrl: data.profilePhotoUrl };
      setProfileSearchHistory((current) => {
        const next = [historyEntry, ...current.filter((item) => item.username !== data.username)].slice(0, 12);
        localStorage.setItem("powermeProfileSearchHistory", JSON.stringify(next));
        return next;
      });
      setProfilePageOpen(false);
      window.location.hash = `user/${encodeURIComponent(username)}`;
    } catch (err) { setError(err.message); }
  }

  async function toggleFollowProfile() {
    if (!token || !viewedProfile || followUpdating) return;
    const following = viewedProfile.following;
    setFollowUpdating(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE_URL}/users/${viewedProfile.id}/follow`, {
        method: following ? "DELETE" : "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        if (response.status === 401 || response.status === 403) throw new Error("Your session expired. Log in again to manage follows.");
        const detail = await response.text().catch(() => "");
        throw new Error(detail || `Could not update follow status (${response.status}).`);
      }

      setViewedProfile((current) => ({ ...current, following: !following,
        followersCount: Math.max(0, Number(current.followersCount || 0) + (following ? -1 : 1)) }));
      const myProfileResponse = await fetch(`${API_BASE_URL}/users/me`, { headers: { Authorization: `Bearer ${token}` } });
      if (myProfileResponse.ok) setProfile(await myProfileResponse.json());
    } catch (err) {
      setError(err.message || "Could not update follow status.");
    } finally {
      setFollowUpdating(false);
    }
  }

  async function openFollowList(userId, listType) {
    setFollowListDialog({ userId, listType });
    setFollowListUsers([]);
    setFollowListLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/users/${userId}/${listType}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!response.ok) throw new Error(`Could not load ${listType}.`);
      const users = await response.json();
      setFollowListUsers(Array.isArray(users) ? users : []);
    } catch (err) {
      setError(err.message);
      setFollowListDialog(null);
    } finally {
      setFollowListLoading(false);
    }
  }

  function removeProfileFromHistory(username) {
    setProfileSearchHistory((current) => {
      const next = current.filter((item) => item.username !== username);
      localStorage.setItem("powermeProfileSearchHistory", JSON.stringify(next));
      return next;
    });
  }

  async function loadMessageConversations() {
    if (!token) return;
    setMessageConversationsLoading(true);
    setDirectMessageError("");
    try {
      const response = await fetch(`${API_BASE_URL}/messages/conversations`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json().catch(() => []);
      if (!response.ok) throw new Error(data.message || data.detail || "Could not load your messages.");
      setMessageConversations(Array.isArray(data) ? data : []);
    } catch (err) {
      setDirectMessageError(err.message || "Could not load your messages.");
    } finally {
      setMessageConversationsLoading(false);
    }
  }

  async function loadConversationMessages(userId) {
    if (!token || !userId) return;
    setConversationLoading(true);
    setDirectMessageError("");
    try {
      const response = await fetch(`${API_BASE_URL}/messages/with/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json().catch(() => []);
      if (!response.ok) throw new Error(data.message || data.detail || "Could not load this conversation.");
      setConversationMessages(Array.isArray(data) ? data : []);
      setMessageConversations((current) => current.map((conversation) => (
        conversation.userId === userId ? { ...conversation, unreadCount: 0 } : conversation
      )));
    } catch (err) {
      setDirectMessageError(err.message || "Could not load this conversation.");
    } finally {
      setConversationLoading(false);
    }
  }

  function openMessagesPanel() {
    setMessagesPanelOpen(true);
    setActiveConversation(null);
    setConversationMessages([]);
    setDirectMessageDraft("");
    loadMessageConversations();
  }

  function openDirectConversation(participant) {
    if (!token || !participant?.id) return;
    const userId = participant.id;
    setMessagesPanelOpen(true);
    setActiveConversation({
      userId,
      username: participant.username || "PowerMe member",
      fullName: participant.fullName || "",
      profilePhotoUrl: participant.profilePhotoUrl || null,
    });
    setConversationMessages([]);
    setDirectMessageDraft("");
    loadMessageConversations();
    loadConversationMessages(userId);
  }

  async function handleSendDirectMessage(event) {
    event.preventDefault();
    const content = directMessageDraft.trim();
    if (!content || !activeConversation || messageSending) return;

    setMessageSending(true);
    setDirectMessageError("");
    try {
      const response = await fetch(`${API_BASE_URL}/messages/with/${activeConversation.userId}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || data.detail || "Could not send this message.");
      setConversationMessages((current) => [...current, data]);
      setDirectMessageDraft("");
      loadMessageConversations();
    } catch (err) {
      setDirectMessageError(err.message || "Could not send this message.");
    } finally {
      setMessageSending(false);
    }
  }

  function toggleCourse(courseId) {
    setSelectedCourses((current) => {
      const next = current.includes(courseId)
        ? current.filter((id) => id !== courseId)
        : [...current, courseId];
      localStorage.setItem("powermeCourses", JSON.stringify(next));
      return next;
    });
  }

  async function handleCreateStory(event) {
    const image = event.target.files?.[0];
    event.target.value = "";
    if (!image) return;
    if (!token) {
      setAuthMode("login");
      setError("Log in to share a story.");
      return;
    }

    const formData = new FormData();
    formData.append("image", image);
    setStoryUploading(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE_URL}/stories`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.detail || data.message || "Unable to upload story.");
      }
      await loadStories();
    } catch (err) {
      setError(err.message);
    } finally {
      setStoryUploading(false);
    }
  }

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
      setMessage("Welcome back to PowerMe.");
      window.setTimeout(() => setMessage((current) => current === "Welcome back to PowerMe." ? "" : current), 2800);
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
        throw new Error(data.message || data.detail || data.error || "Registration failed.");
      }

      setRegistrationPending(true);
      setEmailOtp("");
      setOtpExpiresSeconds(Number(data.expiresInSeconds) || 300);
      setOtpResendSeconds(Number(data.resendAfterSeconds) || 30);
      setMessage(
        data.message || "Verification codes sent to your email and phone number."
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoginLoading(false);
    }
  }

  async function handleResendRegistrationOtp() {
    if (otpResendSeconds > 0 || otpResending) return;
    setOtpResending(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API_BASE_URL}/auth/register/resend`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const retrySeconds = Number(data.detail?.match(/\d+/)?.[0]);
        if (response.status === 429) setOtpResendSeconds(retrySeconds || 30);
        if (response.status === 401 || response.status === 410) {
          setRegistrationPending(false);
          setOtpExpiresSeconds(0);
          setOtpResendSeconds(0);
        }
        throw new Error(data.message || data.detail || data.error || "Could not resend the verification code.");
      }
      setEmailOtp("");
      setOtpExpiresSeconds(Number(data.expiresInSeconds) || 300);
      setOtpResendSeconds(Number(data.resendAfterSeconds) || 30);
      setMessage(data.message || "A new verification code was sent.");
    } catch (err) {
      setError(err.message);
    } finally {
      setOtpResending(false);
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
        const verificationError = new Error(data.message || data.error || "Verification failed.");
        verificationError.status = response.status;
        throw verificationError;
      }

      setPassword("");
      setRegistrationPending(false);
      setOtpExpiresSeconds(0);
      setOtpResendSeconds(0);
      setAuthMode("login");
      setIdentifier(email);
      setMessage("Account created and verified successfully. You can now log in.");
    } catch (err) {
      if (err.status === 409) {
        setRegistrationPending(false);
        setEmailOtp("");
        setOtpExpiresSeconds(0);
        setOtpResendSeconds(0);
      }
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
      window.setTimeout(() => setProfilePhotoVersion(Date.now()), 50);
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
    setMessagesPanelOpen(false);
    setMessageConversations([]);
    setActiveConversation(null);
    setConversationMessages([]);
    setDirectMessageDraft("");
    setDirectMessageError("");
    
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
        <a className="brand" href="#home" onClick={() => { setViewedProfile(null); setProfilePageOpen(false); }}>
          POWER<span>ME</span>
        </a>

        <div className="topbar-right">
          {token && <div className="profile-search-wrap">
            <button className="profile-search-toggle" type="button" aria-label="Search profiles"
              aria-expanded={profileSearchOpen} onClick={() => setProfileSearchOpen((open) => !open)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg>
            </button>
            {profileSearchOpen && <div className="profile-search-panel" role="dialog" aria-modal="true" aria-label="Search profiles">
              <div className="profile-search-title"><strong>Search</strong><button type="button" onClick={() => setProfileSearchOpen(false)} aria-label="Close search">×</button></div>
              <input autoFocus value={profileSearchQuery} onChange={(event) => setProfileSearchQuery(event.target.value)} placeholder="Search people" aria-label="Search people" />
              <div className="profile-search-results">
                {profileSearchResults.map((person) => <button key={person.id} type="button" onClick={() => openPublicProfile(person.username)}>
                  <span className="search-result-avatar">{person.profilePhotoUrl && <img src={`http://localhost:8080${person.profilePhotoUrl}`} alt="" />}{!person.profilePhotoUrl && (person.username || "P").charAt(0).toUpperCase()}</span>
                  <span><strong>{person.username}</strong><small>{person.fullName}</small></span>
                </button>)}
                {profileSearchLoading && <p>Searching profiles…</p>}
                {!profileSearchLoading && profileSearchQuery.trim() && !profileSearchResults.length && <p>No profiles found</p>}
                {!profileSearchQuery.trim() && profileSearchHistory.length > 0 && <>
                  <div className="search-history-heading">Recent</div>
                  {profileSearchHistory.map((person) => <div className="search-history-row" key={person.username}>
                    <button type="button" className="search-history-profile" onClick={() => openPublicProfile(person.username)}>
                      <span className="search-result-avatar">{person.profilePhotoUrl && <img src={`http://localhost:8080${person.profilePhotoUrl}`} alt="" />}{!person.profilePhotoUrl && (person.username || "P").charAt(0).toUpperCase()}</span>
                      <span><strong>{person.username}</strong><small>{person.fullName}</small></span>
                    </button>
                    <button type="button" className="search-history-remove" onClick={() => removeProfileFromHistory(person.username)} aria-label={`Remove ${person.username} from search history`}>×</button>
                  </div>)}
                </>}
              </div>
            </div>}
          </div>}
          {token && profile && (
            <div className="profile-menu">
              <button
                type="button"
                className="profile-avatar-button"
                aria-label="Open profile menu"
                aria-expanded={profileMenuOpen}
                onClick={() => setProfileMenuOpen((open) => !open)}
              >
                <span className="avatar-fallback">
                  {(profile.username || "P").charAt(0).toUpperCase()}
                </span>
                {profile.profilePhotoUrl && (
                  <img
                    className="avatar-photo"
                    src={`http://127.0.0.1:8080${profile.profilePhotoUrl}?v=${profilePhotoVersion}`}
                    alt="Profile"
                    onError={(event) => { event.currentTarget.style.display = "none"; }}
                  />
                )}
              </button>

              {profileMenuOpen && (
                <div className="profile-dropdown">
                  <button
                    type="button"
                    onClick={() => {
                      
                      setProfileMenuOpen(false);
                      setViewedProfile(null);
                      setProfilePageOpen(true);
                      window.location.hash = "profile";
                    }}
                  >
                    View profile
                  </button>
                  <button type="button" className="logout-menu-action" onClick={handleLogout}>
                    Log out
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      <main className="main-content" id="home">
        {viewedProfile ? (
          <section className="profile-page public-profile-page">
            <button type="button" className="profile-page-back" onClick={() => { setViewedProfile(null); window.location.hash = ""; }}>← Back to feed</button>
            <div className="profile-page-card">
              <div className="profile-page-header">
                <div className="instagram-profile-avatar">
                  {viewedProfile.profilePhotoUrl ? <img src={`http://localhost:8080${viewedProfile.profilePhotoUrl}`} alt={`${viewedProfile.username} profile`} /> : <span>{(viewedProfile.username || "P").charAt(0).toUpperCase()}</span>}
                </div>
                <div className="instagram-profile-details">
                  <div className="instagram-profile-name-row"><h1>{viewedProfile.username}</h1></div>
                  <div className="instagram-profile-stats">
                    <span><strong>{viewedProfile.postCount}</strong> posts</span>
                    <button type="button" className="profile-stat-button" onClick={() => openFollowList(viewedProfile.id, "followers")}><strong>{viewedProfile.followersCount}</strong> followers</button>
                    <button type="button" className="profile-stat-button" onClick={() => openFollowList(viewedProfile.id, "following")}><strong>{viewedProfile.followingCount}</strong> following</button>
                  </div>
                  <div className="instagram-profile-bio"><strong>{viewedProfile.fullName}</strong><span>{viewedProfile.bio || "PowerMe lifter"}</span></div>
                  {token && <div className="public-profile-actions">
                    <button type="button" className={`follow-profile-button ${viewedProfile.following ? "is-following" : ""}`} onClick={toggleFollowProfile} disabled={followUpdating}>{viewedProfile.following ? "Unfollow" : "Follow"}</button>
                    <button type="button" className="profile-message-button" onClick={() => openDirectConversation(viewedProfile)}>Send message</button>
                  </div>}
                </div>
              </div>
            </div>
            <div className="public-profile-posts">{profilePosts.length ? profilePosts.map((post) => <article key={post.id} className="public-profile-post"><p>{post.content}</p>{post.imageUrl && <img src={`http://localhost:8080${post.imageUrl}`} alt={`Post by ${post.username}`} />}</article>) : <p className="profile-empty-posts">No posts yet</p>}</div>
          </section>
        ) : profilePageOpen && profile ? (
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
                  ) : (
                    <>
                      <span className="avatar-fallback profile-fallback">
                        {(profile.username || "P").charAt(0).toUpperCase()}
                      </span>
                      {profile.profilePhotoUrl && (
                        <img
                          className="avatar-photo"
                          src={`http://127.0.0.1:8080${profile.profilePhotoUrl}?v=${profilePhotoVersion}`}
                          alt={`${profile.username} profile`}
                          onError={(event) => { event.currentTarget.style.display = "none"; }}
                        />
                      )}
                    </>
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
                    <button type="button" className="profile-stat-button" onClick={() => openFollowList(profile.id, "followers")}><strong>{Number(profile.followersCount || 0)}</strong> followers</button>
                    <button type="button" className="profile-stat-button" onClick={() => openFollowList(profile.id, "following")}><strong>{Number(profile.followingCount || 0)}</strong> following</button>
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
          <>
        {token && <section className="stories-section" aria-label="Stories">
          <div className="stories-list">
            <label className="story-item story-create">
              <input
                className="hidden-file-input"
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleCreateStory}
                disabled={storyUploading}
              />
              <span className="story-ring story-add-ring" aria-hidden="true">
                <span>{storyUploading ? "…" : "+"}</span>
              </span>
              <span className="story-name">{storyUploading ? "Uploading" : "Add story"}</span>
            </label>
            {[...new Set(stories.map((story) => story.username))].map((author) => {
              const authorStories = stories.filter((story) => story.username === author);
              return (
                <button
                  className="story-item"
                  type="button"
                  key={author}
                  onClick={() => { markStorySeen(authorStories[0].id); setStoryViewer(authorStories[0]); }}
                  aria-label={`View ${author}'s story`}
                >
                  <span className={`story-ring ${authorStories.every((story) => seenStoryIds.includes(story.id)) ? "story-ring-seen" : ""}`}>
                    <span className="story-avatar-letter">{author.charAt(0).toUpperCase()}{authorStories[0].profilePhotoUrl && <img src={`http://localhost:8080${authorStories[0].profilePhotoUrl}`} alt="" onError={(event) => { event.currentTarget.style.display = "none"; }} />}</span>
                  </span>
                  <span className="story-name">{author}</span>
                </button>
              );
            })}
          </div>
        </section>}

        {error && (
          <div className="notice error-notice" role="alert">
            {error}
          </div>
        )}

        {message && (
          <div className={`notice ${message === "Welcome back to PowerMe." ? "auth-state-notice login-state-notice" : message === "You have logged out." ? "auth-state-notice logout-state-notice" : "success-notice"}`} role="status">
            {message}
          </div>
        )}

        {!token && (
          <section className="account-panel">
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
                  <div className={`section-heading${registrationPending ? " verification-heading" : ""}`}>
                    <h2>{registrationPending ? "Verify your email" : "Create a PowerMe account"}</h2>
                    <p>{registrationPending ? `Enter the 6-digit code sent to ${email}.` : "Register, then use your email and password to log in."}</p>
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
                      <div className="otp-entry-group">
                        <label htmlFor="registration-email-otp">Email OTP</label>
                        <div className="otp-input-shell">
                          <input id="registration-email-otp" className="otp-code-input" type="text" value={emailOtp} onChange={(event) => setEmailOtp(event.target.value)} placeholder="6-digit email OTP" maxLength={6} pattern="[0-9]{6}" required />
                          <button type="button" className="otp-inline-resend" onClick={handleResendRegistrationOtp} disabled={otpResending || otpResendSeconds > 0}>
                            {otpResending ? "Sending..." : otpResendSeconds > 0 ? `Resend in ${otpResendSeconds}s` : "Resend code"}
                          </button>
                        </div>
                      </div>
                      <div className="registration-otp-status">
                        <span>{otpExpiresSeconds > 0 ? `Code expires in ${Math.floor(otpExpiresSeconds / 60)}:${String(otpExpiresSeconds % 60).padStart(2, "0")}` : "Code expired. Request a new one."}</span>
                      </div>
                      <button className="primary-button" type="submit" disabled={loginLoading || otpExpiresSeconds <= 0}>
                        {loginLoading ? "Verifying..." : "Verify OTP"}
                      </button>
                    </form>
                  )}
                </>
              )}
          </section>
        )}

        {token && <section className="feed-section">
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
                        <span className="post-avatar-fallback">
                          {(post.username || "P").charAt(0).toUpperCase()}
                        </span>
                        {post.profilePhotoUrl && (
                          <img
                            src={`http://localhost:8080${post.profilePhotoUrl}`}
                            alt=""
                            onError={(event) => { event.currentTarget.style.display = "none"; }}
                          />
                        )}
                      </div>

                      <div className="post-author">
                        <button type="button" className="post-author-profile-link" disabled={!post.username} onClick={() => openPublicProfile(post.username)}>
                          {post.username || "PowerMe member"}
                        </button>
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
                      <div className="post-image-frame">
                        <img
                          className="post-image"
                          src={`http://127.0.0.1:8080${post.imageUrl}`}
                          alt={`Post by ${post.username || "PowerMe member"}`}
                        />
                      </div>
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
                      </button>
                      <span className="action-count" aria-label={`${Number(post.likeCount || 0)} likes`}>{Number(post.likeCount || 0)}</span>

                      <button
                        type="button"
                        className="comment-action-button"
                        onClick={() => setCommentPost(post)}
                        aria-label={`Comment on post by ${post.username}`}
                      >
                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-5.2A7.5 7.5 0 1 1 20 11.5Z"/></svg>
                      </button>
                      <span className="action-count" aria-label={`${(commentsByPost[post.id] || []).length} comments`}>{(commentsByPost[post.id] || []).length}</span>
                    </div>

                  </article>
                );
              })}
            </div>
          )}
        </section>}
                </>
        )}
      </main>
      {token && <div className="side-action-stack">
        <button type="button" className="side-messages-button" onClick={openMessagesPanel} aria-label="Open messages">
          <span aria-hidden="true">✉</span><span>Messages</span>
        </button>
        <button type="button" className="side-courses-button" onClick={() => setCoursesPanelOpen(true)} aria-label="Open courses">
          <span aria-hidden="true">◎</span><span>Courses</span>
        </button>
      </div>}

      {token && coursesPanelOpen && <div className="courses-dialog-backdrop" role="dialog" aria-modal="true" aria-label="Courses" onMouseDown={(event) => { if (event.target === event.currentTarget) setCoursesPanelOpen(false); }}>
        <section className="courses-dialog">
          <div className="courses-dialog-header"><h2>Courses</h2><button type="button" onClick={() => setCoursesPanelOpen(false)} aria-label="Close courses">×</button></div>
          <p className="courses-intro">Choose the training categories you want to follow.</p>
          <div className="course-category-list">
            {COURSE_CATEGORIES.map((course) => {
              const selected = selectedCourses.includes(course.id);
              return <button key={course.id} type="button" className={`course-category-card ${selected ? "is-selected" : ""}`} aria-pressed={selected} onClick={() => toggleCourse(course.id)}>
                <span className="course-category-indicator" aria-hidden="true">{selected ? "✓" : "+"}</span>
                <span className="course-category-copy"><strong>{course.name}</strong><small>{course.description}</small></span>
                <span className="course-category-action">{selected ? "Selected" : "Select"}</span>
              </button>;
            })}
          </div>
        </section>
      </div>}

      {token && messagesPanelOpen && <div className="messages-dialog-backdrop" role="dialog" aria-modal="true" aria-label="Messages" onMouseDown={(event) => { if (event.target === event.currentTarget) setMessagesPanelOpen(false); }}>
        <section className="messages-dialog">
          <header className="messages-dialog-header">
            {activeConversation ? <button type="button" className="messages-back-button" onClick={() => { setActiveConversation(null); setConversationMessages([]); loadMessageConversations(); }} aria-label="Back to conversations">←</button> : <span className="messages-header-spacer" />}
            <div className="messages-header-title">
              <h2>{activeConversation?.username || "Messages"}</h2>
              {activeConversation?.fullName && <small>{activeConversation.fullName}</small>}
            </div>
            <button type="button" onClick={() => setMessagesPanelOpen(false)} aria-label="Close messages">×</button>
          </header>
          <div className={`messages-layout ${activeConversation ? "conversation-open" : ""}`}>
            <aside className="message-inbox" aria-label="Conversations">
              {messageConversationsLoading ? <p className="messages-placeholder">Loading conversations…</p> : messageConversations.length ? messageConversations.map((conversation) => (
                <button key={conversation.userId} type="button" className={`message-conversation-item ${activeConversation?.userId === conversation.userId ? "is-active" : ""}`} onClick={() => openDirectConversation({ id: conversation.userId, username: conversation.username, fullName: conversation.fullName, profilePhotoUrl: conversation.profilePhotoUrl })}>
                  <span className="message-avatar">{conversation.profilePhotoUrl ? <img src={`http://localhost:8080${conversation.profilePhotoUrl}`} alt="" onError={(event) => { event.currentTarget.style.display = "none"; }} /> : (conversation.username || "P").charAt(0).toUpperCase()}</span>
                  <span className="message-conversation-copy"><strong>{conversation.username}</strong><small>{conversation.latestMessage}</small></span>
                  {conversation.unreadCount > 0 && <span className="message-unread-count">{conversation.unreadCount}</span>}
                </button>
              )) : <p className="messages-placeholder">{directMessageError || "No conversations yet. Open a profile and send a message to start one."}</p>}
            </aside>
            <section className="message-thread" aria-label="Conversation">
              {!activeConversation ? <div className="message-thread-empty"><span aria-hidden="true">✉</span><strong>Your messages</strong><p>Choose a conversation or send a message from someone’s profile.</p>{directMessageError && <p className="messages-error">{directMessageError}</p>}</div> : <>
                <div className="message-thread-list">
                  {directMessageError && <p className="messages-error">{directMessageError}</p>}
                  {conversationLoading ? <p className="messages-placeholder">Loading messages…</p> : conversationMessages.length ? conversationMessages.map((directMessage) => {
                    const isMine = directMessage.senderId === profile?.id || directMessage.senderUsername === profile?.username;
                    return <article key={directMessage.id} className={`chat-message ${isMine ? "is-mine" : "is-theirs"}`}>
                      <p>{directMessage.content}</p>
                      <time>{new Date(directMessage.createdAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</time>
                    </article>;
                  }) : <p className="messages-placeholder">Start the conversation with {activeConversation.username}.</p>}
                </div>
                <form className="message-compose" onSubmit={handleSendDirectMessage}>
                  <textarea value={directMessageDraft} onChange={(event) => setDirectMessageDraft(event.target.value)} placeholder="Write a message…" maxLength={2000} rows={1} required aria-label="Write a message" />
                  <button type="submit" disabled={messageSending || !directMessageDraft.trim()}>{messageSending ? "Sending…" : "Send"}</button>
                </form>
              </>}
            </section>
          </div>
        </section>
      </div>}

      {token && !profilePageOpen && !viewedProfile && (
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

      {storyViewer && (
        <div
          className="story-viewer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`${storyViewer.username}'s story`}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setStoryViewer(null);
          }}
        >
          <section className="story-viewer">
            <div className="story-viewer-topbar">
              <strong>{storyViewer.username}</strong>
              <span>{new Date(storyViewer.createdAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</span>
              <button type="button" onClick={() => setStoryViewer(null)} aria-label="Close story">×</button>
            </div>
            <img src={`http://localhost:8080${storyViewer.imageUrl}`} alt={`Story by ${storyViewer.username}`} />
            <div className="story-viewer-controls">
              <button
                type="button"
                onClick={() => {
                  const index = stories.findIndex((story) => story.id === storyViewer.id);
                  if (index > 0) { markStorySeen(stories[index - 1].id); setStoryViewer(stories[index - 1]); }
                }}
                disabled={stories.findIndex((story) => story.id === storyViewer.id) <= 0}
                aria-label="Previous story"
              >‹</button>
              <button
                type="button"
                onClick={() => {
                  const index = stories.findIndex((story) => story.id === storyViewer.id);
                  if (index < stories.length - 1) { markStorySeen(stories[index + 1].id); setStoryViewer(stories[index + 1]); }
                }}
                disabled={stories.findIndex((story) => story.id === storyViewer.id) >= stories.length - 1}
                aria-label="Next story"
              >›</button>
            </div>
          </section>
        </div>
      )}

      {commentPost && (
        <div className="comment-dialog-backdrop" role="dialog" aria-modal="true" aria-label={`Comments on ${commentPost.username}'s post`}
          onMouseDown={(event) => { if (event.target === event.currentTarget) setCommentPost(null); }}>
          <section className="comment-dialog">
            <div className="comment-dialog-header"><strong>Comments</strong><button type="button" onClick={() => setCommentPost(null)} aria-label="Close comments">×</button></div>
            <div className="comment-dialog-post"><strong>{commentPost.username}</strong>{commentPost.content && <p>{commentPost.content}</p>}</div>
            <div className="comment-dialog-list">
              {(commentsByPost[commentPost.id] || []).length ? (commentsByPost[commentPost.id] || []).map((comment) => (
                <div className="comment-item" key={comment.id}><strong>{comment.username}</strong><span>{comment.createdAt ? new Date(comment.createdAt).toLocaleString() : ""}</span><p>{comment.content}</p></div>
              )) : <p className="no-comments">No comments yet</p>}
            </div>
            {token && <form className="comment-form" onSubmit={(event) => handleAddComment(event, commentPost.id)}>
              <input autoFocus type="text" value={commentDrafts[commentPost.id] || ""}
                onChange={(event) => setCommentDrafts((current) => ({ ...current, [commentPost.id]: event.target.value }))}
                placeholder="Your thoughts..." aria-label="Your thoughts" maxLength={1000} required />
            </form>}
          </section>
        </div>
      )}

      {followListDialog && <div className="follow-list-backdrop" role="dialog" aria-modal="true" aria-label={followListDialog.listType === "followers" ? "Followers" : "Following"}
        onMouseDown={(event) => { if (event.target === event.currentTarget) setFollowListDialog(null); }}>
        <section className="follow-list-dialog">
          <div className="follow-list-header"><h2>{followListDialog.listType === "followers" ? "Followers" : "Following"}</h2><button type="button" onClick={() => setFollowListDialog(null)} aria-label="Close list">×</button></div>
          <div className="follow-list-content">
            {followListLoading ? <p className="follow-list-empty">Loading…</p> : followListUsers.length ? followListUsers.map((person) => <button key={person.id} type="button" className="follow-list-user" onClick={() => openPublicProfile(person.username)}>
              <span className="search-result-avatar">{(person.username || "P").charAt(0).toUpperCase()}{person.profilePhotoUrl && <img src={`http://localhost:8080${person.profilePhotoUrl}`} alt="" />}</span>
              <span><strong>{person.username}</strong><small>{person.fullName}</small></span>
            </button>) : <p className="follow-list-empty">No {followListDialog.listType} yet.</p>}
          </div>
        </section>
      </div>}

      <footer className="footer">
        POWERME · Built for the strength community
      </footer>
    </div>
  );
}

export default App;
