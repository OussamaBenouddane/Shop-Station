"use client";
import Link from "next/link";
import { useAuth } from "../hooks/useAuth";
import "../auth.css";

export default function LoginPage() {
  const {
    formData,
    showPassword,
    errors,
    isSubmitting,
    updateField,
    togglePasswordVisibility,
    submitForm
  } = useAuth("login");

  const handleSubmit = async (e) => {
    e.preventDefault();
    await submitForm();
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <form className="auth-form" onSubmit={handleSubmit}>
          <h2>Log In</h2>

          {errors.length > 0 && (
            <div className="error-box">
              <ul>
                {errors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          <input
            type="text"
            placeholder="Username"
            className="input"
            value={formData.username}
            onChange={(e) => updateField('username', e.target.value)}
            disabled={isSubmitting}
          />

          <div className="password-wrapper">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              className="input"
              value={formData.password}
              onChange={(e) => updateField('password', e.target.value)}
              disabled={isSubmitting}
            />
            <button
              type="button"
              className="toggle-password"
              onClick={togglePasswordVisibility}
              disabled={isSubmitting}
            >
              {showPassword ? (
                <img 
                  src="/images/noeye.png" 
                  width="15" 
                  height="15"
                  alt="Hide password"
                />
              ) : (
                <img 
                  src="/images/eye.png" 
                  width="15" 
                  height="15"
                  alt="Show password"
                />
              )}
            </button>
          </div>

          <a href="/reset-password" className="forgot-password">
            Forgot Password?
          </a>

          <div className="auth-switch">
            <button type="submit" className="button" disabled={isSubmitting}>
              {isSubmitting ? 'Logging In...' : 'Log In'}
            </button>
            <span>or</span>
            <Link href="/signup" className="button">
              Sign Up
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}