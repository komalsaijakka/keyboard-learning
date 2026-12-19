import { useEffect, useState } from "react";
import {
  Settings,
  User,
  Keyboard,
  Globe,
  Gauge,
  Palette,
  Save,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";
import { apiRequest, type UserProfile } from "../../services/auth";
import "./settings.css";

export default function SettingsPage({
  onBack,
  onProfileUpdate,
}: {
  onBack?: () => void;
  onProfileUpdate?: (profile: UserProfile) => void;
}) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        const data = await apiRequest<UserProfile>(
          "/profile/",
          {},
          true
        );
        setProfile(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Could not load settings."
        );
      } finally {
        setLoading(false);
      }
    }

    void loadProfile();
  }, []);

  function updateField<K extends keyof UserProfile>(
    key: K,
    value: UserProfile[K]
  ) {
    setProfile(current =>
      current ? { ...current, [key]: value } : current
    );
    setMessage("");
  }

  async function saveSettings() {
    if (!profile || saving) return;

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const updated = await apiRequest<UserProfile>(
        "/profile/",
        {
          method: "PATCH",
          body: JSON.stringify({
            display_name: profile.display_name,
            keyboard_layout: profile.keyboard_layout,
            language: profile.language,
            difficulty: profile.difficulty,
            theme: profile.theme,
          }),
        },
        true
      );

      setProfile(updated);
      onProfileUpdate?.(updated);
      setMessage("Your settings have been saved!");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save settings."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="settings-page">Loading settings...</div>;
  }

  if (!profile) {
    return (
      <div className="settings-page">
        <p className="settings-error">{error || "Profile unavailable."}</p>
      </div>
    );
  }

  return (
    <div className="settings-page">
      <div className="settings-header">
        <div>
          <span className="settings-eyebrow">
            <Settings size={15} /> PERSONALIZE YOUR SPACE
          </span>
          <h1>Settings</h1>
          <p>Make Keypath feel comfortable for your learning style.</p>
        </div>

        <button className="settings-back" onClick={onBack}>
          <ArrowLeft size={16} /> Dashboard
        </button>
      </div>

      <div className="settings-section">
        <div className="settings-section-heading">
          <User size={19} />
          <div>
            <h2>Profile information</h2>
            <p>Manage your personal details.</p>
          </div>
        </div>

        <label>
          Email address
          <input value={profile.email} disabled />
        </label>

        <label>
          Username
          <input value={profile.username} disabled />
        </label>

        <label>
          Display name
          <input
            value={profile.display_name}
            onChange={e => updateField("display_name", e.target.value)}
            placeholder="Enter your display name"
          />
        </label>
      </div>

      <div className="settings-section">
        <div className="settings-section-heading">
          <Keyboard size={19} />
          <div>
            <h2>Typing preferences</h2>
            <p>Configure your keyboard and learning level.</p>
          </div>
        </div>

        <label>
          Keyboard layout
          <select
            value={profile.keyboard_layout}
            onChange={e => updateField("keyboard_layout", e.target.value)}
          >
            {["QWERTY", "Dvorak", "Colemak", "QWERTZ", "AZERTY"].map(
              layout => (
                <option key={layout} value={layout}>
                  {layout}
                </option>
              )
            )}
          </select>
        </label>

        <label>
          Difficulty
          <select
            value={profile.difficulty}
            onChange={e => updateField("difficulty", e.target.value)}
          >
            {["Beginner", "Intermediate", "Advanced"].map(level => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="settings-section">
        <div className="settings-section-heading">
          <Globe size={19} />
          <div>
            <h2>Language</h2>
            <p>Choose your preferred language.</p>
          </div>
        </div>

        <label>
          Interface language
          <select
            value={profile.language}
            onChange={e => updateField("language", e.target.value)}
          >
            <option value="en">English</option>
          </select>
        </label>
      </div>

      <div className="settings-section">
        <div className="settings-section-heading">
          <Palette size={19} />
          <div>
            <h2>Appearance</h2>
            <p>Choose how Keypath looks.</p>
          </div>
        </div>

        <label>
          Theme
          <select
            value={profile.theme}
            onChange={e => updateField("theme", e.target.value)}
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
            <option value="system">System</option>
          </select>
        </label>
      </div>

      {error && <p className="settings-error">{error}</p>}

      {message && (
        <p className="settings-success">
          <CheckCircle2 size={16} /> {message}
        </p>
      )}

      <button
        className="settings-save"
        onClick={saveSettings}
        disabled={saving}
      >
        <Save size={17} />
        {saving ? "Saving..." : "Save settings"}
      </button>
    </div>
  );
}