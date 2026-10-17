import { useNavigate } from "react-router-dom";

function Programs() {
  const navigate = useNavigate();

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

          <button
            onClick={() => {
              localStorage.removeItem("token");
              navigate("/login");
            }}
          >
            Logout
          </button>

        </div>

      </nav>

      {/* Programs */}
      <main className="home-content">

        <h1>Training Programs</h1>

        <p>
          Choose a program and start building your strength.
        </p>

        <div className="dashboard">

          <div className="dashboard-card">
            <h2>Beginner Strength</h2>

            <p>
              Build your foundation with a simple
              strength-focused training program.
            </p>

            <button>
              View Program
            </button>
          </div>

          <div className="dashboard-card">
            <h2>Powerlifting 5×5</h2>

            <p>
              Focus on Squat, Bench Press and Deadlift
              with progressive overload.
            </p>

            <button>
              View Program
            </button>
          </div>

          <div className="dashboard-card">
            <h2>Advanced Powerlifting</h2>

            <p>
              A higher-volume program for experienced
              powerlifters.
            </p>

            <button>
              View Program
            </button>
          </div>

        </div>

      </main>

    </div>
  );
}

export default Programs;