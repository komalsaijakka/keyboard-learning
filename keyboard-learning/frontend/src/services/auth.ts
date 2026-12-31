const API_BASE =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000/api/v1";

export type Tokens = { access: string; refresh: string };

export type UserProfile = {
  email: string;
  username: string;
  display_name: string;
  keyboard_layout: string;
  language: string;
  difficulty: string;
  theme: string;
};

const ACCESS_KEY = "keypath_access";
const REFRESH_KEY = "keypath_refresh";

// sessionStorage limits persistence to the current browser tab.
// For production, prefer Secure, HttpOnly, SameSite cookies for refresh tokens.
export const tokenStore = {
  getAccess: () => sessionStorage.getItem(ACCESS_KEY),
  getRefresh: () => sessionStorage.getItem(REFRESH_KEY),
  set: (tokens: Tokens) => {
    sessionStorage.setItem(ACCESS_KEY, tokens.access);
    sessionStorage.setItem(REFRESH_KEY, tokens.refresh);
  },
  clear: () => {
    sessionStorage.removeItem(ACCESS_KEY);
    sessionStorage.removeItem(REFRESH_KEY);
  },
};

async function readError(response: Response): Promise<string> {
  let data: unknown;
  try {
    data = await response.json();
  } catch {
    return `Request failed (${response.status}).`;
  }
  if (data && typeof data === "object") {
    const entries = Object.entries(data as Record<string, unknown>);
    return entries
      .map(([key, value]) => {
        const message = Array.isArray(value) ? value.join(" ") : String(value);
        return `${key}: ${message}`;
      })
      .join(" ");
  }
  return `Request failed (${response.status}).`;
}

async function refreshAccessToken(): Promise<string | null> {
  const refresh = tokenStore.getRefresh();
  if (!refresh) return null;

  const response = await fetch(`${API_BASE}/auth/refresh/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh }),
  });

  if (!response.ok) {
    tokenStore.clear();
    return null;
  }

  const data = (await response.json()) as { access: string; refresh?: string };
  const next = { access: data.access, refresh: data.refresh ?? refresh };
  tokenStore.set(next);
  return next.access;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  authenticated = false
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }

  if (authenticated) {
    const access = tokenStore.getAccess();
    if (access) headers.set("Authorization", `Bearer ${access}`);
  }

  let response = await fetch(`${API_BASE}${path}`, { ...options, headers });

  if (response.status === 401 && authenticated) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      headers.set("Authorization", `Bearer ${refreshed}`);
      response = await fetch(`${API_BASE}${path}`, { ...options, headers });
    }
  }

  if (!response.ok) {
    throw new Error(await readError(response));
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export async function apiDownload(
  path: string
): Promise<Blob> {
  const headers = new Headers();

  const access = tokenStore.getAccess();

  if (access) {
    headers.set("Authorization", `Bearer ${access}`);
  }

  let response = await fetch(`${API_BASE}${path}`, {
    method: "GET",
    headers,
  });

  if (response.status === 401) {
    const refreshed = await refreshAccessToken();

    if (refreshed) {
      headers.set("Authorization", `Bearer ${refreshed}`);

      response = await fetch(`${API_BASE}${path}`, {
        method: "GET",
        headers,
      });
    }
  }

  if (!response.ok) {
    throw new Error(await readError(response));
  }

  return response.blob();
}

export async function registerAccount(input: {
  username: string;
  email: string;
  password: string;
}) {
  return apiRequest<{ id: string; username: string; email: string }>(
    "/auth/register/",
    { method: "POST", body: JSON.stringify(input) }
  );
}

export async function loginAccount(email: string, password: string) {
  const tokens = await apiRequest<Tokens>("/auth/login/", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  tokenStore.set(tokens);
  return tokens;
}

export async function getProfile() {
  return apiRequest<UserProfile>("/profile/", {}, true);
}

export function logout() {
  tokenStore.clear();
}

export type KeyPerformanceInput = {
  key: string;
  total_attempts: number;
  correct_attempts: number;
  errors: number;
};

export type TypingSessionInput = {
  duration_seconds: number;
  gross_wpm: number;
  net_wpm: number;
  accuracy: number;
  errors: number;
  correct_chars: number;
  total_chars: number;
  key_performance?: KeyPerformanceInput[];
};

export async function saveTypingSession(
  input: TypingSessionInput
): Promise<{ id: string }> {
  return apiRequest("/typing/sessions/", {
    method: "POST",
    body: JSON.stringify(input),
  }, true);
}

export interface GameResult {
  id: string;
  game_type: "word_rush" | "accuracy" | "time_attack";
  player_name: string;
  score: number;
  wpm: number;
  accuracy: number;
  duration_seconds: number;
  played_at: string;
}

export async function saveGameResult(
  result: Omit<GameResult, "id" | "played_at" | "player_name">
): Promise<GameResult> {
  return apiRequest("/games/results/", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(result),
  }, true);
}

export async function getGameResults(): Promise<GameResult[]> {
  return apiRequest("/games/results/", {}, true);
}

export async function getGameLeaderboard(
  gameType?: string
): Promise<GameResult[]> {
  const query = gameType
    ? `?game_type=${encodeURIComponent(gameType)}`
    : "";

  return apiRequest(
    `/games/leaderboard/${query}`,
    {},
    true
  );
}

export interface TypingPrediction {
  predicted_wpm: number | null;
  status: string;
  message: string;
}

export async function getTypingPrediction(): Promise<TypingPrediction> {
  return apiRequest("/ai/typing-prediction/", {}, true);
}

export interface TypingPerformanceReview {
  session_id: string;
  net_wpm: number;
  accuracy: number;
  errors: number;
  feedback: string;
  speed_feedback: string;
  detailed_analysis?: {
    total_sessions: number;
    weak_keys: {
      key: string;
      attempts: number;
      errors: number;
      error_rate: number;
    }[];
    key_improvement: {
      key: string;
      previous_error_rate: number;
      recent_error_rate: number;
      change: number;
      status: "improving" | "worsening" | "stable";
    }[];
    recommendations: string[];
  };
}

export async function getTypingPerformanceReview(
  sessionId: string,
  detailed = false
): Promise<TypingPerformanceReview> {
  const query = detailed ? "?detailed=true" : "";

  return apiRequest(
    `/ai/performance-review/${sessionId}/${query}`,
    {},
    true
  );
}