import Dashboard from "./Dashboard";
import { useState, useEffect, useRef } from "react";
import { BrowserMultiFormatReader } from "@zxing/browser";
import "./App.css";

function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [scannerOpen, setScannerOpen] = useState(false);
  const [barcodeCaptured, setBarcodeCaptured] = useState(false);
  const [scanError, setScanError] = useState("");

  const videoRef = useRef(null);
  const controlsRef = useRef(null);

  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
    barcode: "",
  });

  const handleChange = (e) => {
    setLoginData({
      ...loginData,
      [e.target.name]: e.target.value,
    });
  };

  // Start and stop the college ID barcode scanner
  useEffect(() => {
    if (!showLogin || !scannerOpen || !videoRef.current) {
      return;
    }

    let active = true;
    const reader = new BrowserMultiFormatReader();

    setScanError("");

    const startScanning = reader.decodeFromVideoDevice(
      undefined,
      videoRef.current,
      (result, error, controls) => {
        if (!active) {
          controls?.stop();
          return;
        }

        if (result) {
          const barcodeNumber = result.getText();

          setLoginData((previous) => ({
            ...previous,
            barcode: barcodeNumber,
          }));

          setBarcodeCaptured(true);
          setScannerOpen(false);
          setScanError("");

          controls?.stop();
        }
      }
    );

    Promise.resolve(startScanning)
      .then((controls) => {
        if (active) {
          controlsRef.current = controls;
        } else {
          controls.stop();
        }
      })
      .catch(() => {
        if (active) {
          setScanError(
            "Unable to access the camera. Please allow camera permission or enter the barcode manually."
          );
        }
      });

    return () => {
      active = false;
      controlsRef.current?.stop();
      controlsRef.current = null;
      reader.reset();
    };
  }, [showLogin, scannerOpen]);

  const openLogin = () => {
    setShowLogin(true);
    setScannerOpen(false);
    setScanError("");
  };

  const closeLogin = () => {
    setScannerOpen(false);
    setShowLogin(false);
  };

  const handleManualBarcode = () => {
    if (loginData.barcode.trim().length < 3) {
      setScanError("Please enter a valid barcode number.");
      return;
    }

    setLoginData((previous) => ({
      ...previous,
      barcode: previous.barcode.trim(),
    }));

    setBarcodeCaptured(true);
    setScanError("");
  };

  const handleLogin = (e) => {
    e.preventDefault();

    if (!barcodeCaptured || !loginData.barcode) {
      setScanError("Please scan your college ID barcode first.");
      return;
    }

    // DEMO LOGIN ONLY.
    // Connect this to the backend for actual barcode and password verification.
    setLoggedIn(true);
    closeLogin();
  };

  if (loggedIn) {
    return (
      <Dashboard
        user={loginData.email}
        onLogout={() => setLoggedIn(false)}
      />
    );
  }

  return (
    <div className="app">
      <nav className="navbar">
        <a href="#" className="logo">
          <span className="logo-icon">T</span>
          TROVIO<span className="logo-dot">.</span>
        </a>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#how">How it works</a>
          <a href="#features">Features</a>
          <a href="#about">About</a>
        </div>

        <button className="login-btn" onClick={openLogin}>
          Student Login ↗
        </button>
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
                Access the platform using your student credentials and
                college ID barcode.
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
                <h3>College ID Verification</h3>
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
            <button className="close-btn" onClick={closeLogin}>
              ×
            </button>

            <div className="modal-logo">T</div>

            <span className="eyebrow">WELCOME TO TROVIO</span>
            <h2>Student Login</h2>
            <p>Verify your college identity before signing in.</p>

            <form onSubmit={handleLogin}>
              {/* STEP 1: BARCODE SCANNING */}
              <div className="barcode-section">
                <div className="barcode-heading">
                  <span className="step-number">01</span>
                  <div>
                    <h3>Scan College ID Barcode</h3>
                    <p>Scan your physical college ID before login.</p>
                  </div>
                </div>

                {!barcodeCaptured && !scannerOpen && (
                  <button
                    type="button"
                    className="scan-barcode-btn"
                    onClick={() => {
                      setScanError("");
                      setScannerOpen(true);
                    }}
                  >
                    <span>▦</span> Open Camera & Scan Barcode
                  </button>
                )}

                {scannerOpen && (
                  <div className="scanner-container">
                    <div className="scanner-title">
                      Position your barcode inside the camera frame
                    </div>

                    <video
                      ref={videoRef}
                      className="barcode-video"
                      autoPlay
                      muted
                      playsInline
                    />

                    <div className="scanner-frame">
                      <span></span>
                    </div>

                    <button
                      type="button"
                      className="cancel-scan-btn"
                      onClick={() => setScannerOpen(false)}
                    >
                      Cancel Scanning
                    </button>
                  </div>
                )}

                {barcodeCaptured && (
                  <div className="barcode-success">
                    <span className="success-icon">✓</span>
                    <div>
                      <strong>Barcode captured successfully</strong>
                      <p>{loginData.barcode}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setBarcodeCaptured(false);
                        setLoginData((previous) => ({
                          ...previous,
                          barcode: "",
                        }));
                        setScannerOpen(true);
                      }}
                    >
                      Scan Again
                    </button>
                  </div>
                )}

                {/* Manual fallback */}
                {!scannerOpen && !barcodeCaptured && (
                  <div className="manual-barcode">
                    <label>Camera not working? Enter barcode manually.</label>

                    <input
                      type="text"
                      name="barcode"
                      placeholder="Enter barcode number"
                      value={loginData.barcode}
                      onChange={handleChange}
                    />

                    <button
                      type="button"
                      onClick={handleManualBarcode}
                    >
                      Continue with Barcode
                    </button>
                  </div>
                )}

                {scanError && (
                  <p className="scan-error">{scanError}</p>
                )}
              </div>

              {/* STEP 2: LOGIN CREDENTIALS */}
              {barcodeCaptured && !scannerOpen && (
                <div className="credentials-section">
                  <div className="barcode-heading">
                    <span className="step-number">02</span>
                    <div>
                      <h3>Enter Student Credentials</h3>
                      <p>Continue using your student account.</p>
                    </div>
                  </div>

                  <label>Student Email ID</label>
                  <input
                    type="email"
                    name="email"
                    placeholder="Enter your student email ID"
                    value={loginData.email}
                    onChange={handleChange}
                    required
                  />

                  <label>Password</label>

                  <div className="password-field">
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="Enter your password"
                      value={loginData.password}
                      onChange={handleChange}
                      required
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>

                  <button
                    className="primary-btn submit-btn"
                    type="submit"
                  >
                    Verify & Login →
                  </button>
                </div>
              )}
            </form>

            <small className="privacy-note">
              🔒 Your campus identity is important to us.
            </small>

            <small className="login-demo-note">
              Prototype: actual barcode, email and password verification
              requires backend integration.
            </small>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;