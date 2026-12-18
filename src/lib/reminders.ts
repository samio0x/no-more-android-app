export interface ReminderSettings {
  enabled: boolean;
  timeHHMM: string; // 24h "HH:MM", e.g. "21:30"
  lastFiredDateKey: string;
}

export function defaultReminderSettings(): ReminderSettings {
  return {
    enabled: false,
    timeHHMM: '21:30',
    lastFiredDateKey: '',
  };
}

export function normalizeReminderTime(input: string): string {
  const match = /^(\d{1,2}):(\d{2})$/.exec(input.trim());
  if (!match) return '21:30';
  const hh = Math.min(23, Math.max(0, Number(match[1])));
  const mm = Math.min(59, Math.max(0, Number(match[2])));
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export function shouldTriggerReminder(
  settings: ReminderSettings,
  nowMs: number,
  todayKey: string,
  checkedInToday: boolean
): boolean {
  if (!settings.enabled || checkedInToday) return false;
  if (settings.lastFiredDateKey === todayKey) return false;

  const normalized = normalizeReminderTime(settings.timeHHMM);
  const [hhStr, mmStr] = normalized.split(':');
  const targetMinutes = Number(hhStr) * 60 + Number(mmStr);

  const now = new Date(nowMs);
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  return currentMinutes >= targetMinutes;
}

export function formatReminderTimeLabel(timeHHMM: string): string {
  const normalized = normalizeReminderTime(timeHHMM);
  const [hhStr, mmStr] = normalized.split(':');
  const hh = Number(hhStr);
  const period = hh >= 12 ? 'PM' : 'AM';
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${h12}:${mmStr} ${period}`;
}
