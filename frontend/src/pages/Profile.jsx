import { useNavigate } from "react-router-dom";

function Profile() {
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

      {/* Profile */}
      <main className="home-content">

        <h1>My Profile</h1>

        <div className="profile-card">

          <div className="profile-avatar">
            K
          </div>

          <h2>Khushwant</h2>

          <p>Powerlifter</p>

          <div className="profile-stats">

            <div>
              <strong>200 kg</strong>
              <span>Deadlift</span>
            </div>

            <div>
              <strong>150 kg</strong>
              <span>Squat</span>
            </div>

            <div>
              <strong>105 kg</strong>
              <span>Bench</span>
            </div>

          </div>

          <button className="primary-btn">
            Edit Profile
          </button>

        </div>

      </main>

    </div>
  );
}

export default Profile;