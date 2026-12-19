
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock3,
  LockKeyhole,
  RotateCcw,
  Trophy,
} from "lucide-react";
import { apiRequest } from "../../services/auth";
import "./learning.css";

type Lesson = {
  id: number;
  level: string;
  title: string;
  description: string;
  instructions: string;
  practice_text: string;
  estimated_minutes: number;
  order: number;
  is_completed: boolean;
};

export default function LearnPage({
  onBack,
}: {
  onBack?: () => void;
}) {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [level, setLevel] = useState("Beginner");
  const [levelLocked, setLevelLocked] = useState(false);
  const [selected, setSelected] = useState<Lesson | null>(null);
  const [typed, setTyped] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadLessons() {
    setLoading(true);
    setError("");

    try {
      const data = await apiRequest<Lesson[]>(
        `/curriculum/lessons/?level=${level}`,
        {},
        true
      );

      setLevelLocked(false);
      setLessons(data);

      setSelected(current => {
        if (!current) return null;
        return data.find(item => item.id === current.id) ?? null;
      });
    } catch (err) {
      setLessons([]);
      setLevelLocked(true);

      setError(
        err instanceof Error
          ? err.message
          : "Could not load lessons."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadLessons();
  }, [level]);

  const completedCount = lessons.filter(
    lesson => lesson.is_completed
  ).length;

  const accuracy = selected
    ? selected.practice_text.length
      ? (
          selected.practice_text
            .split("")
            .filter((char, index) => typed[index] === char)
            .length /
          selected.practice_text.length
        ) * 100
      : 0
    : 0;

  async function completeLesson() {
    if (!selected || saving) return;

    if (typed !== selected.practice_text) {
      setError("Please type the complete passage correctly before completing this lesson.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    try {
      await apiRequest(
        `/curriculum/lessons/${selected.id}/complete/`,
        {
          method: "POST",
          body: JSON.stringify({
            best_accuracy: Number(accuracy.toFixed(2)),
          }),
        },
        true
      );

      setMessage("Lesson completed successfully!");

      await loadLessons();

      setSelected(current =>
        current
          ? {
              ...current,
              is_completed: true,
            }
          : null
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not save lesson progress."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="learn-page">
        <p>Loading your lessons...</p>
      </div>
    );
  }

  return (
    <div className="learn-page">
      <div className="learn-header">
        <div>
          <div className="learn-eyebrow">
            <BookOpen size={15} /> YOUR LEARNING PATH
          </div>
          <h1>{selected ? selected.title : "Learn touch typing."}</h1>
          <p>
            {selected
              ? selected.description
              : "Build your typing skills one lesson at a time."}
          </p>
        </div>

        {selected ? (
          <button
            className="learn-back"
            onClick={() => {
              setSelected(null);
              setTyped("");
              setError("");
              setMessage("");
            }}
          >
            <ArrowLeft size={16} /> All lessons
          </button>
        ) : (
          <button className="learn-back" onClick={onBack}>
            <ArrowLeft size={16} /> Dashboard
          </button>
        )}
      </div>

        {!selected ? (
          <>
            <div className="learn-level-selector">
              <button
                className={level === "Beginner" ? "active" : ""}
                onClick={() => {
                  setLevel("Beginner");
                  setError("");
                  setMessage("");
                }}
              >
                Beginner
              </button>

              <button
                className={level === "Intermediate" ? "active" : ""}
                onClick={() => {
                  setLevel("Intermediate");
                  setError("");
                  setMessage("");
                }}
              >
                Intermediate
              </button>

              <button
                className={level === "Advanced" ? "active" : ""}
                onClick={() => {
                  setLevel("Advanced");
                  setError("");
                  setMessage("");
                }}
              >
                Advanced
              </button>
            </div>

            <div className="learn-progress-card">
            <div className="learn-progress-top">
              <div>
                  <span>{level.toUpperCase()} LEVEL</span>
                  <h2>{level} learning path</h2>
              </div>
              <Trophy size={25} />
            </div>

            <div className="learn-progress-numbers">
              <strong>{completedCount} / {lessons.length}</strong>
              <span>lessons completed</span>
            </div>

            <div className="learn-progress-track">
              <div
                style={{
                  width: lessons.length
                    ? `${(completedCount / lessons.length) * 100}%`
                    : "0%",
                }}
              />
            </div>
          </div>

          {levelLocked ? (
            <div className="learn-progress-card">
              <LockKeyhole size={30} />
              <h2>{level} Level Locked</h2>
              <p>
                Complete all six lessons in the previous level
                to unlock this learning path.
              </p>
            </div>
          ) : (
            <>
              {error && <p className="learn-error">{error}</p>}

              <div className="lesson-list">
            {lessons.map((lesson, index) => {
  const unlocked =
    index === 0 || lessons[index - 1].is_completed;

  return (
  <button
    className={`learn-lesson-card ${!unlocked ? "lesson-locked" : ""}`}
    key={lesson.id}
    disabled={!unlocked}
    onClick={() => {
                  setSelected(lesson);
                  setTyped("");
                  setError("");
                  setMessage("");
                }}
              >
                <div className="learn-lesson-number">
                  {lesson.is_completed ? (
                    <CheckCircle2 size={22} />
                  ) : (
                    String(index + 1).padStart(2, "0")
                  )}
                </div>

                <div className="learn-lesson-copy">
                  <span>
                    LESSON {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3>{lesson.title}</h3>
                  <p>{lesson.description}</p>
                  <small>
                    <Clock3 size={13} />
                    {lesson.estimated_minutes} minutes
                  </small>
                </div>

                <div className="learn-lesson-status">
                  {lesson.is_completed ? (
                    <span className="lesson-completed">
                      Completed
                    </span>
                  ) : unlocked ? (
                    <span>Start lesson →</span>
                  ) : (
                    <span>
                      <LockKeyhole size={14} /> Locked
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
  </>
)}
        </>
      ) : (
        <div className="learn-workspace">
          <div className="learn-instructions">
            <span>LESSON INSTRUCTIONS</span>
            <p>{selected.instructions}</p>
          </div>

          <div className="learn-practice-card">
            <div className="learn-practice-heading">
              <div>
                <span>PRACTICE EXERCISE</span>
                <h2>Type the passage below</h2>
              </div>
              <Clock3 size={20} />
            </div>

            <div className="learn-passage">
              {selected.practice_text.split("").map((char, index) => (
                <span
                  key={index}
                  className={
                    index < typed.length
                      ? typed[index] === char
                        ? "learn-char-correct"
                        : "learn-char-error"
                      : index === typed.length
                        ? "learn-char-next"
                        : ""
                  }
                >
                  {char === " " ? "\u00A0" : char}
                </span>
              ))}
            </div>

            <textarea
              className="learn-input"
              value={typed}
              onChange={event => {
                setTyped(
                  event.target.value.slice(
                    0,
                    selected.practice_text.length
                  )
                );
                setError("");
                setMessage("");
              }}
              placeholder="Start typing the passage here..."
              spellCheck={false}
              autoCorrect="off"
              autoCapitalize="off"
              disabled={selected.is_completed}
            />

            <div className="learn-practice-stats">
              <span>
                {typed.length} / {selected.practice_text.length} characters
              </span>
              <span>Accuracy: {accuracy.toFixed(1)}%</span>
            </div>

            {error && <p className="learn-error">{error}</p>}
            {message && (
              <p className="learn-success">
                <CheckCircle2 size={16} /> {message}
              </p>
            )}

            {selected.is_completed ? (
              <div className="learn-success">
                <CheckCircle2 size={17} />
                You have already completed this lesson!
              </div>
            ) : (
              <button
                className="learn-complete-button"
                onClick={completeLesson}
                disabled={
                  saving ||
                  typed !== selected.practice_text
                }
              >
                {saving
                  ? "Saving progress..."
                  : "Complete lesson"}
                <CheckCircle2 size={17} />
              </button>
            )}

            <button
              className="learn-reset-button"
              onClick={() => {
                setTyped("");
                setError("");
                setMessage("");
              }}
              disabled={selected.is_completed}
            >
              <RotateCcw size={14} /> Reset practice
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
