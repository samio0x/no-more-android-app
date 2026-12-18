import type {
  RelapseLogItem,
  StreakRecordItem,
  TrackerState,
} from './streakEngine';
import {
  createInitialCoachState,
  emptyCoachUserInfo,
  normalizeTrainingArchetype,
  type CoachState,
} from './coachEngine';
import {
  toLocalDateKey,
  type DailyCheckIn,
} from './checkinEngine';
import {
  defaultReminderSettings,
  normalizeReminderTime,
  type ReminderSettings,
} from './reminders';

const STORAGE_KEY = 'nopmo_tracker_v4';
const LEGACY_STORAGE_KEY = 'nopmo_tracker_v3';
const COACH_STORAGE_KEY = 'nopmo_coach_v3';

export interface LocalStorePayload {
  tracker: TrackerState;
  streaks: StreakRecordItem[];
  logs: RelapseLogItem[];
  checkIns: DailyCheckIn[];
  reminders: ReminderSettings;
  theme: 'dark' | 'light';
}

export function buildSeedStore(nowMs: number = Date.now()): LocalStorePayload {
  const HOUR = 3_600_000;
  const DAY = 24 * HOUR;

  const tracker: TrackerState = {
    currentStreakStartMs: nowMs - (25 * DAY + 7 * HOUR + 43 * 60_000 + 2_000),
    bestStreakHours: 25 * 24,
    totalRelapses: 2,
  };

  const streaks: StreakRecordItem[] = [
    {
      id: 'seed_streak_1',
      startedAtMs: nowMs - 44 * DAY,
      endedAtMs: nowMs - 26 * DAY,
      durationHours: 18 * 24,
      rankTitle: 'Advanced',
      trigger: 'Nightfall',
      createdAtMs: nowMs - 26 * DAY,
    },
    {
      id: 'seed_streak_2',
      startedAtMs: nowMs - 70 * DAY,
      endedAtMs: nowMs - 45 * DAY,
      durationHours: 25 * 24,
      rankTitle: 'Advanced',
      trigger: 'Late Night Scrolling',
      createdAtMs: nowMs - 45 * DAY,
    },
  ];

  const logs: RelapseLogItem[] = [
    {
      id: 'seed_log_1',
      trigger: 'Nightfall',
      note: 'Nightfall — woke up early and stayed off the phone.',
      streakDaysAtTime: 18,
      createdAtMs: nowMs - 26 * DAY,
    },
    {
      id: 'seed_log_2',
      trigger: 'Late Night Scrolling',
      note: 'Scrolled short-form feeds after midnight. Phone stays outside the bedroom now.',
      streakDaysAtTime: 25,
      createdAtMs: nowMs - 45 * DAY,
    },
  ];

  const yesterdayMs = nowMs - DAY;
  const twoDaysAgoMs = nowMs - 2 * DAY;
  const yesterdayKey = toLocalDateKey(yesterdayMs);
  const twoDaysAgoKey = toLocalDateKey(twoDaysAgoMs);

  const checkIns: DailyCheckIn[] = [
    {
      id: yesterdayKey,
      dateKey: yesterdayKey,
      urgeLevel: 2,
      mood: 'Locked In',
      workoutsDone: 4,
      workoutSeconds: 240,
      lessonDone: true,
      note: 'Stayed consistent with posture drills and phone docked early.',
      createdAtMs: yesterdayMs,
      updatedAtMs: yesterdayMs,
    },
    {
      id: twoDaysAgoKey,
      dateKey: twoDaysAgoKey,
      urgeLevel: 3,
      mood: 'Calm',
      workoutsDone: 3,
      workoutSeconds: 180,
      lessonDone: false,
      note: 'Mild evening restlessness cleared after squats & chin lifts.',
      createdAtMs: twoDaysAgoMs,
      updatedAtMs: twoDaysAgoMs,
    },
  ];

  return {
    tracker,
    streaks,
    logs,
    checkIns,
    reminders: defaultReminderSettings(),
    theme: 'dark',
  };
}

