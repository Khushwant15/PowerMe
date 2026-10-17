import { useNavigate } from "react-router-dom";

function Feed() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div className="home-page">

      {/* Navbar */}
      <nav className="navbar">

        <div className="logo">
          PowerMe
        </div>

        <div className="nav-links">
          <button onClick={() => navigate("/home")}>
            Home
          </button>

          <button onClick={() => navigate("/feed")}>
            Feed
          </button>

          <button onClick={() => navigate("/programs")}>
            Programs
          </button>

          <button onClick={() => navigate("/profile")}>
            Profile
          </button>

          <button onClick={handleLogout}>
            Logout
          </button>
        </div>

      </nav>

      {/* Feed */}
      <main className="home-content">

        <h1>PowerMe Feed</h1>

        <p>
          See what other lifters are training today.
        </p>

        {/* Create Post */}
        <div className="post-card">

          <h2>Create a Post</h2>

          <textarea
            placeholder="Share your workout, PR or progress..."
            rows="4"
          />

          <button className="primary-btn">
            Post
          </button>

        </div>

        {/* Example Post */}
        <div className="post-card">

          <div className="post-header">
            <strong>Powerlifter</strong>
            <span>@strength_lifter</span>
          </div>

          <p>
            Hit a new deadlift PR today! 💪
          </p>

          <p>
            Deadlift: 200 kg × 1
          </p>

          <div className="post-actions">

            <button>
              ❤️ Like
            </button>

            <button>
              💬 Comment
            </button>

          </div>

        </div>

        {/* Example Post */}
        <div className="post-card">

          <div className="post-header">
            <strong>Iron Athlete</strong>
            <span>@ironathlete</span>
          </div>

          <p>
            Today's session:

          </p>

          <p>
            Squat — 5 × 5
            <br />
            Bench Press — 5 × 5
            <br />
            Deadlift — 3 × 5
          </p>

          <div className="post-actions">

            <button>
              ❤️ Like
            </button>

            <button>
              💬 Comment
            </button>

          </div>

        </div>

      </main>

    </div>
  );
}

export default Feed;