import React, { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { GraduationCap, Eye, EyeOff } from "lucide-react";
import { useCampus } from "../store";
import { imageFor, roles } from "../data";
import { Field, Alert, Photo } from "../components";
export default function Auth({ register = false }) {
  const { user, signIn, createStudent, demoAccounts } = useCampus();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [show, setShow] = useState(false);
  const [email, setEmail] = useState(register ? "" : "alex.morgan@campus.edu");
  const [password, setPassword] = useState(register ? "" : "Campus123!");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/dashboard" replace />;
  async function submit(e) {
    e.preventDefault();
    setError("");
    const values = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    try {
      if (register) {
        if (values.password !== values.confirm)
          throw new Error("Passwords do not match.");
        if (values.password.length < 8)
          throw new Error("Password must be at least 8 characters.");
        if (values.kvkk !== "on")
          throw new Error("Please accept the KVKK privacy notice to continue.");
        await createStudent(values);
        setSuccess("Account created. Sign in with your email and password.");
      } else {
        await signIn(email, password);
        navigate("/dashboard");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="auth-page">
      <section className="auth-brand">
        <div className="brand">
          <GraduationCap size={30} />
          Campus Portal
        </div>
        <div>
          <p className="eyebrow">STUDENT CLUB & EVENT MANAGEMENT</p>
          <h1>
            Manage campus life
            <br />
            from one central hub.
          </h1>
          <p>
            Join student clubs, follow the academic and social event calendar,
            and find your community.
          </p>
          <Photo
            src={imageFor("login")}
            alt="University campus and student union illustration"
          />
        </div>
        <small>University Student Affairs & Campus Communities Office</small>
      </section>
      <main className="auth-content">
        <div className="auth-form">
          <p className="eyebrow">YOUR CAMPUS. YOUR COMMUNITY.</p>
          <h1>{register ? "Create your account" : "Welcome Back"}</h1>
          <p>
            {register
              ? "Join Campus Hub as a student."
              : "Enter your credentials to access your club and event account."}
          </p>
          <div className="preview-note">
            Connected to the ClubLink server. Accounts and data are stored in
            the backend database.
          </div>
          <Alert>{error}</Alert>
          {success ? (
            <div className="alert success">
              {success}
              <Link to="/login">Sign In</Link>
            </div>
          ) : (
            <form onSubmit={submit}>
              {register && (
                <Field
                  name="name"
                  label="Full Name"
                  required
                  autoComplete="name"
                />
              )}
              <Field
                name="email"
                label="Email Address"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              {register && (
                <div className="form-grid">
                  <Field name="department" label="Department" required />
                  <Field
                    name="year"
                    label="Year of Study"
                    type="number"
                    min="1"
                    max="8"
                    required
                  />
                </div>
              )}
              <div className="password-field">
                <Field
                  name="password"
                  label="Password"
                  type={show ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={register ? "new-password" : "current-password"}
                />
                <button
                  type="button"
                  className="icon-button"
                  aria-label={show ? "Hide password" : "Show password"}
                  onClick={() => setShow(!show)}
                >
                  {show ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
              {register && (
                <Field
                  name="confirm"
                  label="Confirm Password"
                  type="password"
                  required
                  autoComplete="new-password"
                />
              )}
              {register && (
                <label className="consent">
                  <input type="checkbox" name="kvkk" required /> I have read
                  and accept the KVKK privacy notice. My name, e-mail and study
                  details are processed only to manage club memberships and
                  event registrations.
                </label>
              )}
              <button className="button full" type="submit" disabled={busy}>
                {busy
                  ? "Please wait…"
                  : register
                    ? "Create Account"
                    : "Sign In"}
              </button>
            </form>
          )}
          <p className="auth-switch">
            {register ? "Already have an account?" : "Don’t have an account?"}{" "}
            <Link to={register ? "/login" : "/register"}>
              {register ? "Sign In" : "Create Account"}
            </Link>
          </p>
          {!register && (
            <div className="demo-accounts">
              <h3>Try a demo account</h3>
              <p>
                All demo accounts use <code>Campus123!</code>
              </p>
              {demoAccounts.slice(0, 3).map((a) => (
                <button
                  key={a.id}
                  onClick={() => {
                    setEmail(a.email);
                    setPassword("Campus123!");
                    setError("");
                  }}
                >
                  <strong>{roles[a.role]}</strong>
                  <span>{a.email}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
