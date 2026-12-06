import Dashboard from "./Dashboard";
import StaffAdminDashboard from "./StaffAdminDashboard";
import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loginRole, setLoginRole] = useState("student");
  const [loginError, setLoginError] = useState("");

  const [waterLevel, setWaterLevel] = useState(5);

useEffect(() => {
  const updateWaterLevel = () => {
    const scrollableHeight =
      document.documentElement.scrollHeight - window.innerHeight;

    if (scrollableHeight <= 0) {
      setWaterLevel(5);
      return;
    }

    const scrollProgress = Math.min(
      1,
      Math.max(0, window.scrollY / scrollableHeight)
    );

    setWaterLevel(5 + scrollProgress * 95);
  };

  updateWaterLevel();

  window.addEventListener("scroll", updateWaterLevel, {
    passive: true
  });

  window.addEventListener("resize", updateWaterLevel);

  return () => {
    window.removeEventListener("scroll", updateWaterLevel);
    window.removeEventListener("resize", updateWaterLevel);
  };
}, []);
  const [loginData, setLoginData] = useState({
    usn: "",
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setLoginData((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  const resetLoginData = () => {
    setLoginData({
      usn: "",
      email: "",
      password: "",
    });
    setLoginError("");
    setShowPassword(false);
  };

  const openLogin = () => {
    setLoginRole("student");
    resetLoginData();
    setShowLogin(true);
  };

  const openAdminLogin = () => {
    setLoginRole("admin");
    resetLoginData();
    setShowLogin(true);
  };

  const closeLogin = () => {
    setShowLogin(false);
    setLoginError("");
    setShowPassword(false);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setLoginError("");

    if (loginRole === "student") {
      if (!loginData.usn.trim()) {
        setLoginError("Please enter your Student USN.");
        return;
      }

      if (!loginData.email.trim()) {
        setLoginError("Please enter your Student Email ID.");
        return;
      }

      if (!loginData.password.trim()) {
        setLoginError("Please enter your password.");
        return;
      }
    } else {
      if (!loginData.email.trim() || !loginData.password.trim()) {
        setLoginError("Please enter your admin email and password.");
        return;
      }
    }

    // Frontend demonstration only.
    // Actual credential verification will be handled by the backend.

    setLoggedIn(true);
    setShowLogin(false);
  };

  if (loggedIn) {
    if (loginRole === "student") {
      return (
        <Dashboard
          user={loginData.email}
          studentId={loginData.usn}
          onLogout={() => {
            setLoggedIn(false);
            resetLoginData();
            setShowLogin(false);
          }}
        />
      );
    }

    return (
      <StaffAdminDashboard
        onLogout={() => {
          setLoggedIn(false);
          resetLoginData();
          setShowLogin(false);
        }}
        onBackHome={() => {
          setLoggedIn(false);
          resetLoginData();
          setShowLogin(false);
        }}
      />
    );
  }
  return (
  <div className="app">

    <div
      className="water-fill"
      style={{ height: `${waterLevel}%` }}
      aria-hidden="true"
    />

    <nav className="navbar">
        <a href="#home" className="logo">
          <span className="logo-icon">T</span>
          TROVIO<span className="logo-dot">.</span>
        </a>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#how">How it works</a>
          <a href="#features">Features</a>
          <a href="#about">About</a>
        </div>

        <div className="portal-buttons">
          <button className="login-btn" onClick={openLogin}>
            Student Login ↗
          </button>

          <button
            className="login-btn admin-nav-btn"
            onClick={openAdminLogin}
          >
            Admin Portal ↗
          </button>
        </div>
      </nav>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <div className="announcement">
              ✦ SMART CAMPUS LOST & FOUND PLATFORM
            </div>

            <h1>
              Lost something?
              <br />
              <span>Found something?</span>
              <br />
              Find your way back.
            </h1>

            <p>
              A smarter campus where lost belongings find their owners.
              Connect students, discover lost items and reunite memories
              through intelligent matching.
            </p>

            <div className="hero-actions">
              <button onClick={openLogin} className="primary-btn">
                Get Started <span>↗</span>
              </button>

              <a href="#how" className="secondary-btn">
                Explore Platform →
              </a>
            </div>

            <div className="trust-line">
              <span>✦</span> Designed for smarter and safer campuses
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-glow"></div>

            <div className="floating-card card-one">
              <span className="item-icon">🎒</span>
              <div>
                <strong>Lost Backpack</strong>
                <small>Matching in progress</small>
              </div>
              <span className="status-dot"></span>
            </div>

            <div className="main-illustration">
              <div className="illustration-circle">
                <span className="search-icon">⌕</span>
                <span className="illustration-item">🎒</span>
                <span className="illustration-item second-item">🔑</span>
              </div>

              <div className="match-badge">
                <span>✦</span> Smart Match
              </div>
            </div>

            <div className="floating-card card-two">
              <span className="item-icon">🔑</span>
              <div>
                <strong>Found Keys</strong>
                <small>Owner identification</small>
              </div>
              <span className="status-dot"></span>
            </div>

            <div className="visual-caption">
              <strong>One campus. One connected community.</strong>
              <small>Making lost and found effortless.</small>
            </div>
          </div>
        </section>

        <section className="stats">
          <div>
            <h2>01</h2>
            <p>Report lost items</p>
          </div>
          <div>
            <h2>02</h2>
            <p>Discover found items</p>
          </div>
          <div>
            <h2>03</h2>
            <p>Connect with owners</p>
          </div>
          <div>
            <h2>04</h2>
            <p>Reunite belongings</p>
          </div>
        </section>

        <section className="section" id="how">
          <div className="section-heading">
            <span className="eyebrow">SIMPLE. SMART. CONNECTED.</span>
            <h2>How TROVIO works</h2>
            <p>Four simple steps to bring lost belongings home.</p>
          </div>

          <div className="steps-grid">
            <article className="step-card">
              <span>01</span>
              <div className="step-icon">🔐</div>
              <h3>Verify your identity</h3>
              <p>
                Access the platform using your student USN and
                registered college email credentials.
              </p>
            </article>

            <article className="step-card">
              <span>02</span>
              <div className="step-icon">📝</div>
              <h3>Report an item</h3>
              <p>
                Submit details and images of belongings that you lost or found.
              </p>
            </article>

            <article className="step-card">
              <span>03</span>
              <div className="step-icon">✨</div>
              <h3>Smart matching</h3>
              <p>
                Discover potential matches using intelligent item-matching
                technology.
              </p>
            </article>

            <article className="step-card">
              <span>04</span>
              <div className="step-icon">🤝</div>
              <h3>Claim your belonging</h3>
              <p>
                Verify ownership and safely reunite with your belongings.
              </p>
            </article>
          </div>
        </section>

        <section className="feature-section" id="features">
          <div className="feature-copy">
            <span className="eyebrow">MORE THAN LOST & FOUND</span>
            <h2>A smarter way to reconnect.</h2>
            <p>
              TROVIO brings identity verification, intelligent matching and
              secure claim management together in one campus platform.
            </p>

            <button className="primary-btn" onClick={openLogin}>
              Explore TROVIO ↗
            </button>
          </div>

          <div className="feature-list">
            <div className="feature-item">
              <span>01</span>
              <div>
                <h3>Student Identity Verification</h3>
                <p>Student identity-based access and verification.</p>
              </div>
              <b>↗</b>
            </div>

            <div className="feature-item">
              <span>02</span>
              <div>
                <h3>Intelligent Item Matching</h3>
                <p>Find possible matches between lost and found reports.</p>
              </div>
              <b>↗</b>
            </div>

            <div className="feature-item">
              <span>03</span>
              <div>
                <h3>Secure Claim Management</h3>
                <p>Structured ownership checks before item handover.</p>
              </div>
              <b>↗</b>
            </div>

            <div className="feature-item">
              <span>04</span>
              <div>
                <h3>Campus Notifications</h3>
                <p>Stay informed about potential matches and claim updates.</p>
              </div>
              <b>↗</b>
            </div>
          </div>
        </section>

        <section className="cta" id="about">
          <span>YOUR CAMPUS, CONNECTED.</span>
          <h2>Let's make lost things found.</h2>
          <p>Join a smarter campus community with TROVIO.</p>

          <button onClick={openLogin} className="cta-btn">
            Get Started Today ↗
          </button>
        </section>
      </main>

      <footer>
        <a href="#home" className="logo">
          <span className="logo-icon">T</span>
          TROVIO<span className="logo-dot">.</span>
        </a>

        <p>Connecting lost belongings with their rightful owners.</p>
        <span>© 2026 TROVIO. All rights reserved.</span>
      </footer>

      {showLogin && (
        <div className="modal-overlay" onClick={closeLogin}>
          <div
            className="login-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="close-btn"
              onClick={closeLogin}
            >
              ×
            </button>

            <div className="modal-logo">T</div>

            <span className="eyebrow">WELCOME TO TROVIO</span>

            <h2>
              {loginRole === "student" ? "Student Login" : "Admin Portal"}
            </h2>

            <p>
              {loginRole === "student"
                ? "Enter your student credentials to continue."
                : "Sign in with your administrator credentials to continue."}
            </p>

            <form onSubmit={handleLogin}>
              {loginRole === "student" && (
                <>
                  <div className="credentials-section">
                    <label htmlFor="student-usn">Student USN</label>

                    <input
                      id="student-usn"
                      type="text"
                      name="usn"
                      placeholder="Enter your Student USN"
                      value={loginData.usn}
                      onChange={handleChange}
                      autoComplete="username"
                      required
                    />
                  </div>
                </>
              )}

              <div className="credentials-section">
                <label htmlFor="login-email">
                  {loginRole === "student"
                    ? "Student Email ID"
                    : "Admin Email ID"}
                </label>

                <input
                  id="login-email"
                  type="email"
                  name="email"
                  placeholder={
                    loginRole === "student"
                      ? "Enter your student email ID"
                      : "Enter your admin email ID"
                  }
                  value={loginData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />

                <label htmlFor="login-password">Password</label>

                <div className="password-field">
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Enter your password"
                    value={loginData.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword((previous) => !previous)
                    }
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {loginError && (
                <p className="login-error">{loginError}</p>
              )}

              <button
                className="primary-btn submit-btn"
                type="submit"
              >
                {loginRole === "student" ? "Student Login →" : "Admin Login →"}
              </button>
            </form>

            <small className="privacy-note">
              🔒 Your campus identity is important to us.
            </small>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;