import { useNavigate } from "react-router-dom";

function Home() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div className="home-page">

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

      <main className="home-content">

        <h1>Welcome to PowerMe 💪</h1>

        <p>
          The social platform built for powerlifters.
        </p>

        <div className="dashboard">

          <div className="dashboard-card">
            <h2>🏋️ Training</h2>
            <p>
              Track your workouts and improve your lifts.
            </p>
          </div>

          <div className="dashboard-card">
            <h2>👥 Community</h2>
            <p>
              Connect with other powerlifters.
            </p>
          </div>

          <div className="dashboard-card">
            <h2>📋 Programs</h2>
            <p>
              Explore training programs designed for strength.
            </p>
          </div>

        </div>

      </main>

    </div>
  );
}

export default Home;