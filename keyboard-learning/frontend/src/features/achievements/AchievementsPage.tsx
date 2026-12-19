import { useEffect, useState } from "react";
import {
  Award,
  Trophy,
  Medal,
  GraduationCap,
  Download,
  ArrowLeft,
} from "lucide-react";
import {
  apiRequest,
  apiDownload,
} from "../../services/auth";
import "./achievements.css";

type Achievement = {
  id: number;
  key: string;
  title: string;
  description: string;
  earned_at: string;
};

type Certificate = {
  certificate_id: string;
  student_name: string;
  issued_at: string;
};

export default function AchievementsPage({
  onBack,
}: {
  onBack?: () => void;
}) {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [certificate, setCertificate] = useState<Certificate | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadAchievements() {
      setLoading(true);
      setError("");

      try {
        const data = await apiRequest<Achievement[]>(
          "/curriculum/achievements/",
          {},
          true
        );

        setAchievements(data);

        try {
          const certificateData = await apiRequest<Certificate>(
            "/curriculum/certificate/",
            {},
            true
          );

          setCertificate(certificateData);
        } catch {
          setCertificate(null);
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Could not load achievements."
        );
      } finally {
        setLoading(false);
      }
    }

    void loadAchievements();
  }, []);

    async function downloadCertificate() {
      try {
        const blob = await apiDownload(
          "/curriculum/certificate/?download=pdf"
        );

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "keypath-certificate.pdf";
        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(url);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Could not download certificate."
        );
      }
    }

  if (loading) {
    return (
      <div className="achievements-page">
        <p>Loading achievements...</p>
      </div>
    );
  }

  return (
    <div className="achievements-page">
      <div className="achievements-header">
        <div>
          <span className="achievement-eyebrow">
            <Trophy size={15} /> YOUR MILESTONES
          </span>
          <h1>Achievements</h1>
          <p>Celebrate your typing progress and accomplishments.</p>
        </div>

        <button className="achievement-back" onClick={onBack}>
          <ArrowLeft size={16} /> Dashboard
        </button>
      </div>

      {error && <p className="achievement-error">{error}</p>}

      <div className="achievement-summary">
        <Trophy size={30} />
        <div>
          <strong>{achievements.length} / 5</strong>
          <span>Achievements earned</span>
        </div>
      </div>

      <div className="achievement-grid">
        {achievements.map((achievement) => (
          <div className="achievement-card" key={achievement.id}>
            <div className="achievement-icon">
              <Medal size={28} />
            </div>

            <div>
              <h3>{achievement.title}</h3>
              <p>{achievement.description}</p>
              <small>
                Earned {new Date(achievement.earned_at).toLocaleDateString()}
              </small>
            </div>

            <Award size={20} />
          </div>
        ))}
      </div>

      {achievements.length === 0 && !error && (
        <div className="achievement-empty">
          <GraduationCap size={35} />
          <h2>Your journey starts here!</h2>
          <p>Complete your first lesson to earn your first achievement.</p>
        </div>
      )}

      <div className="certificate-card">
        <div className="certificate-icon">
          <GraduationCap size={35} />
        </div>

        <div className="certificate-content">
          <span>CERTIFICATE OF COMPLETION</span>
          <h2>Keypath Typing Certificate</h2>

          {certificate ? (
            <>
              <p>Congratulations! You completed the full curriculum.</p>
              <p>
                Certificate ID: {certificate.certificate_id}
              </p>
              <p>
                Issued: {new Date(certificate.issued_at).toLocaleDateString()}
              </p>
            </>
          ) : (
            <p>
              Complete all 18 lessons to unlock your certificate.
            </p>
          )}
        </div>

        {certificate && (
          <button
            className="certificate-download-button"
            onClick={downloadCertificate}
          >
            <Download size={17} />
            Download PDF
          </button>
        )}
      </div>
    </div>
  );
}