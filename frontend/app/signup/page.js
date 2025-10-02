"use client";
import Link from "next/link";
import { useAuth } from "../hooks/useAuth";
import "../auth.css";

export default function SignupPage() {
  const {
    formData,
    showPassword,
    errors,
    isSubmitting,
    updateField,
    togglePasswordVisibility,
    submitForm
  } = useAuth("signup");

  const handleSubmit = async (e) => {
    e.preventDefault();
    await submitForm();
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <form className="auth-form" onSubmit={handleSubmit}>
          <h2>Sign Up</h2>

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
            type="email"
            placeholder="Email"
            className="input"
            value={formData.email}
            onChange={(e) => updateField('email', e.target.value)}
            disabled={isSubmitting}
          />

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
                <img src="/images/noeye.png" width="15" alt="Hide password" />
              ) : (
                <img src="/images/eye.png" width="15" alt="Show password" />
              )}
            </button>
          </div>

          <div className="auth-switch">
            <button type="submit" className="button" disabled={isSubmitting}>
              {isSubmitting ? 'Signing Up...' : 'Sign Up'}
            </button>
            <span>or</span>
            <Link href="/login" className="button">
              Log In
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}