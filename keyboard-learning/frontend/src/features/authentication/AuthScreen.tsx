import { FormEvent, useState } from "react";
import { ArrowRight, Eye, EyeOff, Keyboard, LockKeyhole, Mail, UserRound } from "lucide-react";
import { loginAccount, registerAccount } from "../../services/auth";

type Props = {
  initialMode?: "login" | "register";
  onLogin: () => Promise<void>;
};

export default function AuthScreen({ initialMode = "login", onLogin }: Props) {
  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  function switchMode(next: "login" | "register") {
    setMode(next);
    setError("");
    setNotice("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (mode === "register") {
      if (username.trim().length < 3) {
        setError("Choose a username with at least 3 characters.");
        return;
      }
      if (password.length < 8) {
        setError("Use a password with at least 8 characters.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Your passwords do not match.");
        return;
      }
    }

    setBusy(true);
    try {
      if (mode === "register") {
        await registerAccount({ username: username.trim(), email: email.trim(), password });
        setNotice("Your account is ready. Sign in with your new credentials.");
        setMode("login");
        setPassword("");
        setConfirmPassword("");
      } else {
        await loginAccount(email.trim(), password);
        await onLogin();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-story">
        <div className="auth-brand">
          <span className="auth-brand-mark"><Keyboard size={21} /></span>
          <span>keypath</span>
        </div>
        <div className="story-content">
          <div className="story-kicker">A MORE THOUGHTFUL WAY TO TYPE</div>
          <h1>Build a skill<br /><em>that stays with you.</em></h1>
          <p>Learn touch typing with clear guidance, purposeful practice, and progress you can actually feel.</p>
          <div className="story-keys" aria-hidden="true">
            {["A", "S", "D", "F", "J", "K", "L", ";"].map((key, index) =>
              <span className={index === 3 || index === 4 ? "key-accent" : ""} key={key}>{key}</span>
            )}
          </div>
          <div className="story-caption">START WITH THE HOME ROW. GROW FROM THERE.</div>
        </div>
        <div className="story-footer">KEYPATH <span>·</span> LEARN AT YOUR OWN RHYTHM</div>
      </section>

      <section className="auth-panel">
        <div className="auth-form-wrap">
          <div className="mobile-auth-brand"><Keyboard size={19}/> keypath</div>
          <div className="auth-eyebrow">{mode === "login" ? "WELCOME BACK" : "YOUR JOURNEY STARTS HERE"}</div>
          <h2>{mode === "login" ? "Sign in to Keypath" : "Create your account"}</h2>
          <p className="auth-subtitle">
            {mode === "login"
              ? "Pick up where you left off. Your next improvement is waiting."
              : "A few details, then you're ready to start learning."}
          </p>

          <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
            <button type="button" role="tab" aria-selected={mode === "login"} className={mode === "login" ? "active" : ""} onClick={() => switchMode("login")}>Sign in</button>
            <button type="button" role="tab" aria-selected={mode === "register"} className={mode === "register" ? "active" : ""} onClick={() => switchMode("register")}>Create account</button>
          </div>

          {error && <div className="auth-alert error" role="alert">{error}</div>}
          {notice && <div className="auth-alert success" role="status">{notice}</div>}

          <form onSubmit={handleSubmit} className="auth-form">
            {mode === "register" && (
              <label className="field">
                <span>Username</span>
                <div className="field-control"><UserRound size={17}/><input value={username} onChange={e => setUsername(e.target.value)} autoComplete="username" placeholder="Choose a username" required minLength={3}/></div>
              </label>
            )}
            <label className="field">
              <span>Email address</span>
              <div className="field-control"><Mail size={17}/><input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" required/></div>
            </label>
            <label className="field">
              <span>Password</span>
              <div className="field-control"><LockKeyhole size={17}/><input type={showPassword ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} autoComplete={mode === "login" ? "current-password" : "new-password"} placeholder="Enter your password" required/><button className="password-toggle" type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div>
            </label>
            {mode === "register" && (
              <label className="field">
                <span>Confirm password</span>
                <div className="field-control"><LockKeyhole size={17}/><input type={showPassword ? "text" : "password"} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} autoComplete="new-password" placeholder="Enter your password again" required/></div>
              </label>
            )}
            <button className="auth-submit" type="submit" disabled={busy}>
              {busy ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"}
              {!busy && <ArrowRight size={17}/>}
            </button>
          </form>
          <p className="auth-legal">By continuing, you agree to use Keypath respectfully and keep your account credentials secure.</p>
        </div>
        <div className="auth-panel-footer">© {new Date().getFullYear()} Keypath <span>·</span> A little practice goes a long way.</div>
      </section>
    </main>
  );
}