export function loadLocalStore(): LocalStorePayload {
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) {
      const seed = buildSeedStore();
      saveLocalStore(seed);
      return seed;
    }
    const parsed = JSON.parse(raw) as Partial<LocalStorePayload>;
    const seed = buildSeedStore();
    return {
      tracker: parsed.tracker ?? seed.tracker,
      streaks: Array.isArray(parsed.streaks) ? parsed.streaks : seed.streaks,
      logs: Array.isArray(parsed.logs) ? parsed.logs : seed.logs,
      checkIns: Array.isArray(parsed.checkIns)
        ? parsed.checkIns.map((c) => ({
            ...c,
            workoutSeconds: Math.max(0, Math.round(Number(c.workoutSeconds ?? 0))),
            lessonDone: Boolean(c.lessonDone),
          }))
        : seed.checkIns,
      reminders: parsed.reminders
        ? {
            enabled: Boolean(parsed.reminders.enabled),
            timeHHMM: normalizeReminderTime(parsed.reminders.timeHHMM ?? '21:30'),
            lastFiredDateKey: String(parsed.reminders.lastFiredDateKey ?? ''),
          }
        : seed.reminders,
      theme: parsed.theme === 'light' ? 'light' : 'dark',
    };
  } catch {
    return buildSeedStore();
  }
}

export function saveLocalStore(payload: LocalStorePayload): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore quota errors in restricted browsing modes
  }
}

export function loadCoachStore(): CoachState {
  try {
    const raw = window.localStorage.getItem(COACH_STORAGE_KEY);
    if (!raw) {
      const seed = createInitialCoachState();
      saveCoachStore(seed);
      return seed;
    }
    const parsed = JSON.parse(raw) as Partial<CoachState>;
    const seed = createInitialCoachState();
    const intakeComplete = Boolean(parsed.profile?.intakeComplete);
    const defaultInfo = emptyCoachUserInfo();
    const trainingStyle = normalizeTrainingArchetype(
      parsed.profile?.userInfo?.trainingStyle
    );
    return {
      profile: {
        intakeComplete,
        userInfo: {
          ...defaultInfo,
          ...(parsed.profile?.userInfo ?? {}),
          trainingStyle,
          workoutFocuses: Array.isArray(parsed.profile?.userInfo?.workoutFocuses)
            ? parsed.profile!.userInfo!.workoutFocuses
            : defaultInfo.workoutFocuses,
        },
        goal: typeof parsed.profile?.goal === 'string' ? parsed.profile.goal : '',
        knownFacts: Array.isArray(parsed.profile?.knownFacts)
          ? parsed.profile.knownFacts
          : [],
        photoInsights: Array.isArray(parsed.profile?.photoInsights)
          ? parsed.profile.photoInsights
          : [],
        startedAtMs:
          typeof parsed.profile?.startedAtMs === 'number'
            ? parsed.profile.startedAtMs
            : seed.profile.startedAtMs,
      },
      missions:
        intakeComplete && Array.isArray(parsed.missions) ? parsed.missions : [],
      workouts:
        intakeComplete && Array.isArray(parsed.workouts) ? parsed.workouts : [],
      lesson:
        intakeComplete && parsed.lesson && parsed.lesson.title
          ? {
              ...parsed.lesson,
              archetype: normalizeTrainingArchetype(parsed.lesson.archetype),
              xpReward: Number(parsed.lesson.xpReward || 50),
              completed: Boolean(parsed.lesson.completed),
            }
          : undefined,
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
      lastRoutineDateKey:
        typeof parsed.lastRoutineDateKey === 'string'
          ? parsed.lastRoutineDateKey
          : seed.lastRoutineDateKey,
    };
  } catch {
    return createInitialCoachState();
  }
}

export function saveCoachStore(state: CoachState): void {
  try {
    window.localStorage.setItem(COACH_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}
