import { useCallback, useEffect, useMemo, useState } from "react";

const AVATAR_CHANGE_EVENT = "study-organizer-avatar-change";

function avatarStorageKey(userId: string) {
  return `study-organizer-avatar:${userId}`;
}

export function useUserAvatar(userId?: string) {
  const storageKey = useMemo(() => userId ? avatarStorageKey(userId) : null, [userId]);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(() => {
    if (!storageKey) return null;
    return window.localStorage.getItem(storageKey);
  });

  useEffect(() => {
    setAvatarUrl(storageKey ? window.localStorage.getItem(storageKey) : null);

    const syncAvatar = () => {
      setAvatarUrl(storageKey ? window.localStorage.getItem(storageKey) : null);
    };

    window.addEventListener(AVATAR_CHANGE_EVENT, syncAvatar);
    return () => window.removeEventListener(AVATAR_CHANGE_EVENT, syncAvatar);
  }, [storageKey]);

  const updateAvatar = useCallback((nextAvatar: string | null) => {
    if (!storageKey) return;

    if (nextAvatar) window.localStorage.setItem(storageKey, nextAvatar);
    else window.localStorage.removeItem(storageKey);

    setAvatarUrl(nextAvatar);
    window.dispatchEvent(new Event(AVATAR_CHANGE_EVENT));
  }, [storageKey]);

  return { avatarUrl, updateAvatar };
}
