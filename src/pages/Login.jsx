import { useState, useEffect } from "react";
import "./Login.css";
import { useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase/firebase";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [currentSlide, setCurrentSlide] = useState(0);
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();

  // ==========================================
  // BACKGROUND SLIDES
  // ==========================================

  const slides = [
    {
      image:
        "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=2000&q=85",
      title: "Build Your Future in Japan",
      text: "Your journey to a better future starts here.",
    },
    {
      image:
        "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=2000&q=85",
      title: "Discover Japan",
      text: "Learn, grow and create new opportunities.",
    },
    {
      image:
        "https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=2000&q=85",
      title: "Start Your Journey",
      text: "Connect students with opportunities in Japan.",
    },
  ];

  // ==========================================
  // SLIDESHOW
  // ==========================================

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide(
        (prev) => (prev + 1) % slides.length
      );
    }, 5000);

    return () => clearInterval(timer);
  }, [slides.length]);

  // ==========================================
  // LOGIN - FIREBASE AUTHENTICATION
  // ==========================================

  const handleLogin = async () => {
    if (!username.trim() || !password) {
      setMessage("Please enter username and password.");
      return;
    }

    try {
      setMessage("");

      await signInWithEmailAndPassword(
        auth,
        username.trim(),
        password
      );

      localStorage.setItem("login", "true");

      navigate("/dashboard");
    } catch (error) {
      console.error("Login error:", error);

      if (
        error.code === "auth/invalid-credential" ||
        error.code === "auth/wrong-password" ||
        error.code === "auth/user-not-found"
      ) {
        setMessage("Username or Password is wrong");
      } else if (error.code === "auth/invalid-email") {
        setMessage("Please enter a valid email address");
      } else if (error.code === "auth/too-many-requests") {
        setMessage(
          "Too many login attempts. Please try again later."
        );
      } else {
        setMessage("Login failed. Please try again.");
      }
    }
  };

  // ==========================================
  // ENTER KEY
  // ==========================================

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleLogin();
    }
  };

  return (
    <div className="login-page">

      {/* ======================================
          BACKGROUND SLIDES
      ====================================== */}

      <div className="login-background">

        {slides.map((slide, index) => (
          <div
            key={index}
            className={`login-slide ${
              index === currentSlide ? "active" : ""
            }`}
            style={{
              backgroundImage: `url(${slide.image})`,
            }}
          />
        ))}

        <div className="login-overlay" />

      </div>

      {/* ======================================
          LEFT CONTENT
      ====================================== */}

      <div className="login-content">

        <div className="login-brand">

          <div className="brand-line"></div>

          <span>
            KIBO LANGUAGE SCHOOL
          </span>

        </div>

        <div className="login-hero">

          <p className="hero-small">
            JAPAN JOB MANAGEMENT SYSTEM
          </p>

          <h1>
            {slides[currentSlide].title}
          </h1>

          <p className="hero-description">
            {slides[currentSlide].text}
          </p>

          <div className="hero-line"></div>

          <p className="hero-sub">
            Student Management • Job Matching •
            Application Management
          </p>

        </div>

        {/* SLIDE INDICATORS */}

        <div className="slide-indicators">

          {slides.map((_, index) => (
            <button
              key={index}
              type="button"
              className={
                index === currentSlide
                  ? "active"
                  : ""
              }
              onClick={() =>
                setCurrentSlide(index)
              }
            />
          ))}

        </div>

      </div>

      {/* ======================================
          LOGIN CARD
      ====================================== */}

      <div className="login-card-wrapper">

        <div className="login-box">

          <div className="login-header">

            <p className="welcome">
              WELCOME BACK
            </p>

            <h2>
              Sign in
            </h2>

            <p className="login-description">
              Sign in to manage your Japan
              job applications and students.
            </p>

          </div>

          {/* USERNAME / EMAIL */}

          <div className="input-group">

            <label>
              Username
            </label>

            <div className="input-wrapper">

              <span className="input-icon">
                👤
              </span>

              <input
                type="text"
                placeholder="Enter your email"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setMessage("");
                }}
                onKeyDown={handleKeyDown}
              />

            </div>

          </div>

          {/* PASSWORD */}

          <div className="input-group">

            <label>
              Password
            </label>

            <div className="input-wrapper">

              <span className="input-icon">
                🔒
              </span>

              <input
                type={
                  showPassword
                    ? "text"
                    : "password"
                }
                placeholder="Enter your password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setMessage("");
                }}
                onKeyDown={handleKeyDown}
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() =>
                  setShowPassword(!showPassword)
                }
                aria-label={
                  showPassword
                    ? "Hide password"
                    : "Show password"
                }
              >
                {showPassword
                  ? "👁️"
                  : "👁️‍🗨️"}
              </button>

            </div>

          </div>

          {/* ERROR */}

          {message && (
            <div className="login-error">
              ⚠ {message}
            </div>
          )}

          {/* LOGIN BUTTON */}

          <button
            type="button"
            className="login-button"
            onClick={handleLogin}
          >
            <span>
              Sign In
            </span>

            <span className="button-arrow">
              →
            </span>
          </button>

          {/* FOOTER */}

          <div className="login-footer">

            <span>
              © 2026 KIBO Language School
            </span>

            <span>
              Japan Job Management System
            </span>

          </div>

        </div>

      </div>

    </div>
  );
}

export default Login;