
import { useCallback, useEffect, useState } from "react";
import "./App.css";

const API_BASE_URL = "http://localhost:8080/api";
const MAX_POST_VIDEO_BYTES = 50 * 1024 * 1024;
const MAX_POST_VIDEO_DURATION_SECONDS = 20;
const isSupportedPostVideoSize = (width, height) =>
  width === 1080 && (height === 1920 || height === 1350);
const COURSE_CATEGORIES = [
  { id: "powerlifting", name: "Powerlifting", description: "Strength training and lifting technique." },
  { id: "weight-loss", name: "Weight loss", description: "Training plans focused on weight loss." },
  { id: "weight-gain", name: "Weight gain", description: "Training plans focused on weight gain." },
];
const POWERLIFTING_EXPERIENCE_OPTIONS = [
  "Beginner (< 1 year)",
  "Intermediate (1-3 years)",
  "Advanced (3-5 years)",
  "Competitive (5+ years)",
];
const GYM_DAYS_OPTIONS = [1, 2, 3, 4, 5, 6, 7];
const COUNTRY_CODE_OPTIONS = [
  { code: "+91", label: "IN +91 (India)" },
  { code: "+1", label: "US/CA +1 (United States / Canada)" },
  { code: "+44", label: "UK +44 (United Kingdom)" },
  { code: "+61", label: "AU +61 (Australia)" },
  { code: "+971", label: "AE +971 (UAE)" },
  { code: "+966", label: "SA +966 (Saudi Arabia)" },
  { code: "+65", label: "SG +65 (Singapore)" },
  { code: "+60", label: "MY +60 (Malaysia)" },
  { code: "+62", label: "ID +62 (Indonesia)" },
  { code: "+63", label: "PH +63 (Philippines)" },
  { code: "+64", label: "NZ +64 (New Zealand)" },
  { code: "+92", label: "PK +92 (Pakistan)" },
  { code: "+880", label: "BD +880 (Bangladesh)" },
  { code: "+94", label: "LK +94 (Sri Lanka)" },
  { code: "+977", label: "NP +977 (Nepal)" },
  { code: "+49", label: "DE +49 (Germany)" },
  { code: "+33", label: "FR +33 (France)" },
  { code: "+39", label: "IT +39 (Italy)" },
  { code: "+34", label: "ES +34 (Spain)" },
  { code: "+31", label: "NL +31 (Netherlands)" },
  { code: "+353", label: "IE +353 (Ireland)" },
  { code: "+41", label: "CH +41 (Switzerland)" },
  { code: "+46", label: "SE +46 (Sweden)" },
  { code: "+47", label: "NO +47 (Norway)" },
  { code: "+45", label: "DK +45 (Denmark)" },
  { code: "+48", label: "PL +48 (Poland)" },
  { code: "+90", label: "TR +90 (Turkey)" },
  { code: "+7", label: "RU +7 (Russia)" },
  { code: "+81", label: "JP +81 (Japan)" },
  { code: "+82", label: "KR +82 (South Korea)" },
  { code: "+86", label: "CN +86 (China)" },
  { code: "+55", label: "BR +55 (Brazil)" },
  { code: "+52", label: "MX +52 (Mexico)" },
  { code: "+27", label: "ZA +27 (South Africa)" },
  { code: "+234", label: "NG +234 (Nigeria)" },
  { code: "+254", label: "KE +254 (Kenya)" },
  { code: "+20", label: "EG +20 (Egypt)" },
  { code: "+974", label: "QA +974 (Qatar)" },
  { code: "+965", label: "KW +965 (Kuwait)" },
];

