import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Activity, Award, BookOpen, BrainCircuit, ChartNoAxesCombined, ChevronRight, CircleHelp, Flame, Gamepad2, Gauge, Keyboard, LayoutDashboard, LogOut, Moon, Search, Settings, Sparkles, Sun, Trophy, Zap } from "lucide-react";
import AuthScreen from "./features/authentication/AuthScreen";
import TypingWorkspace from "./features/typing/TypingWorkspace";
import LearnPage from "./features/learning/LearnPage";
import AchievementsPage from "./features/achievements/AchievementsPage";
import SettingsPage from "./features/settings/SettingsPage";
import ProfilePage from "./features/profile/ProfilePage";
import WordRush from "./features/games/WordRush";
import AccuracyChallenge from "./features/games/AccuracyChallenge";
import TimeAttack from "./features/games/TimeAttack";
import GameHistory from "./features/games/GameHistory";
import GameStats from "./features/games/GameStats";
import GameLeaderboard from "./features/games/GameLeaderboard";
import TypingPrediction from "./features/ai/TypingPrediction";
import { User } from "lucide-react";
import {
  getProfile,
  logout,
  tokenStore,
  apiRequest,
  type UserProfile,
} from "./services/auth";

type TypingSession = {
  id: number;
  duration_seconds: number;
  gross_wpm: string;
  net_wpm: string;
  accuracy: string;
  errors: number;
  correct_chars: number;
  total_chars: number;
  created_at: string;
};

type TypingSummary = {
  total_sessions: number;
  average_wpm: number;
  best_wpm: number;
  average_accuracy: number;
  total_practice_seconds: number;
  recent_sessions: TypingSession[];
  wpm_trend: {
    date: string;
    net_wpm: number;
  }[];
};

