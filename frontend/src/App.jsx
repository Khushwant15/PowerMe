
import { useCallback, useEffect, useRef, useState } from "react";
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
const POWERLIFTING_COMPETITIONS = [
  {
    title: "WPF | WBF Asian Championship",
    dateBadge: "JAN 08–10",
    yearLabel: "2027",
    date: "8–10 January 2027",
    location: "Dharapuram, Tamil Nadu",
    detail: "Powerlifting, bench press, deadlift and strict curl. The published online entry deadline was 25 December 2026.",
    status: "Entries closed",
    url: "https://apsfc-asia.org/asian-championship-2027/",
    source: "APSFC official event notice",
  },
  {
    title: "Indian Powerlifting Federation",
    dateBadge: "2027",
    yearLabel: "NATIONAL + ZONAL",
    date: "January · April · June · July · October 2027",
    location: "India · zonal and national meets",
    detail: "The federation lists junior nationals in January, North India in April, East India in June, West India and senior/master events in July, plus equipped senior/master nationals in October.",
    status: "Calendar published",
    url: "https://www.indianpowerliftingfederation.com/calender27.php",
    source: "Indian Powerlifting Federation calendar",
  },
];
const COUNTRY_CODE_DATA = `
AF|Afghanistan|+93
AL|Albania|+355
DZ|Algeria|+213
AD|Andorra|+376
AO|Angola|+244
AG|Antigua and Barbuda|+1268
AR|Argentina|+54
AM|Armenia|+374
AU|Australia|+61
AT|Austria|+43
AZ|Azerbaijan|+994
BS|Bahamas|+1242
BH|Bahrain|+973
BD|Bangladesh|+880
BB|Barbados|+1246
BY|Belarus|+375
BE|Belgium|+32
BZ|Belize|+501
BJ|Benin|+229
BT|Bhutan|+975
BO|Bolivia|+591
BA|Bosnia and Herzegovina|+387
BW|Botswana|+267
BR|Brazil|+55
BN|Brunei|+673
BG|Bulgaria|+359
BF|Burkina Faso|+226
BI|Burundi|+257
KH|Cambodia|+855
CM|Cameroon|+237
CA|Canada|+1
CV|Cape Verde|+238
CF|Central African Republic|+236
TD|Chad|+235
CL|Chile|+56
CN|China|+86
CO|Colombia|+57
KM|Comoros|+269
CR|Costa Rica|+506
HR|Croatia|+385
CU|Cuba|+53
CY|Cyprus|+357
CZ|Czechia|+420
CD|Democratic Republic of the Congo|+243
DK|Denmark|+45
DJ|Djibouti|+253
DM|Dominica|+1767
DO|Dominican Republic|+1809
EC|Ecuador|+593
EG|Egypt|+20
SV|El Salvador|+503
GQ|Equatorial Guinea|+240
ER|Eritrea|+291
EE|Estonia|+372
SZ|Eswatini|+268
ET|Ethiopia|+251
FJ|Fiji|+679
FI|Finland|+358
FR|France|+33
GA|Gabon|+241
GM|Gambia|+220
GE|Georgia|+995
DE|Germany|+49
GH|Ghana|+233
GR|Greece|+30
GD|Grenada|+1473
GT|Guatemala|+502
GN|Guinea|+224
GW|Guinea-Bissau|+245
GY|Guyana|+592
HT|Haiti|+509
HN|Honduras|+504
HU|Hungary|+36
IS|Iceland|+354
IN|India|+91
ID|Indonesia|+62
IR|Iran|+98
IQ|Iraq|+964
IE|Ireland|+353
IL|Israel|+972
IT|Italy|+39
CI|Ivory Coast|+225
JM|Jamaica|+1876
JP|Japan|+81
JO|Jordan|+962
KZ|Kazakhstan|+7
KE|Kenya|+254
KI|Kiribati|+686
KW|Kuwait|+965
KG|Kyrgyzstan|+996
LA|Laos|+856
LV|Latvia|+371
LB|Lebanon|+961
LS|Lesotho|+266
LR|Liberia|+231
LY|Libya|+218
LI|Liechtenstein|+423
LT|Lithuania|+370
LU|Luxembourg|+352
MG|Madagascar|+261
MW|Malawi|+265
MY|Malaysia|+60
MV|Maldives|+960
ML|Mali|+223
MT|Malta|+356
MH|Marshall Islands|+692
MR|Mauritania|+222
MU|Mauritius|+230
MX|Mexico|+52
FM|Micronesia|+691
MD|Moldova|+373
MC|Monaco|+377
MN|Mongolia|+976
ME|Montenegro|+382
MA|Morocco|+212
MZ|Mozambique|+258
MM|Myanmar|+95
NA|Namibia|+264
NR|Nauru|+674
NP|Nepal|+977
NL|Netherlands|+31
NZ|New Zealand|+64
NI|Nicaragua|+505
NE|Niger|+227
NG|Nigeria|+234
KP|North Korea|+850
MK|North Macedonia|+389
NO|Norway|+47
OM|Oman|+968
PK|Pakistan|+92
PW|Palau|+680
PS|Palestine|+970
PA|Panama|+507
PG|Papua New Guinea|+675
PY|Paraguay|+595
PE|Peru|+51
PH|Philippines|+63
PL|Poland|+48
PT|Portugal|+351
QA|Qatar|+974
CG|Republic of the Congo|+242
RO|Romania|+40
RU|Russia|+7
RW|Rwanda|+250
KN|Saint Kitts and Nevis|+1869
LC|Saint Lucia|+1758
VC|Saint Vincent and the Grenadines|+1784
WS|Samoa|+685
SM|San Marino|+378
ST|Sao Tome and Principe|+239
SA|Saudi Arabia|+966
SN|Senegal|+221
RS|Serbia|+381
SC|Seychelles|+248
SL|Sierra Leone|+232
SG|Singapore|+65
SK|Slovakia|+421
SI|Slovenia|+386
SB|Solomon Islands|+677
SO|Somalia|+252
ZA|South Africa|+27
KR|South Korea|+82
SS|South Sudan|+211
ES|Spain|+34
LK|Sri Lanka|+94
SD|Sudan|+249
SR|Suriname|+597
SE|Sweden|+46
CH|Switzerland|+41
SY|Syria|+963
TW|Taiwan|+886
TJ|Tajikistan|+992
TZ|Tanzania|+255
TH|Thailand|+66
TL|Timor-Leste|+670
TG|Togo|+228
TO|Tonga|+676
TT|Trinidad and Tobago|+1868
TN|Tunisia|+216
TR|Turkey|+90
TM|Turkmenistan|+993
TV|Tuvalu|+688
UG|Uganda|+256
UA|Ukraine|+380
AE|United Arab Emirates|+971
GB|United Kingdom|+44
US|United States|+1
UY|Uruguay|+598
UZ|Uzbekistan|+998
VU|Vanuatu|+678
VA|Vatican City|+39
VE|Venezuela|+58
VN|Vietnam|+84
YE|Yemen|+967
ZM|Zambia|+260
ZW|Zimbabwe|+263
AX|Åland Islands|+35818
AI|Anguilla|+1264
AW|Aruba|+297
BM|Bermuda|+1441
KY|Cayman Islands|+1345
CW|Curaçao|+5999
FO|Faroe Islands|+298
GI|Gibraltar|+350
GL|Greenland|+299
GU|Guam|+1671
GG|Guernsey|+44
HK|Hong Kong|+852
IM|Isle of Man|+44
JE|Jersey|+44
MO|Macao|+853
PR|Puerto Rico|+1787
AS|American Samoa|+1684
RE|Réunion|+262
TC|Turks and Caicos Islands|+1649
VG|British Virgin Islands|+1284
VI|United States Virgin Islands|+1340
XK|Kosovo|+383
`.trim().split("\n").map((row) => {
  const [iso, name, code] = row.split("|");
  const flag = [...iso].map((letter) => String.fromCodePoint(127397 + letter.charCodeAt(0))).join("");
  return { iso, name, code, flag };
});
const POPULAR_COUNTRY_CODES = ["IN", "US", "GB", "CA", "AU", "AE", "PK", "BD", "NP", "LK", "SG", "DE", "FR", "JP", "BR"];
const COUNTRY_CODE_OPTIONS = [...COUNTRY_CODE_DATA].sort((a, b) => {
  const aPopular = POPULAR_COUNTRY_CODES.indexOf(a.iso);
  const bPopular = POPULAR_COUNTRY_CODES.indexOf(b.iso);
  if (aPopular !== -1 || bPopular !== -1) {
    if (aPopular === -1) return 1;
    if (bPopular === -1) return -1;
    return aPopular - bPopular;
  }
  return a.name.localeCompare(b.name);
});