function App() {
  const [posts, setPosts] = useState([]);
  const [stories, setStories] = useState([]);
  const [storyViewer, setStoryViewer] = useState(null);
  const [seenStoryIds, setSeenStoryIds] = useState([]);
  const [storyUploading, setStoryUploading] = useState(false);
  const [storyMenuOpen, setStoryMenuOpen] = useState(false);
  const [deletingStories, setDeletingStories] = useState([]);
  const [storyViewersOpen, setStoryViewersOpen] = useState(false);
  const [storyViewers, setStoryViewers] = useState([]);
  const [storyViewersLoading, setStoryViewersLoading] = useState(false);
  const [storyViewersError, setStoryViewersError] = useState("");
  const [token, setToken] = useState(
    () => sessionStorage.getItem("powermeToken") || ""
  );

  const [identifier, setIdentifier] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [phoneCountryCode, setPhoneCountryCode] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [emailOtp, setEmailOtp] = useState("");
  const [registrationPending, setRegistrationPending] = useState(false);
  const [otpExpiresSeconds, setOtpExpiresSeconds] = useState(0);
  const [otpResendSeconds, setOtpResendSeconds] = useState(0);
  const [otpResending, setOtpResending] = useState(false);
  const [authMode, setAuthMode] = useState("register");
  const [resetMode, setResetMode] = useState(false);
  const [resetStep, setResetStep] = useState("email");
  const [resetEmail, setResetEmail] = useState("");
  const [resetOtp, setResetOtp] = useState("");
  const [resetNewPassword, setResetNewPassword] = useState("");
  const [authInputsUnlocked, setAuthInputsUnlocked] = useState(false);
  const [authFormKey, setAuthFormKey] = useState(() => Math.random().toString(36).slice(2));
  const [content, setContent] = useState("");
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [videoFile, setVideoFile] = useState(null);
  const [videoPreview, setVideoPreview] = useState("");
  const [videoDurationSeconds, setVideoDurationSeconds] = useState(null);
  const [videoDimensions, setVideoDimensions] = useState(null);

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
  const [selectedProfilePostId, setSelectedProfilePostId] = useState(null);
  const [commentPost, setCommentPost] = useState(null);
  const [messagesPanelOpen, setMessagesPanelOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notificationsUnreadCount, setNotificationsUnreadCount] = useState(0);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [messageConversations, setMessageConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [conversationMessages, setConversationMessages] = useState([]);
  const [directMessageDraft, setDirectMessageDraft] = useState("");
  const [messageConversationsLoading, setMessageConversationsLoading] = useState(false);
  const [conversationLoading, setConversationLoading] = useState(false);
  const [messageSending, setMessageSending] = useState(false);
  const [directMessageError, setDirectMessageError] = useState("");
  const [coursesPanelOpen, setCoursesPanelOpen] = useState(false);
  const [coursesNotice, setCoursesNotice] = useState("");
  const [selectedCourses, setSelectedCourses] = useState(() => {
    try { return JSON.parse(localStorage.getItem("powermeCourses") || "[]"); }
    catch { return []; }
  });
  const [powerliftingModalOpen, setPowerliftingModalOpen] = useState(false);
  const [powerliftingProfile, setPowerliftingProfile] = useState(null);
  const [plBodyWeight, setPlBodyWeight] = useState("");
  const [plSquatPr, setPlSquatPr] = useState("");
  const [plBenchPr, setPlBenchPr] = useState("");
  const [plDeadliftPr, setPlDeadliftPr] = useState("");
  const [plCurrentInjury, setPlCurrentInjury] = useState("");
  const [plPastInjury, setPlPastInjury] = useState("");
  const [plExperience, setPlExperience] = useState(POWERLIFTING_EXPERIENCE_OPTIONS[0]);
  const [plGymDays, setPlGymDays] = useState(4);
  const [plSaving, setPlSaving] = useState(false);
  const [plError, setPlError] = useState("");
  const [profilePageOpen, setProfilePageOpen] = useState(() => window.location.hash === "#profile");
  const [profileEditMode, setProfileEditMode] = useState(false);
  const [postModalOpen, setPostModalOpen] = useState(false);
  const [composerMode, setComposerMode] = useState("choose");
  const [postMenuId, setPostMenuId] = useState(null);
  const [deletingPosts, setDeletingPosts] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const unreadMessageCount = messageConversations.reduce((total, conversation) => {
    const count = Number(conversation.unreadCount);
    return total + (Number.isFinite(count) ? Math.max(0, count) : 0);
  }, 0);

  const loadNotifications = useCallback(async (showLoading = false) => {
    if (!token) return;
    if (showLoading) setNotificationsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/notifications`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) return;
      const data = await response.json().catch(() => ({}));
      if ((sessionStorage.getItem("powermeToken") || "") !== token) return;
      setNotifications(Array.isArray(data.items) ? data.items : []);
      setNotificationsUnreadCount(Math.max(0, Number(data.unreadCount) || 0));
    } catch {
      // Keep the last notification list when a background refresh is unavailable.
    } finally {
      setNotificationsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!token) {
      setNotifications([]);
      setNotificationsUnreadCount(0);
      setNotificationsOpen(false);
      return undefined;
    }

    loadNotifications(true);
    const timer = window.setInterval(loadNotifications, 15000);
    return () => window.clearInterval(timer);
  }, [loadNotifications, token]);

  async function handleMarkNotificationsRead() {
    if (!token || notificationsUnreadCount === 0) return;
    try {
      const response = await fetch(`${API_BASE_URL}/notifications/read`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error("Could not mark notifications as read.");
      const readAt = new Date().toISOString();
      setNotifications((current) => current.map((item) => ({ ...item, readAt: item.readAt || readAt })));
      setNotificationsUnreadCount(0);
    } catch (err) {
      setError(err.message || "Could not mark notifications as read.");
    }
  }

  const clearAuthForms = useCallback(() => {
    setAuthInputsUnlocked(false);
    setAuthFormKey(Math.random().toString(36).slice(2));
    setIdentifier("");
    setEmail("");
    setPassword("");
    setPasswordVisible(false);
    setFullName("");
    setUsername("");
    setPhoneCountryCode("");
    setPhoneNumber("");
    setDateOfBirth("");
    setEmailOtp("");
    setRegistrationPending(false);
    setOtpExpiresSeconds(0);
    setOtpResendSeconds(0);
    setOtpResending(false);
    setResetMode(false);
    setResetStep("email");
    setResetEmail("");
    setResetOtp("");
    setResetNewPassword("");
  }, []);

  function switchAuthMode(nextMode) {
    clearAuthForms();
    setAuthMode(nextMode);
    setError("");
    setMessage("");
  }

  useEffect(() => {
    const handlePageShow = (event) => {
      if (!token || event.persisted) clearAuthForms();
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, [clearAuthForms, token]);

  useEffect(() => {
    if (!token) {
      setMessageConversations([]);
      return undefined;
    }

    let active = true;
    let refreshInFlight = false;
    const refreshUnreadMessages = async () => {
      if (refreshInFlight) return;
      refreshInFlight = true;
      try {
        const response = await fetch(`${API_BASE_URL}/messages/conversations`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) return;
        const data = await response.json().catch(() => []);
        if (active) setMessageConversations(Array.isArray(data) ? data : []);
      } catch {
        // Keep the last known unread count if a background refresh is unavailable.
      } finally {
        refreshInFlight = false;
      }
    };

    refreshUnreadMessages();
    const timer = window.setInterval(refreshUnreadMessages, 15000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [token]);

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
      const response = await fetch(`${API_BASE_URL}/stories`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!response.ok) return;
      const data = await response.json();
      if ((sessionStorage.getItem("powermeToken") || "") !== token) return;
      setStories(Array.isArray(data) ? data : []);
    } catch {
      if ((sessionStorage.getItem("powermeToken") || "") === token) {
        setStories([]);
      }
    }
  }, [token]);

  function getStoriesForAuthor(allStories, author) {
    return allStories
      .filter((story) => story.username === author)
      .slice()
      .sort((a, b) => {
        const timeDiff = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        return timeDiff !== 0 ? timeDiff : a.id - b.id;
      });
  }

  function getOrderedStories(allStories) {
    const authors = [...new Set(allStories.map((story) => story.username))];
    return authors.flatMap((author) => getStoriesForAuthor(allStories, author));
  }

  function openAuthorStories(author) {
    const authorStories = getStoriesForAuthor(stories, author);
    if (!authorStories.length) return;
    const firstUnseen = authorStories.find(
      (story) => !story.viewed && !seenStoryIds.includes(story.id)
    );
    openStoryViewer(firstUnseen || authorStories[0]);
  }

  function isStoryOwned(story) {
    return Boolean(story && (story.owned || (profile?.username && story.username === profile.username)));
  }

  function closeStoryViewer() {
    setStoryViewer(null);
    setStoryMenuOpen(false);
    setStoryViewersOpen(false);
    setStoryViewers([]);
    setStoryViewersError("");
  }

  async function recordStoryView(story) {
    if (!token || !story || isStoryOwned(story)) return;
    try {
      const response = await fetch(`${API_BASE_URL}/stories/${story.id}/view`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok && (sessionStorage.getItem("powermeToken") || "") === token) {
        setStories((current) =>
          current.map((item) => (item.id === story.id ? { ...item, viewed: true } : item))
        );
      }
    } catch {
      // Non-blocking view tracking.
    }
  }

  function openStoryViewer(story) {
    if (!story) return;
    setStoryMenuOpen(false);
    setStoryViewersOpen(false);
    setStoryViewers([]);
    setStoryViewersError("");
    markStorySeen(story.id);
    setStoryViewer(story);
    recordStoryView(story);
  }

  async function openStoryViewers(storyId) {
    if (!token || !storyId) return;
    setStoryMenuOpen(false);
    setStoryViewersOpen(true);
    setStoryViewersLoading(true);
    setStoryViewersError("");
    try {
      const response = await fetch(`${API_BASE_URL}/stories/${storyId}/views`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.detail || data.message || "Unable to load Vibe viewers.");
      }
      const data = await response.json();
      const viewers = Array.isArray(data) ? data : [];
      setStoryViewers(viewers);
      setStories((current) =>
        current.map((item) => (item.id === storyId ? { ...item, viewCount: viewers.length } : item))
      );
      setStoryViewer((current) =>
        current && current.id === storyId ? { ...current, viewCount: viewers.length } : current
      );
    } catch (err) {
      setStoryViewers([]);
      setStoryViewersError(err.message);
    } finally {
      setStoryViewersLoading(false);
    }
  }

  async function handleDeleteStory(storyId) {
    if (!token || deletingStories.includes(storyId)) return;
    setDeletingStories((current) => [...current, storyId]);
    setError("");
    setMessage("");
    try {
      const response = await fetch(`${API_BASE_URL}/stories/${storyId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.detail || data.message || "Could not delete Vibe.");
      }

      const deletedAuthor = storyViewer?.username;
      const remainingStories = stories.filter((item) => item.id !== storyId);
      setStories(remainingStories);
      setSeenStoryIds((current) => {
        const next = current.filter((id) => id !== storyId);
        return next;
      });
      setStoryMenuOpen(false);
      setStoryViewersOpen(false);
      setStoryViewers([]);
      setStoryViewersError("");

      const remainingAuthorStories = deletedAuthor
        ? getStoriesForAuthor(remainingStories, deletedAuthor)
        : [];
      if (remainingAuthorStories.length) {
        openStoryViewer(remainingAuthorStories[0]);
      } else {
        setStoryViewer(null);
      }
      setMessage("Vibe deleted successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingStories((current) => current.filter((id) => id !== storyId));
    }
  }

  function markStorySeen(storyId) {
    setSeenStoryIds((current) => {
      if (current.includes(storyId)) return current;
      return [...current, storyId];
    });
  }

  useEffect(() => {
    setSeenStoryIds([]);
    setStories([]);
    setStoryViewer(null);
  }, [token]);

  useEffect(() => {
    loadStories();
  }, [loadStories]);

  useEffect(() => {
    const expirationTimes = stories
      .map((story) => new Date(story.expiresAt).getTime())
      .filter(Number.isFinite);
    if (!expirationTimes.length) return undefined;

    const nextExpiration = Math.min(...expirationTimes);
    const timer = window.setTimeout(() => {
      const now = Date.now();
      setStories((current) => current.filter((story) => {
        const expiresAt = new Date(story.expiresAt).getTime();
        return !Number.isFinite(expiresAt) || expiresAt > now;
      }));

      if (storyViewer && new Date(storyViewer.expiresAt).getTime() <= now) {
        setStoryViewer(null);
        setStoryMenuOpen(false);
        setStoryViewersOpen(false);
        setStoryViewers([]);
        setStoryViewersError("");
      }
    }, Math.max(0, nextExpiration - Date.now()));

    return () => window.clearTimeout(timer);
  }, [stories, storyViewer]);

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

  function applyPowerliftingDraft(data) {
    setPlBodyWeight(data?.bodyWeightKg != null ? String(data.bodyWeightKg) : "");
    setPlSquatPr(data?.squatPrKg != null ? String(data.squatPrKg) : "");
    setPlBenchPr(data?.benchPrKg != null ? String(data.benchPrKg) : "");
    setPlDeadliftPr(data?.deadliftPrKg != null ? String(data.deadliftPrKg) : "");
    setPlCurrentInjury(data?.currentInjury && data.currentInjury !== "None" ? data.currentInjury : "");
    setPlPastInjury(data?.pastInjury && data.pastInjury !== "None" ? data.pastInjury : "");
    setPlExperience(data?.experience || POWERLIFTING_EXPERIENCE_OPTIONS[0]);
    setPlGymDays(data?.gymDaysPerWeek ? Number(data.gymDaysPerWeek) : 4);
  }

  async function loadPowerliftingProfile() {
    if (!token) return null;
    try {
      const response = await fetch(`${API_BASE_URL}/courses/powerlifting`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.status === 204 || !response.ok) {
        setPowerliftingProfile(null);
        return null;
      }
      const data = await response.json();
      setPowerliftingProfile(data);
      return data;
    } catch {
      return null;
    }
  }

  async function openCoursesPanel() {
    setCoursesNotice("");
    setCoursesPanelOpen(true);
    await loadPowerliftingProfile();
  }

  async function openPowerliftingModal() {
    setPlError("");
    const existing = powerliftingProfile || (await loadPowerliftingProfile());
    applyPowerliftingDraft(existing);
    setPowerliftingModalOpen(true);
  }

  function handleCourseSelect(courseId) {
    if (courseId === "powerlifting") {
      openPowerliftingModal();
      return;
    }
    toggleCourse(courseId);
  }

  async function handleSavePowerliftingProfile(event) {
    event.preventDefault();
    if (!token || plSaving) return;

    const bodyWeightKg = Number(plBodyWeight);
    const squatPrKg = Number(plSquatPr);
    const benchPrKg = Number(plBenchPr);
    const deadliftPrKg = Number(plDeadliftPr);
    const gymDaysPerWeek = Number(plGymDays);

    if (!Number.isFinite(bodyWeightKg) || bodyWeightKg < 20 || bodyWeightKg > 350) {
      setPlError("Enter a valid body weight between 20 and 350 kg.");
      return;
    }
    if (!Number.isFinite(squatPrKg) || squatPrKg < 0 || squatPrKg > 600) {
      setPlError("Enter a valid Squat PR between 0 and 600 kg.");
      return;
    }
    if (!Number.isFinite(benchPrKg) || benchPrKg < 0 || benchPrKg > 500) {
      setPlError("Enter a valid Bench PR between 0 and 500 kg.");
      return;
    }
    if (!Number.isFinite(deadliftPrKg) || deadliftPrKg < 0 || deadliftPrKg > 600) {
      setPlError("Enter a valid Deadlift PR between 0 and 600 kg.");
      return;
    }
    if (!Number.isInteger(gymDaysPerWeek) || gymDaysPerWeek < 1 || gymDaysPerWeek > 7) {
      setPlError("Select how many days per week you go to the gym (1-7).");
      return;
    }

    setPlSaving(true);
    setPlError("");
    try {
      const response = await fetch(`${API_BASE_URL}/courses/powerlifting`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          bodyWeightKg,
          squatPrKg,
          benchPrKg,
          deadliftPrKg,
          currentInjury: plCurrentInjury.trim() || "None",
          pastInjury: plPastInjury.trim() || "None",
          experience: plExperience,
          gymDaysPerWeek,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const validationMessage = Array.isArray(data.errors) ? data.errors[0]?.defaultMessage : "";
        throw new Error(data.message || validationMessage || data.detail || data.error || "Could not save Powerlifting details.");
      }

      setPowerliftingProfile(data);
      setSelectedCourses((current) => {
        const next = current.includes("powerlifting") ? current : [...current, "powerlifting"];
        localStorage.setItem("powermeCourses", JSON.stringify(next));
        return next;
      });
      setPowerliftingModalOpen(false);
      setCoursesNotice("Powerlifting course selected and details saved.");
      setMessage("Powerlifting course selected and details saved.");
    } catch (err) {
      setPlError(err.message);
    } finally {
      setPlSaving(false);
    }
  }

  function handleRemovePowerliftingCourse() {
    setSelectedCourses((current) => {
      const next = current.filter((id) => id !== "powerlifting");
      localStorage.setItem("powermeCourses", JSON.stringify(next));
      return next;
    });
    setCoursesNotice("");
    setPowerliftingModalOpen(false);
  }

  async function handleCreateStory(event) {
    const image = event.target.files?.[0];
    event.target.value = "";
    if (!image) return;
    if (!token) {
      clearAuthForms();
      setAuthMode("login");
      setError("Log in to share a Vibe.");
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
        throw new Error(data.detail || data.message || "Unable to upload Vibe.");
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
      setSeenStoryIds([]);
      setStories([]);
      setStoryViewer(null);
      setToken(receivedToken);
      clearAuthForms();
      setAuthMode("login");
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
      if (!response.ok) throw new Error(data.detail || data.message || data.error || "Could not send reset OTP.");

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
      if (!response.ok) throw new Error(data.detail || data.message || data.error || "Could not reset password.");

      clearAuthForms();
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

    if (!phoneCountryCode) {
      setError("Please select a country code for your phone number.");
      return;
    }

    const localDigits = phoneNumber.replace(/\D/g, "");
    const fullPhoneNumber = `${phoneCountryCode}${localDigits}`;
    if (!/^\+[0-9]{7,15}$/.test(fullPhoneNumber)) {
      setError("Enter a valid phone number.");
      return;
    }

    setLoginLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          username: username.trim(),
          email: email.trim(),
          phoneNumber: fullPhoneNumber,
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
        data.message || "Your verification email is on its way."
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
      setMessage(data.message || "A new verification email is on its way.");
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
        const verificationError = new Error(data.detail || data.message || data.error || "Verification failed.");
        verificationError.status = response.status;
        throw verificationError;
      }

      clearAuthForms();
      setAuthMode("login");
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
      setSelectedProfilePostId((current) => (current === postId ? null : current));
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
    setSeenStoryIds([]);
    setStories([]);
    setStoryViewer(null);
    setProfile(null);
    setProfileUsername("");
    setProfileBio("");
    setProfileMenuOpen(false);
    setMessagesPanelOpen(false);
    setMessageConversations([]);
    setActiveConversation(null);
    setConversationMessages([]);
    setDirectMessageDraft("");
    setDirectMessageError("");
    
    setProfilePageOpen(false);
    setViewedProfile(null);
    setProfilePosts([]);
    setFollowListDialog(null);
    setFollowListUsers([]);
    setSelectedProfilePostId(null);
    setCoursesPanelOpen(false);
    setCoursesNotice("");
    setPowerliftingModalOpen(false);
    setPowerliftingProfile(null);
    setPlError("");
    closeStoryViewer();
    clearAuthForms();
    setAuthMode("login");
    window.history.replaceState(window.history.state, "", `${window.location.pathname}${window.location.search}`);
    setMessage("You have logged out.");
    setError("");
  }

  function clearPostComposerDraft() {
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    if (videoPreview) URL.revokeObjectURL(videoPreview);
    setContent("");
    setPhoto(null);
    setPhotoPreview("");
    setVideoFile(null);
    setVideoPreview("");
    setVideoDurationSeconds(null);
    setVideoDimensions(null);
  }

  function openPostComposer() {
    clearPostComposerDraft();
    setComposerMode("choose");
    setPostModalOpen(true);
    setError("");
    setMessage("");
  }

  function closePostComposer() {
    clearPostComposerDraft();
    setComposerMode("choose");
    setPostModalOpen(false);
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

      closePostComposer();
      setMessage("Post published successfully.");
      await loadPosts();
    } catch (err) {
      setError(err.message);
    } finally {
      setPublishing(false);
    }
  }

  async function handleCreateVideo(event) {
    event.preventDefault();

    if (!token) {
      setError("Please log in before publishing a video.");
      return;
    }
    if (!videoFile) {
      setError("Select an MP4 video before publishing.");
      return;
    }
    if (videoFile.size > MAX_POST_VIDEO_BYTES) {
      setError("Video must be 50 MB or smaller.");
      return;
    }
    if (!Number.isFinite(videoDurationSeconds)) {
      setError("Wait for the video duration to load, then try again.");
      return;
    }
    if (videoDurationSeconds > MAX_POST_VIDEO_DURATION_SECONDS) {
      setError("Videos must be 20 seconds or shorter.");
      return;
    }
    if (!videoDimensions || !isSupportedPostVideoSize(videoDimensions.width, videoDimensions.height)) {
      setError("Video dimensions must be 1080x1920 or 1080x1350 pixels.");
      return;
    }

    setPublishing(true);
    setError("");
    setMessage("");

    try {
      const formData = new FormData();
      formData.append("content", content.trim());
      formData.append("video", videoFile);

      const response = await fetch(`${API_BASE_URL}/posts/with-video`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await response.json().catch(() => ({}));

      if (response.status === 401 || response.status === 403) {
        throw new Error("Your session may have expired. Please log in again.");
      }
      if (!response.ok) {
        throw new Error(data.message || data.error || "Could not publish video.");
      }

      closePostComposer();
      setMessage("Video published successfully.");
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
          {token && <div className="notification-wrap">
            <button
              type="button"
              className="notification-toggle"
              aria-label={notificationsUnreadCount > 0 ? `Notifications, ${notificationsUnreadCount} unread` : "Notifications"}
              aria-expanded={notificationsOpen}
              onClick={() => {
                const willOpen = !notificationsOpen;
                setNotificationsOpen(willOpen);
                if (willOpen) loadNotifications(true);
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
              </svg>
              {notificationsUnreadCount > 0 && <span className="notification-badge">{notificationsUnreadCount > 99 ? "99+" : notificationsUnreadCount}</span>}
            </button>
            {notificationsOpen && <section className="notification-panel" aria-label="Notifications">
              <div className="notification-panel-heading">
                <strong>Notifications</strong>
                {notificationsUnreadCount > 0 && <button type="button" onClick={handleMarkNotificationsRead}>Mark all read</button>}
              </div>
              <div className="notification-list">
                {notificationsLoading && notifications.length === 0 ? (
                  <p className="notification-empty">Loading notifications…</p>
                ) : notifications.length === 0 ? (
                  <p className="notification-empty">No notifications yet.</p>
                ) : notifications.map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    className={`notification-item${item.readAt ? "" : " is-unread"}`}
                    onClick={() => {
                      setNotificationsOpen(false);
                      openPublicProfile(item.actorUsername);
                    }}
                  >
                    <span className="notification-avatar">
                      {(item.actorUsername || "P").charAt(0).toUpperCase()}
                      {item.actorProfilePhotoUrl && <img src={`http://localhost:8080${item.actorProfilePhotoUrl}`} alt="" onError={(event) => { event.currentTarget.style.display = "none"; }} />}
                    </span>
                    <span className="notification-copy">
                      <span>
                        <strong>{item.actorUsername}</strong>{" "}
                        {item.type === "FOLLOW" ? "started following you" : item.type === "LIKE" ? "liked your post" : "commented on your post"}
                      </span>
                      {item.type === "COMMENT" && item.detail && <small className="notification-detail">“{item.detail}”</small>}
                      <small>{item.createdAt ? new Date(item.createdAt).toLocaleString([], { dateStyle: "short", timeStyle: "short" }) : ""}</small>
                    </span>
                    {!item.readAt && <span className="notification-unread-dot" aria-label="Unread" />}
                  </button>
                ))}
              </div>
            </section>}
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

      <main className={`main-content${!token ? " auth-main-content" : ""}`} id="home">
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
            <div className="public-profile-posts">
              {profilePosts.length ? profilePosts.map((post) => (
                <button
                  key={post.id}
                  type="button"
                  className="public-profile-post"
                  onClick={() => setSelectedProfilePostId(post.id)}
                  aria-label={`View post by ${post.username}`}
                >
                  {post.imageUrl ? (
                    <img src={`http://localhost:8080${post.imageUrl}`} alt={post.content || `Post by ${post.username}`} />
                  ) : post.videoUrl ? (
                    <video src={`http://localhost:8080${post.videoUrl}`} muted preload="metadata" playsInline aria-label={`Video post by ${post.username}`} />
                  ) : (
                    <p>{post.content}</p>
                  )}
                </button>
              )) : <p className="profile-empty-posts">No posts yet</p>}
            </div>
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
                    <span><strong>{loading ? Number(profile.postCount || 0) : posts.filter((post) => post.owned || post.username === profile.username).length}</strong> posts</span>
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

            <div className="own-profile-posts-section">
              <div className="own-profile-posts-header">
                <h2>Posts</h2>
                <span>{posts.filter((post) => post.owned || post.username === profile.username).length}</span>
              </div>
              {loading ? (
                <p className="profile-empty-posts">Loading posts…</p>
              ) : (
                <div className="public-profile-posts">
                  {(() => {
                    const ownPosts = posts.filter(
                      (post) => post.owned || post.username === profile.username
                    );
                    if (!ownPosts.length) {
                      return <p className="profile-empty-posts">You haven&apos;t published any posts yet.</p>;
                    }
                    return ownPosts.map((post) => (
                      <button
                        key={post.id}
                        type="button"
                        className="public-profile-post"
                        onClick={() => setSelectedProfilePostId(post.id)}
                        aria-label={`View your post${post.content ? `: ${post.content}` : ""}`}
                      >
                        {post.imageUrl ? (
                          <img
                            src={`http://127.0.0.1:8080${post.imageUrl}`}
                            alt={post.content || `Post by ${post.username}`}
                          />
                        ) : post.videoUrl ? (
                          <video
                            src={`http://localhost:8080${post.videoUrl}`}
                            muted
                            preload="metadata"
                            playsInline
                            aria-label={`Video post by ${post.username}`}
                          />
                        ) : (
                          <p>{post.content}</p>
                        )}
                      </button>
                    ));
                  })()}
                </div>
              )}
            </div>
          </section>
        ) : (
          <>
        {token && <section className="stories-section" aria-label="Vibes">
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
              <span className="story-name">{storyUploading ? "Uploading" : "Add Vibe"}</span>
            </label>
            {[...new Set(stories.map((story) => story.username))].map((author) => {
              const authorStories = getStoriesForAuthor(stories, author);
              return (
                <button
                  className="story-item"
                  type="button"
                  key={author}
                  onClick={() => openAuthorStories(author)}
                  aria-label={`View ${author}'s ${authorStories.length > 1 ? `Vibes (${authorStories.length})` : "Vibe"}`}
                >
                  <span className={`story-ring ${authorStories.every((story) => story.viewed || seenStoryIds.includes(story.id)) ? "story-ring-seen" : ""}`}>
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
          <div className="auth-layout">
          <section className="account-panel auth-account-panel">
              <div className="auth-tabs">
                <button
                  type="button"
                  className={authMode === "register" ? "active" : ""}
                  onClick={() => switchAuthMode("register")}
                >
                  Create account
                </button>
                <button
                  type="button"
                  className={authMode === "login" ? "active" : ""}
                  onClick={() => switchAuthMode("login")}
                >
                  Log in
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
                      <form key={`reset-email-${authFormKey}`} className="login-form" autoComplete="off" onSubmit={handleForgotPassword}>
                        <label>
                          Email
                          <input type="email" name={`reset_email_${authFormKey}`} value={resetEmail} onChange={(event) => setResetEmail(event.target.value)} onFocus={() => setAuthInputsUnlocked(true)} readOnly={!authInputsUnlocked} placeholder="Enter your registered email" autoComplete="off" required />
                        </label>
                        <button className="primary-button" type="submit" disabled={loginLoading}>
                          {loginLoading ? "Sending OTP..." : "Send reset OTP"}
                        </button>
                        <button type="button" className="text-button" onClick={() => { clearAuthForms(); setError(""); setMessage(""); }}>Back to login</button>
                      </form>
                    </>
                  ) : (
                    <>
                      <div className="section-heading">
                        <h2>Enter reset OTP</h2>
                        <p>Check {resetEmail} for the 6-digit code.</p>
                      </div>
                      <form key={`reset-otp-${authFormKey}`} className="login-form" autoComplete="off" onSubmit={handleResetPassword}>
                        <label>
                          OTP
                          <input type="text" name={`reset_otp_${authFormKey}`} value={resetOtp} onChange={(event) => setResetOtp(event.target.value)} onFocus={() => setAuthInputsUnlocked(true)} readOnly={!authInputsUnlocked} placeholder="6-digit OTP" maxLength={6} pattern="[0-9]{6}" autoComplete="off" required />
                        </label>
                        <label>
                          New password
                          <input type="password" name={`reset_password_${authFormKey}`} value={resetNewPassword} onChange={(event) => setResetNewPassword(event.target.value)} onFocus={() => setAuthInputsUnlocked(true)} readOnly={!authInputsUnlocked} placeholder="At least 8 characters" minLength={8} autoComplete="off" required />
                        </label>
                        <button className="primary-button" type="submit" disabled={loginLoading}>
                          {loginLoading ? "Resetting..." : "Reset password"}
                        </button>
                        <button type="button" className="text-button" onClick={() => { setResetEmail(""); setResetOtp(""); setResetNewPassword(""); setResetStep("email"); setError(""); setMessage(""); }}>Use another email</button>
                      </form>
                    </>
                  )
                ) : (
                  <>
                    <div className="section-heading">
                      <h2>Log in to PowerMe</h2>
                      <p>Use your existing PowerMe account.</p>
                    </div>

                    <form key={`login-${authFormKey}`} className="login-form" autoComplete="off" onSubmit={handleLogin}>
                      <label>
                        Email, username or phone
                        <input type="text" name={`login_identifier_${authFormKey}`} value={identifier} onChange={(event) => setIdentifier(event.target.value)} onFocus={() => setAuthInputsUnlocked(true)} readOnly={!authInputsUnlocked} placeholder="Enter email, username or phone number" autoComplete="off" required />
                      </label>
                      <label>
                        Password
                        <span className="password-input-wrap">
                          <input className="password-input-control" type={passwordVisible ? "text" : "password"} name={`login_password_${authFormKey}`} value={password} onChange={(event) => setPassword(event.target.value)} onFocus={() => setAuthInputsUnlocked(true)} readOnly={!authInputsUnlocked} placeholder="Enter your password" autoComplete="off" required />
                          <button type="button" className="password-visibility-toggle" aria-label={passwordVisible ? "Hide password" : "Show password"} title={passwordVisible ? "Hide password" : "Show password"} onClick={() => setPasswordVisible((visible) => !visible)}>
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                              <path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6Z" />
                              <circle cx="12" cy="12" r="3" />
                              {passwordVisible && <path d="m4 20 16-16" />}
                            </svg>
                          </button>
                        </span>
                      </label>
                      <button className="primary-button" type="submit" disabled={loginLoading}>
                        {loginLoading ? "Logging in..." : "Log in"}
                      </button>
                      <button type="button" className="text-button" onClick={() => { clearAuthForms(); setResetMode(true); setError(""); setMessage(""); }}>Forgot password?</button>
                    </form>
                  </>
                )
              ) : (
                <>
                  <div className={`section-heading${registrationPending ? " verification-heading" : authMode === "register" ? " registration-heading" : ""}`}>
                    <h2>{registrationPending ? "Verify your email" : "Create a PowerMe account"}</h2>
                    <p>{registrationPending ? `Enter the 6-digit code sent to ${email}.` : "Register, then use your email and password to log in."}</p>
                  </div>

                  {!registrationPending ? (
                    <form key={`register-${authFormKey}`} className="login-form" autoComplete="off" onSubmit={handleRegister}>
                      <label>Full name<input type="text" name={`register_name_${authFormKey}`} value={fullName} onChange={(event) => setFullName(event.target.value)} onFocus={() => setAuthInputsUnlocked(true)} readOnly={!authInputsUnlocked} placeholder="Your full name" autoComplete="off" required /></label>
                      <label>Username<input type="text" name={`register_username_${authFormKey}`} value={username} onChange={(event) => setUsername(event.target.value)} onFocus={() => setAuthInputsUnlocked(true)} readOnly={!authInputsUnlocked} placeholder="Choose a username" autoComplete="off" required /></label>
                      <label>Email<input type="email" name={`register_email_${authFormKey}`} value={email} onChange={(event) => setEmail(event.target.value)} onFocus={() => setAuthInputsUnlocked(true)} readOnly={!authInputsUnlocked} placeholder="Enter your email" autoComplete="off" required /></label>
                      <div className="phone-field">
                        <label htmlFor="register-phone-number">Phone number</label>
                        <div className="phone-input-row">
                          <select
                            id="register-country-code"
                            className="country-code-select"
                            value={phoneCountryCode}
                            onChange={(event) => setPhoneCountryCode(event.target.value)}
                            aria-label="Country code"
                            autoComplete="off"
                            required
                          >
                            <option value="" disabled>Code</option>
                            {COUNTRY_CODE_OPTIONS.map((option) => (
                              <option key={option.code} value={option.code}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                          <input
                            id="register-phone-number"
                            type="tel"
                            value={phoneNumber}
                            onChange={(event) => setPhoneNumber(event.target.value)}
                            onFocus={() => setAuthInputsUnlocked(true)}
                            readOnly={!authInputsUnlocked}
                            placeholder="9876543210"
                            autoComplete="off"
                            required
                          />
                        </div>
                      </div>
                      <label>Date of birth<input type="date" name={`register_dob_${authFormKey}`} value={dateOfBirth} onChange={(event) => setDateOfBirth(event.target.value)} onFocus={() => setAuthInputsUnlocked(true)} readOnly={!authInputsUnlocked} max={new Date().toISOString().split("T")[0]} autoComplete="off" required /></label>
                      <label>Password
                        <span className="password-input-wrap">
                          <input className="password-input-control" type={passwordVisible ? "text" : "password"} name={`register_password_${authFormKey}`} value={password} onChange={(event) => setPassword(event.target.value)} onFocus={() => setAuthInputsUnlocked(true)} readOnly={!authInputsUnlocked} placeholder="Create a password (8+ characters)" autoComplete="off" minLength={8} required />
                          <button type="button" className="password-visibility-toggle" aria-label={passwordVisible ? "Hide password" : "Show password"} title={passwordVisible ? "Hide password" : "Show password"} onClick={() => setPasswordVisible((visible) => !visible)}>
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                              <path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6Z" />
                              <circle cx="12" cy="12" r="3" />
                              {passwordVisible && <path d="m4 20 16-16" />}
                            </svg>
                          </button>
                        </span>
                      </label>
                      <button className="primary-button" type="submit" disabled={loginLoading}>
                        {loginLoading ? "Sending..." : "Send verification code"}
                      </button>
                    </form>
                  ) : (
                    <form key={`register-otp-${authFormKey}`} className="login-form" autoComplete="off" onSubmit={handleVerifyRegistration}>
                      <div className="otp-entry-group">
                        <label htmlFor="registration-email-otp">Email OTP</label>
                        <div className="otp-input-shell">
                          <input id="registration-email-otp" name={`registration_otp_${authFormKey}`} className="otp-code-input" type="text" value={emailOtp} onChange={(event) => setEmailOtp(event.target.value)} onFocus={() => setAuthInputsUnlocked(true)} readOnly={!authInputsUnlocked} placeholder="6-digit email OTP" maxLength={6} pattern="[0-9]{6}" autoComplete="off" required />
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
                      <button
                        type="button"
                        className="text-button registration-restart-button"
                        onClick={() => {
                          clearAuthForms();
                          setAuthMode("register");
                          setError("");
                          setMessage("");
                        }}
                      >
                        Start over
                      </button>
                    </form>
                  )}
                </>
              )}
          </section>

          <aside className="auth-intro-panel">
            <div className="auth-brand-lockup">
              <span className="auth-brand-symbol" aria-hidden="true">
                <svg viewBox="0 0 48 48" fill="none">
                  <path d="M7 17v14M13 12v24M18 20v8M30 20v8M35 12v24M41 17v14M18 24h12" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
                </svg>
              </span>
              <span className="auth-brand-word">POWER<span>ME</span></span>
            </div>
            <p className="auth-intro-kicker">TRAIN · SHARE · GROW</p>
            <h1>Strength is better together.</h1>
            <p className="auth-intro-copy">
              PowerMe brings your training, progress, and people together in one place. Show up for your goals, share the journey, and find a community that keeps you moving.
            </p>

            <div className="auth-benefits">
              <h2>Why use PowerMe?</h2>
              <div className="auth-benefit-list">
                <div className="auth-benefit">
                  <span className="auth-benefit-number">01</span>
                  <p><strong>Make progress visible</strong>Share training posts, videos, and Vibes as you go.</p>
                </div>
                <div className="auth-benefit">
                  <span className="auth-benefit-number">02</span>
                  <p><strong>Find your people</strong>Follow other lifters and stay connected through messages.</p>
                </div>
                <div className="auth-benefit">
                  <span className="auth-benefit-number">03</span>
                  <p><strong>Train with direction</strong>Explore courses for powerlifting, weight loss, and weight gain.</p>
                </div>
              </div>
            </div>
          </aside>
          </div>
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

                    {post.videoUrl && (
                      <div className="post-video-frame">
                        <video
                          src={`http://localhost:8080${post.videoUrl}`}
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
        <button
          type="button"
          className={`side-messages-button${unreadMessageCount > 0 ? " has-unread-messages" : ""}`}
          onClick={openMessagesPanel}
          aria-label={unreadMessageCount > 0 ? `Open messages, ${unreadMessageCount} unread` : "Open messages"}
        >
          <span aria-hidden="true">✉</span><span>Messages</span>
          {unreadMessageCount > 0 && (
            <span className="side-message-unread-badge" aria-live="polite">
              +{unreadMessageCount > 99 ? "99+" : unreadMessageCount}
            </span>
          )}
        </button>
        <button type="button" className="side-courses-button" onClick={openCoursesPanel} aria-label="Open courses">
          <span aria-hidden="true">◎</span><span>Courses</span>
        </button>
      </div>}

      {token && coursesPanelOpen && <div className="courses-dialog-backdrop" role="dialog" aria-modal="true" aria-label="Courses" onMouseDown={(event) => { if (event.target === event.currentTarget) setCoursesPanelOpen(false); }}>
        <section className="courses-dialog">
          <div className="courses-dialog-header"><h2>Courses</h2><button type="button" onClick={() => setCoursesPanelOpen(false)} aria-label="Close courses">×</button></div>
          <p className="courses-intro">Choose the training categories you want to follow.</p>
          {coursesNotice && (
            <div className="notice success-notice" role="status">
              {coursesNotice}
            </div>
          )}
          <div className="course-category-list">
            {COURSE_CATEGORIES.map((course) => {
              const selected = selectedCourses.includes(course.id);
              const isPowerlifting = course.id === "powerlifting";
              return <button key={course.id} type="button" className={`course-category-card ${selected ? "is-selected" : ""}`} aria-pressed={selected} onClick={() => handleCourseSelect(course.id)}>
                <span className="course-category-indicator" aria-hidden="true">{selected ? "✓" : "+"}</span>
                <span className="course-category-copy">
                  <strong>{course.name}</strong>
                  <small>{course.description}</small>
                  {isPowerlifting && selected && powerliftingProfile && (
                    <small className="course-powerlifting-summary">
                      BW {powerliftingProfile.bodyWeightKg} kg · S {powerliftingProfile.squatPrKg} / B {powerliftingProfile.benchPrKg} / D {powerliftingProfile.deadliftPrKg} kg · {powerliftingProfile.gymDaysPerWeek} days/wk
                    </small>
                  )}
                </span>
                <span className="course-category-action">
                  {isPowerlifting ? (selected ? "Edit" : "Setup") : (selected ? "Selected" : "Select")}
                </span>
              </button>;
            })}
          </div>
        </section>
      </div>}

      {token && powerliftingModalOpen && (
        <div
          className="powerlifting-dialog-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Powerlifting details"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setPowerliftingModalOpen(false);
          }}
        >
          <section className="powerlifting-dialog">
            <div className="powerlifting-dialog-header">
              <button
                type="button"
                className="powerlifting-back-button"
                onClick={() => setPowerliftingModalOpen(false)}
                aria-label="Back to courses"
              >
                ←
              </button>
              <h2>Powerlifting Profile</h2>
              <button
                type="button"
                className="powerlifting-close-button"
                onClick={() => {
                  setPowerliftingModalOpen(false);
                  setCoursesPanelOpen(false);
                }}
                aria-label="Close powerlifting form"
              >
                ×
              </button>
            </div>
            <p className="courses-intro">
              Share your current numbers, injury history, experience, and weekly gym schedule so we can tailor your Powerlifting track.
            </p>
            {plError && (
              <div className="notice error-notice" role="alert">
                {plError}
              </div>
            )}
            <form className="powerlifting-form" onSubmit={handleSavePowerliftingProfile}>
              <div className="powerlifting-grid">
                <label>
                  Current body weight (kg)
                  <input
                    type="number"
                    min="20"
                    max="350"
                    step="0.1"
                    value={plBodyWeight}
                    onChange={(event) => setPlBodyWeight(event.target.value)}
                    placeholder="e.g. 75"
                    required
                  />
                </label>
                <label>
                  Squat PR (kg)
                  <input
                    type="number"
                    min="0"
                    max="600"
                    step="0.5"
                    value={plSquatPr}
                    onChange={(event) => setPlSquatPr(event.target.value)}
                    placeholder="e.g. 140"
                    required
                  />
                </label>
                <label>
                  Bench PR (kg)
                  <input
                    type="number"
                    min="0"
                    max="500"
                    step="0.5"
                    value={plBenchPr}
                    onChange={(event) => setPlBenchPr(event.target.value)}
                    placeholder="e.g. 100"
                    required
                  />
                </label>
                <label>
                  Deadlift PR (kg)
                  <input
                    type="number"
                    min="0"
                    max="600"
                    step="0.5"
                    value={plDeadliftPr}
                    onChange={(event) => setPlDeadliftPr(event.target.value)}
                    placeholder="e.g. 180"
                    required
                  />
                </label>
              </div>

              <label>
                Experience in powerlifting or gym
                <select
                  value={plExperience}
                  onChange={(event) => setPlExperience(event.target.value)}
                  required
                >
                  {POWERLIFTING_EXPERIENCE_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>

              <div className="powerlifting-days-field">
                <span>Total days you go to gym in a week</span>
                <div className="powerlifting-days-picker" role="group" aria-label="Gym days per week">
                  {GYM_DAYS_OPTIONS.map((days) => (
                    <button
                      key={days}
                      type="button"
                      className={`powerlifting-day-pill ${Number(plGymDays) === days ? "is-selected" : ""}`}
                      aria-pressed={Number(plGymDays) === days}
                      onClick={() => setPlGymDays(days)}
                    >
                      {days}
                    </button>
                  ))}
                </div>
              </div>

              <label>
                Any current injury
                <textarea
                  rows={2}
                  maxLength={500}
                  value={plCurrentInjury}
                  onChange={(event) => setPlCurrentInjury(event.target.value)}
                  placeholder="None, or describe any current injury"
                />
              </label>

              <label>
                Any past injury
                <textarea
                  rows={2}
                  maxLength={500}
                  value={plPastInjury}
                  onChange={(event) => setPlPastInjury(event.target.value)}
                  placeholder="None, or describe any past injury"
                />
              </label>

              <div className="powerlifting-form-actions">
                {selectedCourses.includes("powerlifting") && (
                  <button
                    type="button"
                    className="powerlifting-remove-button"
                    onClick={handleRemovePowerliftingCourse}
                    disabled={plSaving}
                  >
                    Remove course
                  </button>
                )}
                <button type="submit" className="primary-button" disabled={plSaving}>
                  {plSaving ? "Saving..." : "Save & select Powerlifting"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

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
                  <button
                    type="submit"
                    disabled={messageSending || !directMessageDraft.trim()}
                    aria-label={messageSending ? "Sending message" : "Send message"}
                    title={messageSending ? "Sending message" : "Send message"}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="m22 2-7 20-4-9-9-4Z" />
                      <path d="M22 2 11 13" />
                    </svg>
                  </button>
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
          onClick={openPostComposer}
          aria-label="Create a post or video"
        >
          +
        </button>
      )}

      {postModalOpen && (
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
              <button
                type="button"
                className="create-post-modal-close"
                onClick={closePostComposer}
                aria-label="Close"
              >
                ×
              </button>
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
              <input
                id="modal-post-photo-input"
                className="hidden-file-input"
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={(event) => {
                  const selected = event.target.files?.[0] || null;
                  if (photoPreview) URL.revokeObjectURL(photoPreview);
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
            ) : (
              <form onSubmit={handleCreateVideo}>
                <input
                  id="modal-post-video-input"
                  className="hidden-file-input"
                  type="file"
                  accept="video/mp4,.mp4"
                  onChange={(event) => {
                    const selected = event.target.files?.[0] || null;
                    if (videoPreview) URL.revokeObjectURL(videoPreview);
                    setVideoFile(selected);
                    setVideoDurationSeconds(null);
                    setVideoDimensions(null);
                    setVideoPreview(selected ? URL.createObjectURL(selected) : "");
                    setError("");
                  }}
                />

                {videoPreview ? (
                  <div className="modal-video-preview">
                    <video
                      src={videoPreview}
                      controls
                      playsInline
                      preload="metadata"
                      onLoadedMetadata={(event) => {
                        const video = event.currentTarget;
                        const duration = video.duration;
                        setVideoDurationSeconds(Number.isFinite(duration) ? duration : null);
                        setVideoDimensions(video.videoWidth > 0 && video.videoHeight > 0
                          ? { width: video.videoWidth, height: video.videoHeight }
                          : null);
                      }}
                      onError={() => {
                        setVideoDurationSeconds(null);
                        setVideoDimensions(null);
                      }}
                    />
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
                  <label className="modal-video-picker" htmlFor="modal-post-video-input">
                    <span className="modal-video-play" aria-hidden="true">MP4</span>
                    <strong>Select MP4 video</strong>
                    <small>H.264 MP4 · AAC 44.1 kHz · 30 fps minimum · 1080x1920 or 1080x1350 · maximum 20 seconds / 50 MB</small>
                  </label>
                )}

                <div className="create-post-modal-actions">
                  {videoPreview && (
                    <label className="change-photo-button" htmlFor="modal-post-video-input">
                      Change video
                    </label>
                  )}
                  <button
                    type="submit"
                    className="primary-button"
                    disabled={publishing || !videoFile || !Number.isFinite(videoDurationSeconds) || videoDurationSeconds > MAX_POST_VIDEO_DURATION_SECONDS || !videoDimensions || !isSupportedPostVideoSize(videoDimensions.width, videoDimensions.height)}
                  >
                    {publishing ? "Uploading..." : "Post video"}
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      )}

      {storyViewer && (() => {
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
                <button
                  type="button"
                  className="story-close-button"
                  onClick={closeStoryViewer}
                  aria-label="Close Vibe"
                >
                  ×
                </button>
              </div>
            </div>
            <img src={`http://localhost:8080${storyViewer.imageUrl}`} alt={`Vibe by ${storyViewer.username}`} />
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
            {isStoryOwned(storyViewer) && (
              <div className="story-viewer-footer">
                <button
                  type="button"
                  className="story-viewers-trigger"
                  onClick={() => openStoryViewers(storyViewer.id)}
                  aria-label="See who watched this Vibe"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                  <span>
                    {Number(storyViewer.viewCount || 0)}{" "}
                    {Number(storyViewer.viewCount || 0) === 1 ? "view" : "views"}
                  </span>
                </button>
              </div>
            )}
            {storyViewersOpen && (
              <div
                className="story-viewers-backdrop"
                onMouseDown={(event) => {
                  if (event.target === event.currentTarget) setStoryViewersOpen(false);
                }}
              >
                <div className="story-viewers-sheet" role="region" aria-label="Vibe viewers">
                  <div className="story-viewers-header">
                    <strong>Watched by ({storyViewers.length})</strong>
                    <button
                      type="button"
                      onClick={() => setStoryViewersOpen(false)}
                      aria-label="Close viewers list"
                    >
                      ×
                    </button>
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
                          onClick={() => {
                            closeStoryViewer();
                            openPublicProfile(viewer.username);
                          }}
                        >
                          <span className="search-result-avatar">
                            {(viewer.username || "P").charAt(0).toUpperCase()}
                            {viewer.profilePhotoUrl && (
                              <img
                                src={`http://localhost:8080${viewer.profilePhotoUrl}`}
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
                            {viewer.viewedAt
                              ? new Date(viewer.viewedAt).toLocaleTimeString([], {
                                  hour: "numeric",
                                  minute: "2-digit",
                                })
                              : ""}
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
      })()}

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

      {(() => {
        const selectedProfilePost = selectedProfilePostId
          ? posts.find((post) => post.id === selectedProfilePostId) ||
            profilePosts.find((post) => post.id === selectedProfilePostId)
          : null;
        if (!selectedProfilePost) return null;
        const isLiking = likingPosts.includes(selectedProfilePost.id);
        return (
          <div
            className="profile-post-dialog-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={`Post by ${selectedProfilePost.username}`}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setSelectedProfilePostId(null);
                setPostMenuId(null);
              }
            }}
          >
            <section className="profile-post-dialog">
              <div className="profile-post-dialog-header">
                <strong>{selectedProfilePost.username}</strong>
                <div className="profile-post-dialog-actions">
                  {selectedProfilePost.owned && (
                    <div className="post-menu-wrap">
                      <button
                        type="button"
                        className="post-menu-button"
                        aria-label="Post options"
                        aria-expanded={postMenuId === selectedProfilePost.id}
                        onClick={() =>
                          setPostMenuId((current) =>
                            current === selectedProfilePost.id ? null : selectedProfilePost.id
                          )
                        }
                      >
                        ⋯
                      </button>
                      {postMenuId === selectedProfilePost.id && (
                        <div className="post-menu-dropdown">
                          <button
                            type="button"
                            disabled={deletingPosts.includes(selectedProfilePost.id)}
                            onClick={() => handleDeletePost(selectedProfilePost.id)}
                          >
                            {deletingPosts.includes(selectedProfilePost.id)
                              ? "Deleting..."
                              : "Delete post"}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                  <button
                    type="button"
                    className="profile-post-dialog-close"
                    onClick={() => {
                      setSelectedProfilePostId(null);
                      setPostMenuId(null);
                    }}
                    aria-label="Close post"
                  >
                    ×
                  </button>
                </div>
              </div>

              {selectedProfilePost.imageUrl && (
                <div className="post-image-frame">
                  <img
                    className="post-image"
                    src={`http://127.0.0.1:8080${selectedProfilePost.imageUrl}`}
                    alt={selectedProfilePost.content || `Post by ${selectedProfilePost.username}`}
                  />
                </div>
              )}

              {selectedProfilePost.videoUrl && (
                <div className="post-video-frame">
                  <video
                    src={`http://localhost:8080${selectedProfilePost.videoUrl}`}
                    controls
                    playsInline
                    preload="metadata"
                    aria-label={`Video post by ${selectedProfilePost.username}`}
                  />
                </div>
              )}

              {selectedProfilePost.content && (
                <p className="post-content">{selectedProfilePost.content}</p>
              )}

              <div className="post-actions">
                <button
                  type="button"
                  className={`like-button ${selectedProfilePost.liked ? "is-liked" : ""}`}
                  onClick={() => handleToggleLike(selectedProfilePost)}
                  disabled={isLiking}
                  aria-pressed={Boolean(selectedProfilePost.liked)}
                  aria-label={
                    selectedProfilePost.liked
                      ? `Unlike post by ${selectedProfilePost.username}`
                      : `Like post by ${selectedProfilePost.username}`
                  }
                >
                  <span className="heart-icon" aria-hidden="true">
                    {selectedProfilePost.liked ? "♥" : "♡"}
                  </span>
                </button>
                <span className="action-count">{Number(selectedProfilePost.likeCount || 0)}</span>

                <button
                  type="button"
                  className="comment-action-button"
                  onClick={() => setCommentPost(selectedProfilePost)}
                  aria-label={`Comment on post by ${selectedProfilePost.username}`}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-5.2A7.5 7.5 0 1 1 20 11.5Z" />
                  </svg>
                </button>
                <span className="action-count">
                  {(commentsByPost[selectedProfilePost.id] || []).length}
                </span>
              </div>
            </section>
          </div>
        );
      })()}

      <footer className="footer">
        POWERME · Built for the strength community
      </footer>
    </div>
  );
}

export default App;