const nav = [
  {label:"Overview",icon:LayoutDashboard,group:"Workspace"},{label:"Learn",icon:BookOpen,group:"Workspace"},
  {label:"Practice",icon:Keyboard,group:"Workspace"},{label:"Games",icon:Gamepad2,group:"Workspace"},
  {label:"AI Coach",icon:BrainCircuit,group:"Insights"},{label:"Analytics",icon:ChartNoAxesCombined,group:"Insights"},
  {label:"Leaderboards",icon:Trophy,group:"Insights"},
  {label:"Achievements",icon:Award,group:"Insights"}
];
export default function App(){
 const [active,setActive]=useState("Overview"),[dark,setDark]=useState(false),[profile,setProfile]=useState<UserProfile|null>(null),[checking,setChecking]=useState(true);
 const [game, setGame] = useState<
    "word" | "accuracy" | "time" | "history" | "stats" | "leaderboard"
  >("word");
 const [summary, setSummary] = useState<TypingSummary | null>(null);
 const [summaryLoading, setSummaryLoading] = useState(false);
 const [summaryError, setSummaryError] = useState("");
 const loadProfile=useCallback(async()=>{setProfile(await getProfile());},[]);
 useEffect(()=>{let alive=true;async function restore(){if(!tokenStore.getAccess()&&!tokenStore.getRefresh()){if(alive)setChecking(false);return;}try{const data=await getProfile();if(alive)setProfile(data);}catch{logout();if(alive)setProfile(null);}finally{if(alive)setChecking(false);}}void restore();return()=>{alive=false;};},[]);
 useEffect(() => {
  if (!profile) return;

  const savedTheme = profile.theme;

  const prefersDark =
    window.matchMedia("(prefers-color-scheme: dark)").matches;

  setDark(
    savedTheme === "dark" ||
    (savedTheme === "system" && prefersDark)
  );
}, [profile]);
 useEffect(() => {
  if (!profile) return;

  let alive = true;

  async function loadSummary() {
    setSummaryLoading(true);
    setSummaryError("");

    try {
      const data = await apiRequest<TypingSummary>(
        "/typing/summary/",
        {},
        true
      );

      if (alive) setSummary(data);
    } catch (error) {
      if (alive) {
        setSummaryError(
          error instanceof Error
            ? error.message
            : "Could not load progress."
        );
      }
    } finally {
      if (alive) setSummaryLoading(false);
    }
  }


  void loadSummary();

  return () => {
    alive = false;
  };
}, [profile]);
 if(checking)return <div className="auth-loading"><div className="auth-brand-mark"><Keyboard size={21}/></div><span>Preparing your learning space…</span></div>;
 if(!profile)return <AuthScreen onLogin={loadProfile}/>;
 function signOut(){logout();setProfile(null);setActive("Overview");}
 return <div className={dark?"app dark":"app"}>
  <aside className="sidebar"><div className="brand"><div className="brand-mark"><Keyboard size={21}/></div><div><strong>keypath</strong><span>THE ART OF TYPING</span></div></div>
   <div className="workspace-label">YOUR WORKSPACE</div>
   {["Workspace","Insights"].map(group=><div className="nav-group" key={group}><div className="nav-heading">{group}</div>{nav.filter(n=>n.group===group).map(item=>{const Icon=item.icon;return <button key={item.label} onClick={()=>setActive(item.label)} className={`nav-item ${active===item.label?"selected":""}`}><Icon size={18}/><span>{item.label}</span>{active===item.label&&<span className="active-dot"/>}</button>;})}</div>)}
   <div className="sidebar-bottom"><button
  className={`nav-item ${active === "Profile" ? "selected" : ""}`}
  onClick={() => setActive("Profile")}
>
  <User size={18} />
  <span>My Profile</span>
</button><button className="nav-item" onClick={()=>setActive("Settings")}><Settings size={18}/><span>Settings</span></button><div className="profile-mini"><div className="avatar">{(profile.display_name||profile.username||"L").charAt(0).toUpperCase()}</div><div className="profile-copy"><strong>{profile.display_name||profile.username}</strong><span>{profile.email}</span></div><button className="icon-button" aria-label="Sign out" onClick={signOut}><LogOut size={17}/></button></div></div>
  </aside>
  <main className="main"><header className="topbar"><div className="breadcrumb">Workspace <span>/</span> <strong>{active}</strong></div><div className="top-actions"><div className="search"><Search size={16}/><span>Search lessons</span><kbd>⌘ K</kbd></div><button
  className="icon-button"
  aria-label="Toggle theme"
  onClick={async () => {
    const nextDark = !dark;
    setDark(nextDark);

    if (!profile) return;

    try {
      const updated = await apiRequest<UserProfile>(
        "/profile/",
        {
          method: "PATCH",
          body: JSON.stringify({
            theme: nextDark ? "dark" : "light",
          }),
        },
        true
      );

      setProfile(updated);
    } catch {
      setDark(!nextDark);
    }
  }}
>
  {dark ? <Sun size={18} /> : <Moon size={18} />}
</button><button className="help-button" aria-label="Help"><CircleHelp size={17}/></button></div></header>
   {active === "Practice" ? (
  <TypingWorkspace onBack={() => setActive("Overview")} />
) : active === "Learn" ? (
  <LearnPage onBack={() => setActive("Overview")} />
) : active === "Achievements" ? (
  <AchievementsPage onBack={() => setActive("Overview")} />
) : active === "Profile" ? (
  <ProfilePage
    profile={profile}
    onBack={() => setActive("Overview")}
    onSettings={() => setActive("Settings")}
  />
) : active === "Settings" ? (
  <SettingsPage
    onBack={() => setActive("Overview")}
    onProfileUpdate={setProfile}
  />
) : active === "Games" ? (
  <div>
    <div className="games-selector">
      <button onClick={() => setGame("word")}>Word Rush</button>
      <button onClick={() => setGame("accuracy")}>Accuracy Challenge</button>
      <button onClick={() => setGame("time")}>Time Attack</button>
      <button onClick={() => setGame("stats")}>
        Game Statistics
      </button>
      <button onClick={() => setGame("leaderboard")}>
        Leaderboard
      </button>
      <button onClick={() => setGame("history")}>
        Game History
      </button>
    </div>

    {game === "word" ? (
      <WordRush />
    ) : game === "accuracy" ? (
      <AccuracyChallenge />
    ) : game === "time" ? (
      <TimeAttack />
    ) : game === "history" ? (
      <GameHistory />
    ) : game === "stats" ? (
      <GameStats />
    ) : (
      <GameLeaderboard />
    )}
  </div>
) : (
  <div className="content">
    <div className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-line"/> YOUR LEARNING SPACE</div><h1>{active==="Overview"?`Welcome back, ${profile.display_name||profile.username}.`:active}</h1><p className="subheading">Build a better rhythm, one keystroke at a time.</p></div><div className="date-pill">{new Intl.DateTimeFormat(undefined,{weekday:"long",month:"long",day:"numeric"}).format(new Date()).toUpperCase()}</div></div>
    <section className="stats-grid">
  <Stat
    icon={<Gauge size={18}/>}
    label="AVERAGE SPEED"
    value={summary ? summary.average_wpm.toFixed(1) : "—"}
    unit="WPM"
    note="Average net typing speed"
  />

  <Stat
    icon={<Activity size={18}/>}
    label="ACCURACY"
    value={summary ? summary.average_accuracy.toFixed(1) : "—"}
    unit="%"
    note="Average typing accuracy"
  />

  <Stat
    icon={<Flame size={18}/>}
    label="BEST SPEED"
    value={summary ? summary.best_wpm.toFixed(1) : "—"}
    unit="WPM"
    note={`${summary?.total_sessions ?? 0} completed sessions`}
  />

  <Stat
    icon={<Award size={18}/>}
    label="PRACTICE TIME"
    value={summary
      ? (summary.total_practice_seconds / 60).toFixed(0)
      : "—"}
    unit="min"
    note="Total recorded practice time"
  />
</section>
{summary && (
  <section className="progress-section">
    <div className="section-heading">
      <div>
        <h3>Your typing progress</h3>
        <p>Track your speed across completed sessions.</p>
      </div>
    </div>

    <div className="progress-grid">
      <div className="progress-card">
        <h3>WPM trend</h3>

        {summary.wpm_trend.length === 0 ? (
          <p>Complete a typing session to see your progress.</p>
        ) : (
          <div className="trend-chart">
            {summary.wpm_trend.map((item, index) => {
              const max = Math.max(
                ...summary.wpm_trend.map(x => x.net_wpm),
                1
              );

              return (
                <div className="trend-item" key={`${item.date}-${index}`}>
                  <strong>{item.net_wpm.toFixed(1)}</strong>
                  <div className="trend-track">
                    <div
                      className="trend-bar"
                      style={{ width: `${(item.net_wpm / max) * 100}%` }}
                    />
                  </div>
                  <span>
                    {new Date(item.date).toLocaleDateString()}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="progress-card">
        <h3>Recent sessions</h3>

        {summary.recent_sessions.length === 0 ? (
          <p>No typing sessions yet. Start practicing!</p>
        ) : (
          <div className="session-list">
            {summary.recent_sessions.map(session => (
              <div className="session-row" key={session.id}>
                <div>
                  <strong>{Number(session.net_wpm).toFixed(1)} WPM</strong>
                  <span>
                    {new Date(session.created_at).toLocaleString()}
                  </span>
                </div>

                <div className="session-result">
                  <strong>{Number(session.accuracy).toFixed(1)}%</strong>
                  <span>Accuracy</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  </section>
)}
{summaryLoading && <p>Loading your progress...</p>}
{summaryError && <p role="alert">Progress error: {summaryError}</p>}
    <section className="hero-card"><div className="hero-copy"><div className="hero-tag"><Sparkles size={14}/> YOUR NEXT CHAPTER</div><h2>Find your flow.<br/><em>Learn touch typing.</em></h2><p>Start with the foundations. We'll guide your fingers, help you build muscle memory, and celebrate every improvement.</p><button className="primary-button" onClick={()=>setActive("Practice")}>Try a typing practice <ChevronRight size={17}/></button><div className="hero-footnote"><span className="tiny-check">✓</span> Beginner friendly <span>·</span> 5–10 minutes a day</div></div><div className="keyboard-art" aria-hidden="true"><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-key main-key">A</div><div className="art-key key-f">F</div><div className="art-key key-j">J</div><div className="art-key key-k">K</div><div className="art-caption">HOME ROW <span>·</span> START HERE</div></div></section>
    <div className="section-heading"><div><h3>Your starting point</h3><p>A simple path to confident, effortless typing.</p></div><button className="text-button" onClick={()=>setActive("Practice")}>Start practicing <ChevronRight size={15}/></button></div>
    <section className="lower-grid"><div className="lesson-card"><div className="lesson-top"><span className="lesson-icon"><Keyboard size={19}/></span><span className="level">01 · BEGINNER</span></div><h3>Meet the home row</h3><p>Learn where your fingers rest and discover the anchor keys that make touch typing possible.</p><div className="lesson-meta"><span><Zap size={14}/> 5 min</span><span>8 keys</span><span>First lesson</span></div><button className="lesson-link" onClick={()=>setActive("Practice")}>Start practice <ChevronRight size={15}/></button></div><div className="goal-card"><div className="goal-head"><div><h3>Daily intention</h3><p>Small steps, lasting progress.</p></div><div className="goal-icon"><Trophy size={18}/></div></div><div className="goal-number">10 <span>minutes a day</span></div><div className="goal-track"><div/></div><div className="goal-bottom"><span>0 / 10 min completed</span><span>Let's begin</span></div><div className="quote"><span>“</span>Consistency is the quiet secret behind every skill.</div></div></section>
    <footer>KEYPATH <span>·</span> A more thoughtful way to learn typing <span className="footer-right">Signed in as {profile.email}</span></footer>
   </div>)}
  </main>
 </div>;
}
function Stat({icon,label,value,unit,note}:{icon:ReactNode;label:string;value:string;unit:string;note:string}){return <div className="stat-card"><div className="stat-top"><span>{label}</span><span className="stat-icon">{icon}</span></div><div className="stat-value">{value}<small>{unit}</small></div><div className="stat-note">{note}</div></div>;}
