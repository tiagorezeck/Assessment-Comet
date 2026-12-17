import { UserRole } from '../../../types/auth';
import { readStoreItem, writeStoreItem } from '../../auth/demoSessionStore';

export interface IanAvatarPosition {
  x: number;
  y: number;
}

export interface IanAvatarPreferences {
  position?: IanAvatarPosition;
  minimized: boolean;
  mutedContextual: boolean;
  dismissedPrompts: Record<string, number>; // promptId -> timestamp ms
  seenAreaIntros: Record<string, number>; // areaKey -> timestamp ms
  lastAutoBubbleAt: number;
}

const PREFS_KEY_PREFIX = 'comet_ian_avatar_prefs_v1:';

const DEFAULT_PREFS: IanAvatarPreferences = {
  minimized: false,
  mutedContextual: false,
  dismissedPrompts: {},
  seenAreaIntros: {},
  lastAutoBubbleAt: 0,
};

function getPrefsKey(userId: string, role: UserRole): string {
  return `${PREFS_KEY_PREFIX}${role}:${userId || 'anon'}`;
}

export function loadIanAvatarPreferences(
  userId: string,
  role: UserRole
): IanAvatarPreferences {
  try {
    const raw = readStoreItem(getPrefsKey(userId, role));
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<IanAvatarPreferences>;
      return {
        position:
          parsed.position &&
          typeof parsed.position.x === 'number' &&
          typeof parsed.position.y === 'number'
            ? parsed.position
            : undefined,
        minimized: Boolean(parsed.minimized),
        mutedContextual: Boolean(parsed.mutedContextual),
        dismissedPrompts:
          parsed.dismissedPrompts && typeof parsed.dismissedPrompts === 'object'
            ? parsed.dismissedPrompts
            : {},
        seenAreaIntros:
          parsed.seenAreaIntros && typeof parsed.seenAreaIntros === 'object'
            ? parsed.seenAreaIntros
            : {},
        lastAutoBubbleAt:
          typeof parsed.lastAutoBubbleAt === 'number' ? parsed.lastAutoBubbleAt : 0,
      };
    }
  } catch {
    // ignore parse failures
  }
  return { ...DEFAULT_PREFS };
}

export function saveIanAvatarPreferences(
  userId: string,
  role: UserRole,
  prefs: IanAvatarPreferences
): void {
  try {
    writeStoreItem(getPrefsKey(userId, role), JSON.stringify(prefs));
  } catch {
    // ignore storage quota errors
  }
}

export function clampAvatarPosition(
  pos: IanAvatarPosition,
  avatarWidth: number,
  avatarHeight: number
): IanAvatarPosition {
  if (typeof window === 'undefined') return pos;
  const margin = 12;
  const maxX = Math.max(margin, window.innerWidth - avatarWidth - margin);
  const maxY = Math.max(margin, window.innerHeight - avatarHeight - margin);
  return {
    x: Math.min(maxX, Math.max(margin, Math.round(pos.x))),
    y: Math.min(maxY, Math.max(margin, Math.round(pos.y))),
  };
}

export function getDefaultAvatarPosition(
  avatarWidth: number,
  avatarHeight: number
): IanAvatarPosition {
  if (typeof window === 'undefined') {
    return { x: 24, y: 24 };
  }
  const marginRight = window.innerWidth < 640 ? 14 : 24;
  const marginBottom = window.innerWidth < 640 ? 16 : 24;
  return clampAvatarPosition(
    {
      x: window.innerWidth - avatarWidth - marginRight,
      y: window.innerHeight - avatarHeight - marginBottom,
    },
    avatarWidth,
    avatarHeight
  );
}