function formatVoiceCallDuration(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
  const seconds = Math.max(0, totalSeconds % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function describeVoiceCallError(error, fallback) {
  switch (error?.name) {
    case "NotAllowedError":
    case "SecurityError":
      return "Microphone access is blocked. Allow microphone access in your browser settings, then try again.";
    case "NotFoundError":
      return "No microphone was found. Connect a microphone and try again.";
    case "NotReadableError":
      return "Your microphone is busy in another app. Close that app and try again.";
    case "OverconstrainedError":
      return "The selected microphone is not available. Choose another microphone and try again.";
    default:
      return error?.message || fallback;
  }
}

function App() {
  const [posts, setPosts] = useState([]);
  const [stories, setStories] = useState([]);
  const [storyViewer, setStoryViewer] = useState(null);
  const [storyCrop, setStoryCrop] = useState(null);
  const [storyCropZoom, setStoryCropZoom] = useState(1);
  const [storyCropOffset, setStoryCropOffset] = useState({ x: 0, y: 0 });
  const storyCropViewportRef = useRef(null);
  const storyCropDragRef = useRef(null);
  const [seenStoryIds, setSeenStoryIds] = useState([]);
  const [storyUploading, setStoryUploading] = useState(false);
  const [storyVideoDraft, setStoryVideoDraft] = useState(null);
  const [storyVideoDuration, setStoryVideoDuration] = useState(null);
  const [storyVideoDimensions, setStoryVideoDimensions] = useState(null);
  const [storyVideoError, setStoryVideoError] = useState("");
  const [likingStories, setLikingStories] = useState([]);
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
  const [phoneCountryIso, setPhoneCountryIso] = useState("");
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
  const [photoPreviewReady, setPhotoPreviewReady] = useState(false);
  const [videoFile, setVideoFile] = useState(null);
  const [videoPreview, setVideoPreview] = useState("");
  const [videoDurationSeconds, setVideoDurationSeconds] = useState(null);
  const [videoDimensions, setVideoDimensions] = useState(null);
  const [postVideoPreviewError, setPostVideoPreviewError] = useState("");

  const [loading, setLoading] = useState(true);
  const [postsPage, setPostsPage] = useState(0);
  const [postsHasMore, setPostsHasMore] = useState(false);
  const [postsLoadingMore, setPostsLoadingMore] = useState(false);
  const [postsLoadFailure, setPostsLoadFailure] = useState(null);
  const [loginLoading, setLoginLoading] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [likingPosts, setLikingPosts] = useState([]);
  const [commentsByPost, setCommentsByPost] = useState({});
  const [commentPagesByPost, setCommentPagesByPost] = useState({});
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
  const [profilePostsPage, setProfilePostsPage] = useState(0);
  const [profilePostsHasMore, setProfilePostsHasMore] = useState(false);
  const [profilePostsLoading, setProfilePostsLoading] = useState(false);
  const [profilePostsLoadFailure, setProfilePostsLoadFailure] = useState(null);
  const [selectedProfilePostId, setSelectedProfilePostId] = useState(null);
  const [commentPost, setCommentPost] = useState(null);
  const [messagesPanelOpen, setMessagesPanelOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notificationsUnreadCount, setNotificationsUnreadCount] = useState(0);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [messageConversations, setMessageConversations] = useState([]);
  const [conversationsPage, setConversationsPage] = useState(0);
  const [conversationsHasMore, setConversationsHasMore] = useState(false);
  const [conversationsLoadingMore, setConversationsLoadingMore] = useState(false);
  const [conversationListFailure, setConversationListFailure] = useState(null);
  const [activeConversation, setActiveConversation] = useState(null);
  const [conversationMessages, setConversationMessages] = useState([]);
  const [conversationPage, setConversationPage] = useState(0);
  const [conversationHasOlder, setConversationHasOlder] = useState(false);
  const [conversationOlderLoading, setConversationOlderLoading] = useState(false);
  const [conversationLoadFailure, setConversationLoadFailure] = useState(null);
  const [directMessageDraft, setDirectMessageDraft] = useState("");
  const [messageConversationsLoading, setMessageConversationsLoading] = useState(false);
  const [conversationLoading, setConversationLoading] = useState(false);
  const [messageSending, setMessageSending] = useState(false);
  const [directMessageError, setDirectMessageError] = useState("");
  const [messageTyping, setMessageTyping] = useState(false);
  const [peerPresence, setPeerPresence] = useState({ online: false, typing: false, lastSeenAt: null });
  const messageTypingTimerRef = useRef(null);
  const [activeCall, setActiveCall] = useState(null);
  const activeCallRef = useRef(null);
  const [callStarting, setCallStarting] = useState(false);
  const [callPhase, setCallPhase] = useState("idle");
  const [callConnectedAt, setCallConnectedAt] = useState(null);
  const [callDurationSeconds, setCallDurationSeconds] = useState(0);
  const [incomingCall, setIncomingCall] = useState(null);
  const incomingCallRef = useRef(null);
  const [callRemoteStream, setCallRemoteStream] = useState(null);
  const [callError, setCallError] = useState("");
  const [callMuted, setCallMuted] = useState(false);
  const callPeerConnectionRef = useRef(null);
  const callLocalStreamRef = useRef(null);
  const callRemoteAudioRef = useRef(null);
  const callSignalCursorRef = useRef(0);
  const pendingCallIceRef = useRef({});
  const [coursesPanelOpen, setCoursesPanelOpen] = useState(false);
  const [coursesNotice, setCoursesNotice] = useState("");
  const [selectedCourses, setSelectedCourses] = useState(() => {
    try { return JSON.parse(localStorage.getItem("powermeCourses") || "[]"); }
    catch { return []; }
  });
  const [powerliftingModalOpen, setPowerliftingModalOpen] = useState(false);
  const [coachingChoiceOpen, setCoachingChoiceOpen] = useState(false);
  const [coachingPlanSaving, setCoachingPlanSaving] = useState(false);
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
  const [competitionPageOpen, setCompetitionPageOpen] = useState(() => window.location.hash === "#competitions");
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
    setPhoneCountryIso("");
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
        const response = await fetch(`${API_BASE_URL}/messages/conversations?page=0&size=20`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) return;
        const data = await response.json().catch(() => ({}));
        const pageItems = Array.isArray(data.items) ? data.items : [];
        if (active) {
          setMessageConversations((current) => {
            const firstPageIds = new Set(pageItems.map((item) => item.userId));
            return [...pageItems, ...current.filter((item) => !firstPageIds.has(item.userId))];
          });
          setConversationsHasMore(Boolean(data.hasMore));
        }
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

  useEffect(() => {
    if (!token) return undefined;
    const updatePresence = () => {
      const body = messageTyping && activeConversation?.userId
        ? { typingToUserId: activeConversation.userId }
        : {};
      void fetch(`${API_BASE_URL}/messages/presence`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }).catch(() => {});
    };
    updatePresence();
    const timer = window.setInterval(updatePresence, messageTyping ? 2500 : 15000);
    return () => window.clearInterval(timer);
  }, [token, messageTyping, activeConversation?.userId]);

  useEffect(() => {
    const userId = activeConversation?.userId;
    if (!token || !messagesPanelOpen || !userId) {
      setPeerPresence({ online: false, typing: false, lastSeenAt: null });
      return undefined;
    }
    let active = true;
    const refreshPresence = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/messages/presence/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok && active) setPeerPresence(await response.json());
      } catch { /* Keep the last known presence. */ }
    };
    refreshPresence();
    const timer = window.setInterval(refreshPresence, 2500);
    return () => { active = false; window.clearInterval(timer); };
  }, [token, messagesPanelOpen, activeConversation?.userId]);

  useEffect(() => {
    const userId = activeConversation?.userId;
    if (!token || !messagesPanelOpen || !userId) return undefined;
    let active = true;
    const refreshMessages = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/messages/with/${userId}?page=0&size=30`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) return;
        const data = await response.json().catch(() => ({}));
        const newestItems = Array.isArray(data.items) ? data.items : [];
        if (active) {
          setConversationLoadFailure(null);
          setConversationMessages((current) => {
            const byId = new Map(current.map((item) => [item.id, item]));
            newestItems.forEach((item) => byId.set(item.id, item));
            return [...byId.values()].sort((left, right) => (
              new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime() || Number(left.id) - Number(right.id)
            ));
          });
          setConversationHasOlder((current) => current || Boolean(data.hasMore));
        }
      } catch { /* Keep the last loaded messages while offline. */ }
    };
    const timer = window.setInterval(refreshMessages, 3000);
    return () => { active = false; window.clearInterval(timer); };
  }, [token, messagesPanelOpen, activeConversation?.userId]);

  useEffect(() => {
    if (!callRemoteAudioRef.current) return;
    callRemoteAudioRef.current.srcObject = callRemoteStream;
    if (callRemoteStream) void callRemoteAudioRef.current.play().catch(() => {});
  }, [callRemoteStream]);

  useEffect(() => {
    if (!activeCall?.callId || !callConnectedAt) {
      setCallDurationSeconds(0);
      return undefined;
    }
    const updateDuration = () => setCallDurationSeconds(Math.max(0, Math.floor((Date.now() - callConnectedAt) / 1000)));
    updateDuration();
    const timer = window.setInterval(updateDuration, 1000);
    return () => window.clearInterval(timer);
  }, [activeCall?.callId, callConnectedAt]);

  useEffect(() => {
    if (!token) return undefined;
    let active = true;
    const pollCallSignals = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/messages/calls/signals?afterId=${callSignalCursorRef.current}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) return;
        const signals = await response.json().catch(() => []);
        if (!active || !Array.isArray(signals)) return;
        for (const signal of signals) {
          callSignalCursorRef.current = Math.max(callSignalCursorRef.current, Number(signal.id) || 0);
          const current = activeCallRef.current;
          if (signal.type === "OFFER") {
            if (current || incomingCallRef.current) continue;
            const incoming = { callId: signal.callId, senderId: signal.senderId, senderUsername: signal.senderUsername, payload: signal.payload };
            incomingCallRef.current = incoming;
            setIncomingCall(incoming);
            setCallError("");
            setCallPhase("incoming");
            setMessagesPanelOpen(true);
            setActiveConversation({ userId: signal.senderId, username: signal.senderUsername || "PowerMe member", fullName: "", profilePhotoUrl: null });
            loadMessageConversations();
            continue;
          }
          if (!current || signal.callId !== current.callId || signal.senderId !== current.userId) continue;
          const connection = callPeerConnectionRef.current;
          if (signal.type === "ANSWER" && connection && !connection.remoteDescription) {
            await connection.setRemoteDescription(JSON.parse(signal.payload));
            const queued = pendingCallIceRef.current[current.callId] || [];
            delete pendingCallIceRef.current[current.callId];
            for (const candidate of queued) await connection.addIceCandidate(candidate);
          } else if (signal.type === "ICE" && connection) {
            const candidate = new RTCIceCandidate(JSON.parse(signal.payload));
            if (connection.remoteDescription) await connection.addIceCandidate(candidate);
            else pendingCallIceRef.current[current.callId] = [...(pendingCallIceRef.current[current.callId] || []), candidate];
          } else if (signal.type === "END" || signal.type === "DECLINE") {
            setCallError(signal.type === "DECLINE" ? "The other person declined the call." : "The voice call ended.");
            await closeVoiceCall(false);
          }
        }
      } catch { /* Signaling retries on the next poll. */ }
    };
    pollCallSignals();
    const timer = window.setInterval(pollCallSignals, 1200);
    return () => { active = false; window.clearInterval(timer); };
  }, [token]);

  const loadPosts = useCallback(async (page = 0, append = false) => {
    if (append) setPostsLoadingMore(true);
    else setLoading(true);
    setPostsLoadFailure(null);
    try {
      setError("");

      const response = await fetch(`${API_BASE_URL}/posts?page=${page}&size=12`, {
        headers: token
          ? { Authorization: `Bearer ${token}` }
          : {},
      });

      if (!response.ok) {
        throw new Error(`Unable to load posts (${response.status}).`);
      }

      const data = await response.json();
      const loadedPosts = Array.isArray(data.items) ? data.items : [];
      setPosts((current) => append
        ? [...current, ...loadedPosts.filter((post) => !current.some((item) => item.id === post.id))]
        : loadedPosts);
      setPostsPage(data.page ?? page);
      setPostsHasMore(Boolean(data.hasMore));
    } catch (err) {
      setPostsLoadFailure({
        message: `${err.message} Make sure the PowerMe backend is running on port 8080.`,
        page,
        append,
      });
    } finally {
      if (append) setPostsLoadingMore(false);
      else setLoading(false);
    }
  }, [token]);

  async function loadProfilePosts(username, page = 0, append = false) {
    if (!username) return;
    setProfilePostsLoading(true);
    setProfilePostsLoadFailure(null);
    try {
      const response = await fetch(`${API_BASE_URL}/posts?page=${page}&size=15&username=${encodeURIComponent(username)}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.detail || data.message || "Could not load profile posts.");
      const items = Array.isArray(data.items) ? data.items : [];
      setProfilePosts((current) => append ? [...current, ...items] : items);
      setProfilePostsPage(data.page ?? page);
      setProfilePostsHasMore(Boolean(data.hasMore));
    } catch (err) {
      setProfilePostsLoadFailure({ message: err.message || "Could not load profile posts.", username, page, append });
    } finally {
      setProfilePostsLoading(false);
    }
  }

  useEffect(() => {
    if (!token || !profilePageOpen || !profile?.username) return;
    loadProfilePosts(profile.username);
  }, [token, profilePageOpen, profile?.username]);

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

  async function handleToggleStoryLike(story) {
    if (!token) {
      setError("Log in to like a Vibe.");
      return;
    }
    if (!story || likingStories.includes(story.id)) return;

    const wasLiked = Boolean(story.liked);
    const previousCount = Number(story.likeCount || 0);
    const optimisticLike = !wasLiked;
    const optimisticCount = Math.max(0, previousCount + (wasLiked ? -1 : 1));
    const applyLike = (liked, likeCount) => {
      setStories((current) => current.map((item) => item.id === story.id ? { ...item, liked, likeCount } : item));
      setStoryViewer((current) => current?.id === story.id ? { ...current, liked, likeCount } : current);
    };

    setLikingStories((current) => [...current, story.id]);
    applyLike(optimisticLike, optimisticCount);
    try {
      const response = await fetch(`${API_BASE_URL}/stories/${story.id}/likes`, {
        method: wasLiked ? "DELETE" : "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json().catch(() => ({}));
      if (response.status === 401 || response.status === 403) {
        throw new Error("Your session may have expired. Please log in again.");
      }
      if (!response.ok) throw new Error(data.message || data.error || "Could not update Vibe like.");
      applyLike(Boolean(data.liked), Number(data.likeCount ?? optimisticCount));
    } catch (err) {
      applyLike(wasLiked, previousCount);
      setError(err.message || "Could not update Vibe like.");
    } finally {
      setLikingStories((current) => current.filter((id) => id !== story.id));
    }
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
    setCompetitionPageOpen(false);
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
      setProfilePosts([]);
      setProfilePostsPage(0);
      setProfilePostsHasMore(false);
      await loadProfilePosts(data.username, 0, false);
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

  async function openPostComments(post) {
    if (!post?.id) return;
    setCommentPost(post);
    setCommentsByPost((current) => ({ ...current, [post.id]: [] }));
    setCommentPagesByPost((current) => ({ ...current, [post.id]: { loading: true, page: 0, hasMore: false, totalElements: 0 } }));
    try {
      const response = await fetch(`${API_BASE_URL}/posts/${post.id}/comments?page=0&size=20`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.detail || data.message || "Could not load comments.");
      setCommentsByPost((current) => ({ ...current, [post.id]: Array.isArray(data.items) ? data.items : [] }));
      setCommentPagesByPost((current) => ({ ...current, [post.id]: { loading: false, page: data.page ?? 0, hasMore: Boolean(data.hasMore), totalElements: Number(data.totalElements || 0), error: "" } }));
    } catch (err) {
      setCommentPagesByPost((current) => ({ ...current, [post.id]: { loading: false, page: 0, hasMore: false, totalElements: 0, error: err.message } }));
    }
  }

  async function loadOlderComments(postId) {
    const info = commentPagesByPost[postId];
    if (!info?.hasMore || info.loading) return;
    setCommentPagesByPost((current) => ({ ...current, [postId]: { ...info, loading: true, error: "" } }));
    try {
      const nextPage = info.page + 1;
      const response = await fetch(`${API_BASE_URL}/posts/${postId}/comments?page=${nextPage}&size=20`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.detail || data.message || "Could not load older comments.");
      setCommentsByPost((current) => ({ ...current, [postId]: [...(Array.isArray(data.items) ? data.items : []), ...(current[postId] || [])] }));
      setCommentPagesByPost((current) => ({ ...current, [postId]: { loading: false, page: data.page ?? nextPage, hasMore: Boolean(data.hasMore), totalElements: Number(data.totalElements || info.totalElements || 0), error: "" } }));
    } catch (err) {
      setCommentPagesByPost((current) => ({ ...current, [postId]: { ...info, loading: false, error: err.message } }));
    }
  }

  function removeProfileFromHistory(username) {
    setProfileSearchHistory((current) => {
      const next = current.filter((item) => item.username !== username);
      localStorage.setItem("powermeProfileSearchHistory", JSON.stringify(next));
      return next;
    });
  }

  async function loadMessageConversations(page = 0, append = false) {
    if (!token) return;
    if (append) setConversationsLoadingMore(true);
    else setMessageConversationsLoading(true);
    setConversationListFailure(null);
    try {
      const response = await fetch(`${API_BASE_URL}/messages/conversations?page=${page}&size=20`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || data.detail || "Could not load your messages.");
      const items = Array.isArray(data.items) ? data.items : [];
      setMessageConversations((current) => append
        ? [...current, ...items.filter((item) => !current.some((existing) => existing.userId === item.userId))]
        : items);
      setConversationsPage(data.page ?? page);
      setConversationsHasMore(Boolean(data.hasMore));
    } catch (err) {
      setConversationListFailure({ message: err.message || "Could not load your messages.", page, append });
    } finally {
      setMessageConversationsLoading(false);
      setConversationsLoadingMore(false);
    }
  }

  async function loadConversationMessages(userId, page = 0, appendOlder = false) {
    if (!token || !userId) return;
    if (appendOlder) setConversationOlderLoading(true);
    else setConversationLoading(true);
    setDirectMessageError("");
    setConversationLoadFailure(null);
    try {
      const response = await fetch(`${API_BASE_URL}/messages/with/${userId}?page=${page}&size=30`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || data.detail || "Could not load this conversation.");
      const items = Array.isArray(data.items) ? data.items : [];
      setConversationMessages((current) => appendOlder ? [...items, ...current] : items);
      setConversationPage(data.page ?? page);
      setConversationHasOlder(Boolean(data.hasMore));
      setMessageConversations((current) => current.map((conversation) => (
        conversation.userId === userId ? { ...conversation, unreadCount: 0 } : conversation
      )));
    } catch (err) {
      setConversationLoadFailure({ message: err.message || "Could not load this conversation.", page, appendOlder });
    } finally {
      setConversationLoading(false);
      setConversationOlderLoading(false);
    }
  }

  function loadOlderConversationMessages() {
    if (!activeConversation || conversationOlderLoading || !conversationHasOlder) return;
    loadConversationMessages(activeConversation.userId, conversationPage + 1, true);
  }

  function openMessagesPanel() {
    setMessagesPanelOpen(true);
    setActiveConversation(null);
    setConversationMessages([]);
    setConversationPage(0);
    setConversationHasOlder(false);
    setDirectMessageDraft("");
      setMessageTyping(false);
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
    setConversationPage(0);
    setConversationHasOlder(false);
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
      setMessageTyping(false);
      loadMessageConversations();
    } catch (err) {
      setDirectMessageError(err.message || "Could not send this message.");
    } finally {
      setMessageSending(false);
    }
  }

  async function sendCallSignal(toUserId, callId, type, payload = "") {
    const response = await fetch(`${API_BASE_URL}/messages/calls/signals`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ toUserId, callId, type, payload }),
    });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.detail || data.message || "Could not connect the call.");
    }
  }

  async function requestCallAudioStream() {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error("Microphone access is unavailable. Open PowerMe on localhost or HTTPS, then try again.");
    }
    return navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      video: false,
    });
  }

  function createVoicePeerConnection(call) {
    const connection = new RTCPeerConnection({ iceServers: [
      { urls: "stun:stun.l.google.com:19302" },
      { urls: "stun:stun1.l.google.com:19302" },
    ] });
    callPeerConnectionRef.current = connection;
    callLocalStreamRef.current?.getTracks().forEach((track) => connection.addTrack(track, callLocalStreamRef.current));
    connection.ontrack = (event) => {
      const stream = event.streams?.[0];
      if (stream) {
        setCallRemoteStream(stream);
        setCallPhase("connected");
        setCallConnectedAt((current) => current || Date.now());
        setCallError("");
      }
    };
    connection.onicecandidate = (event) => {
      if (event.candidate && activeCallRef.current?.callId === call.callId) {
        void sendCallSignal(call.userId, call.callId, "ICE", JSON.stringify(event.candidate.toJSON())).catch((err) => setCallError(err.message));
      }
    };
    connection.onconnectionstatechange = () => {
      if (activeCallRef.current?.callId !== call.callId) return;
      if (connection.connectionState === "connected") {
        setCallPhase("connected");
        setCallConnectedAt((current) => current || Date.now());
        setCallError("");
      } else if (connection.connectionState === "connecting") {
        setCallPhase("connecting");
      } else if (connection.connectionState === "disconnected") {
        setCallPhase("reconnecting");
      } else if (connection.connectionState === "failed") {
        setCallPhase("failed");
        setCallError("The voice connection failed. Check your network and try calling again.");
      }
    };
    return connection;
  }

  async function acceptVoiceCall() {
    const call = incomingCallRef.current;
    if (!call || callStarting) return;
    setCallStarting(true);
    setCallError("");
    setCallPhase("connecting");
    try {
      const stream = await requestCallAudioStream();
      callLocalStreamRef.current = stream;
      const currentCall = { callId: call.callId, userId: call.senderId, username: call.senderUsername };
      activeCallRef.current = currentCall;
      setActiveCall(currentCall);
      incomingCallRef.current = null;
      setIncomingCall(null);
      const connection = createVoicePeerConnection(currentCall);
      await connection.setRemoteDescription(JSON.parse(call.payload));
      const answer = await connection.createAnswer();
      await connection.setLocalDescription(answer);
      await sendCallSignal(currentCall.userId, currentCall.callId, "ANSWER", JSON.stringify(connection.localDescription));
      const queued = pendingCallIceRef.current[currentCall.callId] || [];
      delete pendingCallIceRef.current[currentCall.callId];
      for (const candidate of queued) await connection.addIceCandidate(candidate);
    } catch (err) {
      setCallError(describeVoiceCallError(err, "Could not start the voice call."));
      void closeVoiceCall(false);
    } finally {
      setCallStarting(false);
    }
  }

  async function startVoiceCall() {
    if (!activeConversation || activeCallRef.current || callStarting) return;
    setCallStarting(true);
    setCallError("");
    setCallPhase("calling");
    setCallConnectedAt(null);
    setCallDurationSeconds(0);
    try {
      const stream = await requestCallAudioStream();
      callLocalStreamRef.current = stream;
      const call = { callId: crypto.randomUUID(), userId: activeConversation.userId, username: activeConversation.username };
      activeCallRef.current = call;
      setActiveCall(call);
      const connection = createVoicePeerConnection(call);
      const offer = await connection.createOffer();
      await connection.setLocalDescription(offer);
      await sendCallSignal(call.userId, call.callId, "OFFER", JSON.stringify(connection.localDescription));
      setCallPhase("ringing");
    } catch (err) {
      setCallError(describeVoiceCallError(err, "Could not start the voice call."));
      void closeVoiceCall(false);
    } finally {
      setCallStarting(false);
    }
  }

  async function closeVoiceCall(sendSignal = true, signalType = "END") {
    const call = activeCallRef.current;
    activeCallRef.current = null;
    incomingCallRef.current = null;
    setActiveCall(null);
    setIncomingCall(null);
    setCallRemoteStream(null);
    setCallMuted(false);
    setCallStarting(false);
    setCallPhase("idle");
    setCallConnectedAt(null);
    setCallDurationSeconds(0);
    const connection = callPeerConnectionRef.current;
    callPeerConnectionRef.current = null;
    if (connection) {
      connection.ontrack = null;
      connection.onicecandidate = null;
      connection.close();
    }
    callLocalStreamRef.current?.getTracks().forEach((track) => track.stop());
    callLocalStreamRef.current = null;
    if (callRemoteAudioRef.current) callRemoteAudioRef.current.srcObject = null;
    if (sendSignal && call) {
      try { await sendCallSignal(call.userId, call.callId, signalType); }
      catch (err) { setCallError(err.message || "Could not end the call cleanly."); }
    }
  }

  function declineVoiceCall() {
    const call = incomingCallRef.current;
    incomingCallRef.current = null;
    setIncomingCall(null);
    setCallPhase("idle");
    if (call) void sendCallSignal(call.senderId, call.callId, "DECLINE").catch((err) => setCallError(err.message || "Could not decline the call."));
  }

  function handleMessageDraftChange(value) {
    setDirectMessageDraft(value);
    setMessageTyping(Boolean(value.trim()));
    if (messageTypingTimerRef.current) window.clearTimeout(messageTypingTimerRef.current);
    if (value.trim()) {
      messageTypingTimerRef.current = window.setTimeout(() => setMessageTyping(false), 1800);
    } else {
      messageTypingTimerRef.current = null;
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

  useEffect(() => {
    if (!token || !profilePageOpen) return undefined;
    let active = true;
    loadPowerliftingProfile().then((data) => {
      if (!active || !data) return;
      setProfile((current) => current ? {
        ...current,
        powerliftingStats: {
          bodyWeightKg: data.bodyWeightKg,
          squatPrKg: data.squatPrKg,
          benchPrKg: data.benchPrKg,
          deadliftPrKg: data.deadliftPrKg,
          updatedAt: data.updatedAt,
          coachingPlan: data.coachingPlan || "FREE",
        },
      } : current);
    });
    return () => { active = false; };
  }, [token, profilePageOpen]);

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

  function adjustPowerliftingWeight(current, setValue, min, max, step, direction) {
    const numericValue = current === "" ? min : Number(current);
    const safeValue = Number.isFinite(numericValue) ? numericValue : min;
    const nextValue = Math.max(min, Math.min(max, safeValue + direction * step));
    setValue(String(Number(nextValue.toFixed(2))));
  }

  function renderPowerliftingNumberField({ id, label, value, setValue, min, max, step }) {
    const numericValue = Number(value);
    return (
      <div className="powerlifting-number-field">
        <label htmlFor={id}>{label}</label>
        <div className="powerlifting-number-control">
          <input
            id={id}
            type="number"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="Enter kg"
            required
          />
          <span className="powerlifting-step-buttons">
            <button
              type="button"
              className="powerlifting-step-up"
              aria-label={`Increase ${label}`}
              disabled={Number.isFinite(numericValue) && numericValue >= max}
              onClick={() => adjustPowerliftingWeight(value, setValue, min, max, step, 1)}
            >
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 9.5 4-4 4 4" /></svg>
            </button>
            <button
              type="button"
              className="powerlifting-step-down"
              aria-label={`Decrease ${label}`}
              disabled={Number.isFinite(numericValue) && numericValue <= min}
              onClick={() => adjustPowerliftingWeight(value, setValue, min, max, step, -1)}
            >
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6.5 4 4 4-4" /></svg>
            </button>
          </span>
        </div>
      </div>
    );
  }

  function renderPowerliftingStats(stats, coachingPlan) {
    if (!stats) return null;
    const lifts = [
      { key: "deadlift", label: "Deadlift", value: Number(stats.deadliftPrKg) || 0 },
      { key: "squat", label: "Squat", value: Number(stats.squatPrKg) || 0 },
      { key: "bench", label: "Bench", value: Number(stats.benchPrKg) || 0 },
    ];
    const total = lifts.reduce((sum, lift) => sum + lift.value, 0);
    const maxLift = Math.max(1, ...lifts.map((lift) => lift.value));
    return (
      <section className="profile-lift-card" aria-label="Powerlifting personal records">
        <div className="profile-lift-card-heading">
          <div><span>CORE LIFTS</span><strong>Powerlifting PRs</strong></div>
          <div className="profile-lift-total"><small>SBD TOTAL</small><strong>{total.toLocaleString()} kg</strong></div>
        </div>
        <div className="profile-lift-rows">
          {lifts.map((lift) => (
            <div className={`profile-lift-row lift-${lift.key}`} key={lift.key}>
              <span className="profile-lift-initial">{lift.label.charAt(0)}</span>
              <span className="profile-lift-name">{lift.label}</span>
              <span className="profile-lift-track"><span style={{ width: `${Math.max(4, (lift.value / maxLift) * 100)}%` }} /></span>
              <strong>{lift.value.toLocaleString()} kg</strong>
            </div>
          ))}
        </div>
        <div className="profile-lift-meta">
          <span>Body weight <strong>{Number(stats.bodyWeightKg || 0).toLocaleString()} kg</strong></span>
          {coachingPlan && <span>{coachingPlan === "PAID" ? "Paid" : "Free"} coaching</span>}
        </div>
      </section>
    );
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
      setProfile((current) => current ? {
        ...current,
        powerliftingStats: {
          bodyWeightKg: data.bodyWeightKg ?? bodyWeightKg,
          squatPrKg: data.squatPrKg ?? squatPrKg,
          benchPrKg: data.benchPrKg ?? benchPrKg,
          deadliftPrKg: data.deadliftPrKg ?? deadliftPrKg,
          updatedAt: data.updatedAt,
          coachingPlan: data.coachingPlan || current.powerliftingStats?.coachingPlan || "FREE",
        },
      } : current);
      setSelectedCourses((current) => {
        const next = current.includes("powerlifting") ? current : [...current, "powerlifting"];
        localStorage.setItem("powermeCourses", JSON.stringify(next));
        return next;
      });
      setPowerliftingModalOpen(false);
      setCoursesPanelOpen(false);
      setCoachingChoiceOpen(true);
    } catch (err) {
      setPlError(err.message);
    } finally {
      setPlSaving(false);
    }
  }

  async function handleChooseCoachingPlan(plan) {
    if (!token || coachingPlanSaving) return;
    setCoachingPlanSaving(true);
    setPlError("");
    try {
      const response = await fetch(`${API_BASE_URL}/courses/powerlifting/coaching`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ plan }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.detail || data.message || "Could not save your coaching choice.");
      setPowerliftingProfile(data);
      setProfile((current) => current ? {
        ...current,
        powerliftingStats: {
          bodyWeightKg: data.bodyWeightKg,
          squatPrKg: data.squatPrKg,
          benchPrKg: data.benchPrKg,
          deadliftPrKg: data.deadliftPrKg,
          updatedAt: data.updatedAt,
          coachingPlan: data.coachingPlan || "FREE",
        },
      } : current);
      setCoachingChoiceOpen(false);
      setMessage(plan === "PAID" ? "Paid coaching interest saved. A coach can discuss availability and pricing with you." : "Free coaching selected.");
    } catch (err) {
      setPlError(err.message || "Could not save your coaching choice.");
    } finally {
      setCoachingPlanSaving(false);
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

  async function handleChooseStoryImage(event) {
    const image = event.target.files?.[0];
    event.target.value = "";
    if (!image) return;
    if (!token) {
      clearAuthForms();
      setAuthMode("login");
      setError("Log in to share a Vibe.");
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(image.type)) {
      setError("Choose a JPEG, PNG, WebP, or GIF image.");
      return;
    }
    if (image.size > 5 * 1024 * 1024) {
      setError("Choose an image up to 5 MB.");
      return;
    }

    setError("");
    const url = URL.createObjectURL(image);
    try {
      const preview = new Image();
      preview.src = url;
      await preview.decode();
      setStoryCrop({ url, width: preview.naturalWidth, height: preview.naturalHeight });
      setStoryCropZoom(1);
      setStoryCropOffset({ x: 0, y: 0 });
    } catch {
      URL.revokeObjectURL(url);
      setError("This image could not be opened. Choose another image.");
    }
  }

  function handleChooseStoryMedia(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.type.startsWith("video/")) {
      if (file.type !== "video/mp4") {
        setStoryVideoError("Choose an MP4 video encoded with H.264 and AAC.");
        return;
      }
      if (file.size > MAX_POST_VIDEO_BYTES) {
        setStoryVideoError("Choose a story video up to 50 MB.");
        return;
      }
      setStoryVideoError("");
      setStoryVideoDuration(null);
      setStoryVideoDimensions(null);
      setStoryVideoDraft({ file, url: URL.createObjectURL(file) });
      return;
    }
    void handleChooseStoryImage({ target: { files: [file], value: "" } });
  }

  async function handleCreateStoryVideo() {
    if (!storyVideoDraft?.file || storyUploading) return;
    setStoryUploading(true);
    setStoryVideoError("");
    try {
      const formData = new FormData();
      formData.append("video", storyVideoDraft.file, storyVideoDraft.file.name || "vibe.mp4");
      const response = await fetch(`${API_BASE_URL}/stories`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.detail || data.message || "Unable to upload Vibe video.");
      setStoryVideoDraft(null);
      await loadStories();
    } catch (err) {
      setStoryVideoError(err.message || "Unable to upload Vibe video.");
    } finally {
      setStoryUploading(false);
    }
  }

  function closeStoryVideo() {
    setStoryVideoDraft(null);
    setStoryVideoDuration(null);
    setStoryVideoDimensions(null);
    setStoryVideoError("");
  }

  function getClampedStoryCropOffset(x, y, zoom = storyCropZoom) {
    const viewport = storyCropViewportRef.current;
    if (!viewport || !storyCrop?.width || !storyCrop?.height) return { x, y };

    const bounds = viewport.getBoundingClientRect();
    const coverScale = Math.max(bounds.width / storyCrop.width, bounds.height / storyCrop.height) * zoom;
    const maxX = Math.max(0, (storyCrop.width * coverScale - bounds.width) / 2);
    const maxY = Math.max(0, (storyCrop.height * coverScale - bounds.height) / 2);
    return {
      x: Math.max(-maxX, Math.min(maxX, x)),
      y: Math.max(-maxY, Math.min(maxY, y)),
    };
  }

  function handleStoryCropPointerDown(event) {
    if (!storyCrop?.width) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    storyCropDragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      offsetX: storyCropOffset.x,
      offsetY: storyCropOffset.y,
    };
  }

  function handleStoryCropPointerMove(event) {
    const drag = storyCropDragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    setStoryCropOffset(getClampedStoryCropOffset(
      drag.offsetX + event.clientX - drag.startX,
      drag.offsetY + event.clientY - drag.startY,
    ));
  }

  function closeStoryCrop() {
    storyCropDragRef.current = null;
    setStoryCrop(null);
  }

  async function handleCreateStory() {
    if (!storyCrop?.width || !storyCrop?.height || storyUploading) return;

    const outputWidth = 1080;
    const outputHeight = 1920;
    const coverScale = Math.max(outputWidth / storyCrop.width, outputHeight / storyCrop.height) * storyCropZoom;
    const drawWidth = storyCrop.width * coverScale;
    const drawHeight = storyCrop.height * coverScale;
    const previewBounds = storyCropViewportRef.current?.getBoundingClientRect();
    const previewToOutput = previewBounds?.width ? outputWidth / previewBounds.width : 1;
    const offsetX = storyCropOffset.x * previewToOutput;
    const offsetY = storyCropOffset.y * previewToOutput;
    const drawX = Math.max(outputWidth - drawWidth, Math.min(0, (outputWidth - drawWidth) / 2 + offsetX));
    const drawY = Math.max(outputHeight - drawHeight, Math.min(0, (outputHeight - drawHeight) / 2 + offsetY));
    const canvas = document.createElement("canvas");
    canvas.width = outputWidth;
    canvas.height = outputHeight;
    const context = canvas.getContext("2d");
    if (!context) {
      setError("Your browser could not prepare this Vibe image.");
      return;
    }

    setStoryUploading(true);
    setError("");
    try {
      const source = new Image();
      source.src = storyCrop.url;
      await source.decode();
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "high";
      context.drawImage(source, drawX, drawY, drawWidth, drawHeight);

      const blob = await new Promise((resolve, reject) => {
        canvas.toBlob((result) => result ? resolve(result) : reject(new Error("Could not prepare the Vibe image.")), "image/jpeg", 0.88);
      });
      if (blob.size > 5 * 1024 * 1024) {
        throw new Error("This crop is still larger than 5 MB. Zoom in or choose another image.");
      }

      const formData = new FormData();
      formData.append("image", blob, "vibe.jpg");
      const response = await fetch(`${API_BASE_URL}/stories`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.detail || data.message || "Unable to upload Vibe.");
      }
      closeStoryCrop();
      await loadStories();
    } catch (err) {
      setError(err.message || "Unable to prepare Vibe.");
    } finally {
      setStoryUploading(false);
    }
  }

  useEffect(() => {
    const syncMainPage = () => {
      setProfilePageOpen(window.location.hash === "#profile");
      setCompetitionPageOpen(window.location.hash === "#competitions");
    };
    window.addEventListener("hashchange", syncMainPage);
    return () => window.removeEventListener("hashchange", syncMainPage);
  }, []);

  function openCompetitionPage() {
    setViewedProfile(null);
    setProfilePageOpen(false);
    setCompetitionPageOpen(true);
    window.location.hash = "competitions";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  useEffect(() => {
    const objectUrl = storyCrop?.url;
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [storyCrop?.url]);

  useEffect(() => {
    const objectUrl = storyVideoDraft?.url;
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [storyVideoDraft?.url]);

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
    if (messageTypingTimerRef.current) window.clearTimeout(messageTypingTimerRef.current);
    void closeVoiceCall(true, "END");
    setStoryCrop(null);
    closeStoryVideo();
    setMessageTyping(false);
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
    setCompetitionPageOpen(false);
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
    setPhotoPreviewReady(false);
    setVideoFile(null);
    setVideoPreview("");
    setVideoDurationSeconds(null);
    setVideoDimensions(null);
    setPostVideoPreviewError("");
  }

  function handleChoosePostPhoto(event) {
    const selected = event.target.files?.[0] || null;
    if (!selected) return;
    event.target.value = "";
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(selected.type)) {
      setError("Choose a JPEG, PNG, WebP, or GIF photo.");
      return;
    }
    if (selected.size > 5 * 1024 * 1024) {
      setError("Photo must be 5 MB or smaller.");
      return;
    }
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhoto(selected);
    setPhotoPreview(URL.createObjectURL(selected));
    setPhotoPreviewReady(false);
    setError("");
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
    if (!photoPreviewReady) {
      setError("Wait for the photo preview to finish loading before posting.");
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
    if (videoFile.type !== "video/mp4") {
      setError("Choose an MP4 video for the post preview.");
      return;
    }
    if (postVideoPreviewError) {
      setError(postVideoPreviewError);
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
      setCommentPagesByPost((current) => {
        const info = current[postId] || { page: 0, hasMore: false, totalElements: 0 };
        return { ...current, [postId]: { ...info, totalElements: Number(info.totalElements || 0) + 1 } };
      });
      setPosts((current) => current.map((post) => post.id === postId ? { ...post, commentCount: Number(post.commentCount || 0) + 1 } : post));
      setProfilePosts((current) => current.map((post) => post.id === postId ? { ...post, commentCount: Number(post.commentCount || 0) + 1 } : post));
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
        <a className="brand" href="#home" onClick={() => { setViewedProfile(null); setProfilePageOpen(false); setCompetitionPageOpen(false); }}>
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
                      setCompetitionPageOpen(false);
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
              {renderPowerliftingStats(viewedProfile.powerliftingStats, viewedProfile.powerliftingStats?.coachingPlan)}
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
              )) : profilePostsLoading ? <div className="loading-state profile-empty-posts" role="status"><span className="loading-spinner" aria-hidden="true" />Loading posts…</div>
                : profilePostsLoadFailure ? <div className="inline-error profile-empty-posts" role="alert"><span>{profilePostsLoadFailure.message}</span><button type="button" onClick={() => loadProfilePosts(profilePostsLoadFailure.username, profilePostsLoadFailure.page, profilePostsLoadFailure.append)}>Retry</button></div>
                : <p className="profile-empty-posts">No posts yet</p>}
            </div>
            {profilePosts.length > 0 && profilePostsLoadFailure && <div className="inline-error profile-posts-feedback" role="alert"><span>{profilePostsLoadFailure.message}</span><button type="button" onClick={() => loadProfilePosts(profilePostsLoadFailure.username, profilePostsLoadFailure.page, profilePostsLoadFailure.append)}>Retry</button></div>}
            {profilePostsHasMore && !profilePostsLoadFailure && <button type="button" className="pagination-control profile-pagination" onClick={() => loadProfilePosts(viewedProfile.username, profilePostsPage + 1, true)} disabled={profilePostsLoading}>{profilePostsLoading && <span className="loading-spinner" aria-hidden="true" />}{profilePostsLoading ? "Loading posts…" : "Load more posts"}</button>}
          </section>
        ) : competitionPageOpen ? (
          <section className="competition-page">
            <button type="button" className="profile-page-back" onClick={() => { setCompetitionPageOpen(false); window.location.hash = ""; }}>← Back to feed</button>
            <section className="competition-hub competition-page-hub" aria-label="Upcoming powerlifting competitions">
              <header className="competition-hub-heading">
                <div>
                  <span className="competition-hub-kicker">POWERLIFTING · MEET CALENDAR</span>
                  <h1>Competition news</h1>
                  <p>Keep an eye on the meets ahead and plan your next training block.</p>
                </div>
                <span className="competition-hub-count">{String(POWERLIFTING_COMPETITIONS.length).padStart(2, "0")} EVENTS</span>
              </header>
              <div className="competition-hub-grid">
                {POWERLIFTING_COMPETITIONS.map((competition, index) => (
                  <article className="competition-feature-card" key={competition.title}>
                    <div className="competition-feature-art">
                      <span className="competition-date-badge">{competition.dateBadge}</span>
                      <span className="competition-year-label">{competition.yearLabel}</span>
                      <svg viewBox="0 0 160 72" aria-hidden="true" className="competition-barbell-art">
                        <path d="M16 36h128M28 20v32M38 14v44M48 24v24M112 24v24M122 14v44M132 20v32" />
                      </svg>
                      <span className="competition-art-index">PM / {String(index + 1).padStart(2, "0")}</span>
                    </div>
                    <div className="competition-feature-body">
                      <div className="competition-feature-status"><span className="competition-status-dot" />{competition.status}</div>
                      <h2>{competition.title}</h2>
                      <p className="competition-feature-date">{competition.date}</p>
                      <p className="competition-feature-location">{competition.location}</p>
                      <p className="competition-feature-detail">{competition.detail}</p>
                      <a href={competition.url} target="_blank" rel="noreferrer">View official details <span aria-hidden="true">↗</span></a>
                    </div>
                  </article>
                ))}
              </div>
            </section>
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

              {renderPowerliftingStats(profile.powerliftingStats || powerliftingProfile, profile.powerliftingStats?.coachingPlan || powerliftingProfile?.coachingPlan)}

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
                <span>{Number(profile.postCount || profilePosts.length)}</span>
              </div>
              {profilePostsLoading && profilePosts.length === 0 ? (
                <div className="loading-state profile-empty-posts" role="status"><span className="loading-spinner" aria-hidden="true" />Loading posts…</div>
              ) : (
                <div className="public-profile-posts">
                  {(() => {
                    const ownPosts = profilePosts;
                    if (!ownPosts.length) {
                      if (profilePostsLoadFailure) return null;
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
              {profilePostsLoadFailure && profilePosts.length === 0 && <div className="inline-error profile-posts-feedback" role="alert"><span>{profilePostsLoadFailure.message}</span><button type="button" onClick={() => loadProfilePosts(profilePostsLoadFailure.username, profilePostsLoadFailure.page, profilePostsLoadFailure.append)}>Retry</button></div>}
              {profilePosts.length > 0 && profilePostsLoadFailure && <div className="inline-error profile-posts-feedback" role="alert"><span>{profilePostsLoadFailure.message}</span><button type="button" onClick={() => loadProfilePosts(profilePostsLoadFailure.username, profilePostsLoadFailure.page, profilePostsLoadFailure.append)}>Retry</button></div>}
              {profilePostsHasMore && !profilePostsLoadFailure && <button type="button" className="pagination-control profile-pagination" onClick={() => loadProfilePosts(profile.username, profilePostsPage + 1, true)} disabled={profilePostsLoading}>{profilePostsLoading && <span className="loading-spinner" aria-hidden="true" />}{profilePostsLoading ? "Loading posts…" : "Load more posts"}</button>}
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
                accept="image/png,image/jpeg,image/webp,image/gif,video/mp4"
                onChange={handleChooseStoryMedia}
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
                    <p>{registrationPending ? `Enter the 6-digit code sent to ${email}.` : "Create your account and start building strength with PowerMe."}</p>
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
                            value={phoneCountryIso}
                            onChange={(event) => {
                              const selected = COUNTRY_CODE_OPTIONS.find((option) => option.iso === event.target.value);
                              setPhoneCountryIso(selected?.iso || "");
                              setPhoneCountryCode(selected?.code || "");
                            }}
                            aria-label="Country code"
                            autoComplete="off"
                            required
                          >
                            <option value="" disabled>Code</option>
                            {COUNTRY_CODE_OPTIONS.map((option) => (
                              <option key={option.iso} value={option.iso}>
                                {option.flag} {option.code} · {option.name}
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
            <div className="loading-state empty-state" role="status"><span className="loading-spinner" aria-hidden="true" />Loading posts…</div>
          ) : posts.length === 0 ? (
            postsLoadFailure ? <div className="inline-error feed-load-error" role="alert"><span>{postsLoadFailure.message}</span><button type="button" onClick={() => loadPosts(postsLoadFailure.page, postsLoadFailure.append)}>Retry loading posts</button></div> : <div className="empty-state">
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
                        onClick={() => openPostComments(post)}
                        aria-label={`Comment on post by ${post.username}`}
                      >
                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-5.2A7.5 7.5 0 1 1 20 11.5Z"/></svg>
                      </button>
                      <span className="action-count" aria-label={`${Number(post.commentCount || 0)} comments`}>{Number(post.commentCount || 0)}</span>
                    </div>

                  </article>
                );
              })}
            </div>
          )}
          {!loading && posts.length > 0 && postsLoadFailure && <div className="inline-error feed-load-error" role="alert"><span>{postsLoadFailure.message}</span><button type="button" onClick={() => loadPosts(postsLoadFailure.page, postsLoadFailure.append)}>Retry</button></div>}
          {!loading && postsHasMore && !postsLoadFailure && <button type="button" className="pagination-control feed-pagination" onClick={() => loadPosts(postsPage + 1, true)} disabled={postsLoadingMore}>{postsLoadingMore && <span className="loading-spinner" aria-hidden="true" />}{postsLoadingMore ? "Loading posts…" : "Load more posts"}</button>}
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
        <button type="button" className="side-competitions-button" onClick={openCompetitionPage} aria-label="Open competition news" aria-current={competitionPageOpen ? "page" : undefined}>
          <span aria-hidden="true">♜</span><span>Competitions</span>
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
                {renderPowerliftingNumberField({ id: "pl-body-weight", label: "Current body weight (kg)", value: plBodyWeight, setValue: setPlBodyWeight, min: 20, max: 350, step: 0.1 })}
                {renderPowerliftingNumberField({ id: "pl-squat-pr", label: "Squat PR (kg)", value: plSquatPr, setValue: setPlSquatPr, min: 0, max: 600, step: 0.5 })}
                {renderPowerliftingNumberField({ id: "pl-bench-pr", label: "Bench PR (kg)", value: plBenchPr, setValue: setPlBenchPr, min: 0, max: 500, step: 0.5 })}
                {renderPowerliftingNumberField({ id: "pl-deadlift-pr", label: "Deadlift PR (kg)", value: plDeadliftPr, setValue: setPlDeadliftPr, min: 0, max: 600, step: 0.5 })}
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

      {token && coachingChoiceOpen && (
        <div className="coaching-choice-backdrop" role="dialog" aria-modal="true" aria-labelledby="coaching-choice-title">
          <section className="coaching-choice-dialog">
            <button type="button" className="coaching-choice-close" onClick={() => setCoachingChoiceOpen(false)} aria-label="Close coaching options">×</button>
            <span className="coaching-choice-kicker">POWERLIFTING SETUP SAVED</span>
            <h2 id="coaching-choice-title">Choose your coaching path</h2>
            <p>Your bodyweight and lift records are saved to your profile. You can change this choice later.</p>
            {plError && <div className="notice error-notice" role="alert">{plError}</div>}
            <div className="coaching-choice-cards">
              <article className="coaching-choice-card">
                <span className="coaching-choice-icon" aria-hidden="true">↗</span>
                <h3>Free coaching</h3>
                <p>Start with community guidance and self paced training resources.</p>
                <button type="button" className="primary-button" onClick={() => handleChooseCoachingPlan("FREE")} disabled={coachingPlanSaving}>
                  {coachingPlanSaving ? "Saving…" : "Choose free"}
                </button>
              </article>
              <article className="coaching-choice-card is-paid">
                <span className="coaching-choice-icon" aria-hidden="true">✦</span>
                <h3>Paid coaching</h3>
                <p>Save your interest and connect with a coach to discuss availability and pricing.</p>
                <button type="button" className="coaching-paid-button" onClick={() => handleChooseCoachingPlan("PAID")} disabled={coachingPlanSaving}>
                  {coachingPlanSaving ? "Saving…" : "Explore paid coaching"}
                </button>
              </article>
            </div>
          </section>
        </div>
      )}

      {token && messagesPanelOpen && <div className="messages-dialog-backdrop" role="dialog" aria-modal="true" aria-label="Messages" onMouseDown={(event) => { if (event.target === event.currentTarget) setMessagesPanelOpen(false); }}>
        <section className="messages-dialog">
          <header className="messages-dialog-header">
            {activeConversation ? <button type="button" className="messages-back-button" onClick={() => { setActiveConversation(null); setConversationMessages([]); loadMessageConversations(); }} aria-label="Back to conversations">←</button> : <span className="messages-header-spacer" />}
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
              {activeConversation && <button type="button" className="voice-call-button" onClick={startVoiceCall} disabled={Boolean(activeCall) || callStarting} aria-label={callStarting ? "Starting voice call" : "Start voice call"} title={callStarting ? "Starting voice call" : "Voice call"}>☎</button>}
              <button type="button" onClick={() => setMessagesPanelOpen(false)} aria-label="Close messages">×</button>
            </div>
          </header>
          <div className={`messages-layout ${activeConversation ? "conversation-open" : ""}`}>
            <aside className="message-inbox" aria-label="Conversations">
              {messageConversationsLoading && messageConversations.length === 0 ? <p className="messages-placeholder loading-state" role="status"><span className="loading-spinner" aria-hidden="true" />Loading conversations…</p> : messageConversations.length ? <>
                {messageConversations.map((conversation) => (
                <button key={conversation.userId} type="button" className={`message-conversation-item ${activeConversation?.userId === conversation.userId ? "is-active" : ""}`} onClick={() => openDirectConversation({ id: conversation.userId, username: conversation.username, fullName: conversation.fullName, profilePhotoUrl: conversation.profilePhotoUrl })}>
                  <span className="message-avatar">{conversation.profilePhotoUrl ? <img src={`http://localhost:8080${conversation.profilePhotoUrl}`} alt="" onError={(event) => { event.currentTarget.style.display = "none"; }} /> : (conversation.username || "P").charAt(0).toUpperCase()}</span>
                  <span className="message-conversation-copy"><strong>{conversation.username}</strong><small>{conversation.latestMessage}</small></span>
                  {conversation.unreadCount > 0 && <span className="message-unread-count">{conversation.unreadCount}</span>}
                </button>
                ))}
                {conversationListFailure && <div className="inline-error message-error-panel" role="alert"><span>{conversationListFailure.message}</span><button type="button" onClick={() => loadMessageConversations(conversationListFailure.page, conversationListFailure.append)}>Retry</button></div>}
                {conversationsHasMore && !conversationListFailure && <button type="button" className="pagination-control message-pagination" onClick={() => loadMessageConversations(conversationsPage + 1, true)} disabled={conversationsLoadingMore}>{conversationsLoadingMore && <span className="loading-spinner" aria-hidden="true" />}{conversationsLoadingMore ? "Loading conversations…" : "Load more conversations"}</button>}
              </> : conversationListFailure ? <div className="inline-error message-error-panel" role="alert"><span>{conversationListFailure.message}</span><button type="button" onClick={() => loadMessageConversations(conversationListFailure.page, conversationListFailure.append)}>Retry</button></div> : <p className="messages-placeholder">No conversations yet. Open a profile and send a message to start one.</p>}
            </aside>
            <section className="message-thread" aria-label="Conversation">
              {!activeConversation ? <div className="message-thread-empty"><span aria-hidden="true">✉</span><strong>Your messages</strong><p>Choose a conversation or send a message from someone’s profile.</p>{directMessageError && <p className="messages-error">{directMessageError}</p>}</div> : <>
                <div className="message-thread-list">
                  {directMessageError && <p className="messages-error" role="alert">{directMessageError}</p>}
                  {conversationLoadFailure && <div className="inline-error message-error-panel" role="alert"><span>{conversationLoadFailure.message}</span><button type="button" onClick={() => loadConversationMessages(activeConversation.userId, conversationLoadFailure.page, conversationLoadFailure.appendOlder)}>Retry</button></div>}
                  {conversationHasOlder && !conversationLoadFailure && <button type="button" className="pagination-control message-pagination older-messages-control" onClick={loadOlderConversationMessages} disabled={conversationOlderLoading}>{conversationOlderLoading && <span className="loading-spinner" aria-hidden="true" />}{conversationOlderLoading ? "Loading older messages…" : "Load older messages"}</button>}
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

      {token && incomingCall && (
        <div className="voice-call-backdrop" role="dialog" aria-modal="true" aria-label="Incoming voice call">
          <section className="voice-call-dialog incoming-voice-call">
            <span className="voice-call-pulse" aria-hidden="true">☎</span>
            <span className="voice-call-kicker">INCOMING VOICE CALL</span>
            <h2>{incomingCall.senderUsername}</h2>
            <p>{callStarting ? "Connecting your microphone…" : "PowerMe member is calling you."}</p>
            {callError && <p className="voice-call-error" role="alert">{callError}</p>}
            <div className="voice-call-actions">
              <button type="button" className="voice-decline-button" onClick={declineVoiceCall} disabled={callStarting}>Decline</button>
              <button type="button" className="voice-accept-button" onClick={acceptVoiceCall} disabled={callStarting}>{callStarting ? <><span className="loading-spinner" aria-hidden="true" />Connecting…</> : "Answer"}</button>
            </div>
          </section>
        </div>
      )}

      {token && activeCall && (
        <div className="voice-call-dock" role="dialog" aria-label="Voice call controls">
          <span className={`voice-call-dock-indicator is-${callPhase}`} />
          <div>
            <strong>{activeCall.username}</strong>
            <small className="voice-call-state">
              {callPhase === "connected" ? `Connected · ${formatVoiceCallDuration(callDurationSeconds)}`
                : callPhase === "ringing" ? "Ringing…"
                  : callPhase === "reconnecting" ? "Connection interrupted · reconnecting…"
                    : callPhase === "failed" ? "Connection failed"
                      : "Connecting voice…"}
            </small>
          </div>
          <button type="button" className={callMuted ? "is-muted" : ""} onClick={() => {
            const nextMuted = !callMuted;
            callLocalStreamRef.current?.getAudioTracks().forEach((track) => { track.enabled = !nextMuted; });
            setCallMuted(nextMuted);
          }} aria-pressed={callMuted} aria-label={callMuted ? "Unmute microphone" : "Mute microphone"} title={callMuted ? "Unmute microphone" : "Mute microphone"}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="12" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3m-4 0h8" />{callMuted && <path d="m4 4 16 16" />}</svg>
          </button>
          <button type="button" className="voice-hangup-button" onClick={() => void closeVoiceCall(true, "END")} aria-label="End voice call" title="End call">×</button>
          {callError && <span className="voice-call-dock-error" role="alert">{callError}</span>}
        </div>
      )}
      <audio ref={callRemoteAudioRef} autoPlay playsInline className="voice-call-audio" />

      {token && !profilePageOpen && !competitionPageOpen && !viewedProfile && (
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
                onChange={handleChoosePostPhoto}
              />

              {photoPreview ? (
                <div className="modal-photo-preview">
                  <div className="media-preview-heading"><span>POST PREVIEW</span><strong>Review your photo before posting</strong></div>
                  <img src={photoPreview} alt="Selected photo preview before posting" onLoad={() => setPhotoPreviewReady(true)} onError={() => { setPhotoPreviewReady(false); setError("This photo could not be previewed. Choose another image."); }} />
                  <p className={`media-preview-status${photoPreviewReady ? " is-ready" : ""}`} role="status">{photoPreviewReady ? `Ready to post · ${photo?.name || "Selected photo"}` : <><span className="loading-spinner" aria-hidden="true" />Preparing photo preview…</>}</p>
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
                  disabled={publishing || !photo || !photoPreviewReady}
                >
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
                        setVideoDimensions(video.videoWidth > 0 && video.videoHeight > 0
                          ? { width: video.videoWidth, height: video.videoHeight }
                          : null);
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
                    disabled={publishing || !videoFile || Boolean(postVideoPreviewError) || !Number.isFinite(videoDurationSeconds) || videoDurationSeconds > MAX_POST_VIDEO_DURATION_SECONDS || !videoDimensions || !isSupportedPostVideoSize(videoDimensions.width, videoDimensions.height)}
                  >
                    {publishing ? "Uploading..." : "Post video"}
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      )}

      {storyVideoDraft && (
        <div className="story-video-backdrop" role="dialog" aria-modal="true" aria-labelledby="story-video-title">
          <section className="story-video-modal">
            <header className="story-video-header">
              <div><span>VIBE VIDEO</span><h2 id="story-video-title">Preview your story</h2></div>
              <button type="button" onClick={closeStoryVideo} disabled={storyUploading} aria-label="Close video preview">×</button>
            </header>
            <video
              className="story-video-preview"
              src={storyVideoDraft.url}
              controls
              playsInline
              preload="metadata"
              onLoadedMetadata={(event) => {
                const video = event.currentTarget;
                const duration = video.duration;
                const dimensions = { width: video.videoWidth, height: video.videoHeight };
                setStoryVideoDuration(duration);
                setStoryVideoDimensions(dimensions);
                if (!Number.isFinite(duration) || duration <= 0 || duration > 20) {
                  setStoryVideoError("Vibe videos must be 20 seconds or shorter.");
                } else if (dimensions.width !== 1080 || dimensions.height !== 1920) {
                  setStoryVideoError("Vibe videos must be vertical 1080 × 1920.");
                } else {
                  setStoryVideoError("");
                }
              }}
              onError={() => setStoryVideoError("This MP4 could not be previewed. Choose another video.")}
            />
            {!storyVideoError && (storyVideoDuration == null || !storyVideoDimensions)
              ? <p className="story-video-preview-note loading-state" role="status"><span className="loading-spinner" aria-hidden="true" />Preparing video preview…</p>
              : !storyVideoError && <p className="story-video-preview-note" role="status">Preview ready · play the clip and check the audio before sharing.</p>}
            <p className="story-video-requirements">MP4 · H.264 video · AAC audio at 44.1 kHz · 1080 × 1920 · 30 fps minimum · 20 seconds max</p>
            {storyVideoDimensions && storyVideoDuration != null && <p className="story-video-metadata">{storyVideoDimensions.width} × {storyVideoDimensions.height} · {storyVideoDuration.toFixed(1)} sec</p>}
            {storyVideoError && <p className="story-video-error" role="alert">{storyVideoError}</p>}
            <div className="story-video-actions">
              <button type="button" onClick={closeStoryVideo} disabled={storyUploading}>Cancel</button>
              <button type="button" className="primary-button" onClick={handleCreateStoryVideo} disabled={storyUploading || storyVideoDuration == null || storyVideoDuration > 20 || storyVideoDimensions?.width !== 1080 || storyVideoDimensions?.height !== 1920}>
                {storyUploading ? "Uploading…" : "Share Vibe"}
              </button>
            </div>
          </section>
        </div>
      )}

      {storyCrop && (
        <div
          className="story-crop-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="story-crop-title"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !storyUploading) closeStoryCrop();
          }}
        >
          <section className="story-crop-modal">
            <header className="story-crop-header">
              <div>
                <h2 id="story-crop-title">Adjust your Vibe</h2>
                <p>Preview and frame your Vibe before sharing.</p>
              </div>
              <button type="button" className="story-crop-close" onClick={closeStoryCrop} disabled={storyUploading} aria-label="Close crop editor">×</button>
            </header>
            <div
              className="story-crop-preview"
              ref={storyCropViewportRef}
              onPointerDown={handleStoryCropPointerDown}
              onPointerMove={handleStoryCropPointerMove}
              onPointerUp={() => { storyCropDragRef.current = null; }}
              onPointerCancel={() => { storyCropDragRef.current = null; }}
              aria-label="9 by 16 story crop preview"
            >
              <img
                src={storyCrop.url}
                alt="Adjustable Vibe crop preview"
                draggable="false"
                onLoad={(event) => setStoryCrop((current) => current ? {
                  ...current,
                  width: event.currentTarget.naturalWidth,
                  height: event.currentTarget.naturalHeight,
                } : current)}
                onError={() => setError("This image could not be opened. Choose another image.")}
                style={{
                  left: `calc(50% + ${storyCropOffset.x}px)`,
                  top: `calc(50% + ${storyCropOffset.y}px)`,
                  transform: `translate(-50%, -50%) scale(${storyCropZoom})`,
                }}
              />
              <span className="story-crop-ratio">9:16</span>
            </div>
            <label className="story-crop-zoom">
              <span>Zoom</span>
              <input
                type="range"
                min="1"
                max="3"
                step="0.01"
                value={storyCropZoom}
                disabled={!storyCrop.width || storyUploading}
                onChange={(event) => {
                  const nextZoom = Number(event.target.value);
                  setStoryCropZoom(nextZoom);
                  setStoryCropOffset((current) => getClampedStoryCropOffset(current.x, current.y, nextZoom));
                }}
                aria-label="Zoom Vibe crop"
              />
              <span>{storyCropZoom.toFixed(1)}×</span>
            </label>
            <p className="story-crop-hint">This live preview shows the 9:16 crop that will be shared at 1080 × 1920. Drag or zoom to adjust it first.</p>
            {error && <p className="story-crop-error" role="alert">{error}</p>}
            <div className="story-crop-actions">
              <button type="button" className="story-crop-cancel" onClick={closeStoryCrop} disabled={storyUploading}>Cancel</button>
              <button type="button" className="primary-button" onClick={handleCreateStory} disabled={!storyCrop.width || storyUploading}>
                {storyUploading ? "Uploading…" : "Share Vibe"}
              </button>
            </div>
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
            {storyViewer.videoUrl ? (
              <video src={`http://localhost:8080${storyViewer.videoUrl}`} controls autoPlay playsInline />
            ) : (
              <img src={`http://localhost:8080${storyViewer.imageUrl}`} alt={`Vibe by ${storyViewer.username}`} />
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
              )}
            </div>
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
              {commentPagesByPost[commentPost.id]?.hasMore && !commentPagesByPost[commentPost.id]?.error && <button type="button" className="pagination-control comment-pagination" onClick={() => loadOlderComments(commentPost.id)} disabled={commentPagesByPost[commentPost.id]?.loading}>{commentPagesByPost[commentPost.id]?.loading && <span className="loading-spinner" aria-hidden="true" />}{commentPagesByPost[commentPost.id]?.loading ? "Loading older comments…" : "Load older comments"}</button>}
              {commentPagesByPost[commentPost.id]?.loading && !(commentsByPost[commentPost.id] || []).length ? <p className="no-comments loading-state" role="status"><span className="loading-spinner" aria-hidden="true" />Loading comments…</p> : (commentsByPost[commentPost.id] || []).length ? (commentsByPost[commentPost.id] || []).map((comment) => (
                <div className="comment-item" key={comment.id}><strong>{comment.username}</strong><span>{comment.createdAt ? new Date(comment.createdAt).toLocaleString() : ""}</span><p>{comment.content}</p></div>
              )) : commentPagesByPost[commentPost.id]?.error ? <div className="inline-error comment-load-error" role="alert"><span>{commentPagesByPost[commentPost.id].error}</span><button type="button" onClick={() => openPostComments(commentPost)}>Retry</button></div> : <p className="no-comments">No comments yet</p>}
              {(commentsByPost[commentPost.id] || []).length > 0 && commentPagesByPost[commentPost.id]?.error && <div className="inline-error comment-load-error" role="alert"><span>{commentPagesByPost[commentPost.id].error}</span><button type="button" onClick={() => loadOlderComments(commentPost.id)}>Retry</button></div>}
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
                  onClick={() => openPostComments(selectedProfilePost)}
                  aria-label={`Comment on post by ${selectedProfilePost.username}`}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-5.2A7.5 7.5 0 1 1 20 11.5Z" />
                  </svg>
                </button>
                <span className="action-count">
                  {Number(selectedProfilePost.commentCount || 0)}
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
