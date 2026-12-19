import {
  User,
  Mail,
  Keyboard,
  Gauge,
  CalendarDays,
  ArrowLeft,
  Settings,
} from "lucide-react";
import type { UserProfile } from "../../services/auth";
import "./profile.css";

export default function ProfilePage({
  profile,
  onBack,
  onSettings,
}: {
  profile: UserProfile;
  onBack?: () => void;
  onSettings?: () => void;
}) {
  return (
    <div className="profile-page">
      <div className="profile-header">
        <div>
          <span className="profile-eyebrow">
            <User size={15} /> YOUR ACCOUNT
          </span>
          <h1>My Profile</h1>
          <p>Your personal Keypath learning identity.</p>
        </div>

        <button className="profile-back" onClick={onBack}>
          <ArrowLeft size={16} /> Dashboard
        </button>
      </div>

      <section className="profile-card">
        <div className="profile-avatar">
          {(profile.display_name || profile.username || "S")
            .charAt(0)
            .toUpperCase()}
        </div>

        <div className="profile-identity">
          <h2>{profile.display_name || profile.username}</h2>
          <p>{profile.email}</p>
          <span className="profile-member">KEYPATH STUDENT</span>
        </div>

        <button
          className="profile-settings-button"
          onClick={onSettings}
        >
          <Settings size={16} /> Edit settings
        </button>
      </section>

      <section className="profile-details">
        <h2>Account information</h2>

        <div className="profile-detail-grid">
          <div className="profile-detail">
            <User size={19} />
            <div>
              <span>USERNAME</span>
              <strong>{profile.username}</strong>
            </div>
          </div>

          <div className="profile-detail">
            <Mail size={19} />
            <div>
              <span>EMAIL ADDRESS</span>
              <strong>{profile.email}</strong>
            </div>
          </div>

          <div className="profile-detail">
            <Keyboard size={19} />
            <div>
              <span>KEYBOARD LAYOUT</span>
              <strong>{profile.keyboard_layout}</strong>
            </div>
          </div>

          <div className="profile-detail">
            <Gauge size={19} />
            <div>
              <span>LEARNING DIFFICULTY</span>
              <strong>{profile.difficulty}</strong>
            </div>
          </div>

          <div className="profile-detail">
            <CalendarDays size={19} />
            <div>
              <span>INTERFACE LANGUAGE</span>
              <strong>{profile.language.toUpperCase()}</strong>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}