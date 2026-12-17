import { useCallback, useEffect, useState } from "react";
import { pullKeys, pushKey } from "@/lib/cloud-progress";
import { useAuth } from "@/hooks/use-auth";
import { B2_CORE_REVISION, type B2CoreMission } from "./b2CoreMissions";

const SCOPED_KEY_PREFIX = `sayup_b2_core_progress:${B2_CORE_REVISION}:v1`;
const B2_CORE_PROGRESS_EVENT = "sayup:b2-core-progress-write";

export type B2CoreProgressKind = "move" | "transfer" | "closure" | "complete";

export function b2CoreCloudPrefix() {
  return `b2-core:${B2_CORE_REVISION}:`;
}

export function b2CoreItemKey(
  missionId: string,
  kind: B2CoreProgressKind,
  moveId?: string,
): string {
  if (kind === "move") {
    if (!moveId) throw new Error("move progress requires moveId");
    return `${missionId}:move:${moveId}`;
  }
  return `${missionId}:${kind}`;
}

export function b2CoreScopeKey(userId: string | null) {
  const owner = userId === null ? "guest" : `user:${encodeURIComponent(userId)}`;
  return `${SCOPED_KEY_PREFIX}:${owner}`;
}

export function readB2CoreItems(userId: string | null): string[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(b2CoreScopeKey(userId)) || "[]");
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

function writeB2CoreItems(userId: string | null, items: string[]) {
  const scopeKey = b2CoreScopeKey(userId);
  localStorage.setItem(scopeKey, JSON.stringify([...new Set(items)]));
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(B2_CORE_PROGRESS_EVENT, { detail: { scopeKey } }));
  }
}

export function markB2CoreItem(
  missionId: string,
  kind: B2CoreProgressKind,
  moveId: string | undefined,
  userId: string | null,
) {
  const itemKey = b2CoreItemKey(missionId, kind, moveId);
  const current = readB2CoreItems(userId);
  if (!current.includes(itemKey)) writeB2CoreItems(userId, [...current, itemKey]);
  if (userId !== null) void pushKey(`${b2CoreCloudPrefix()}${itemKey}`, userId).catch(() => {});
}

export function b2MissionMissingItems(mission: B2CoreMission, items: string[]): string[] {
  const required = [
    ...mission.moves.map((move) => b2CoreItemKey(mission.id, "move", move.id)),
    b2CoreItemKey(mission.id, "transfer", undefined),
    b2CoreItemKey(mission.id, "closure", undefined),
  ];
  return required.filter((item) => !items.includes(item));
}

export function isB2MissionComplete(mission: B2CoreMission, items: string[]): boolean {
  return b2MissionMissingItems(mission, items).length === 0;
}

export function markB2CoreCompleteIfReady(mission: B2CoreMission, userId: string | null): boolean {
  const items = readB2CoreItems(userId);
  if (b2MissionMissingItems(mission, items).length > 0) return false;
  markB2CoreItem(mission.id, "complete", undefined, userId);
  return true;
}

export async function syncB2CoreItems(userId: string | null): Promise<string[]> {
  if (userId === null) return readB2CoreItems(null);
  const prefix = b2CoreCloudPrefix();
  let cloud: string[] | null;
  try {
    cloud = await pullKeys(prefix, userId);
  } catch {
    return readB2CoreItems(userId);
  }
  if (!cloud) return readB2CoreItems(userId);
  const local = readB2CoreItems(userId);
  for (const item of local) {
    if (!cloud.includes(item)) {
      await pushKey(`${prefix}${item}`, userId).catch(() => undefined);
    }
  }
  const merged = [...new Set([...cloud, ...local])];
  writeB2CoreItems(userId, merged);
  return merged;
}

export function useB2CoreProgress() {
  const { user, ready, error, retry } = useAuth();
  const userId = user?.id ?? null;
  const scopeKey = b2CoreScopeKey(userId);
  const [state, setState] = useState<{ scopeKey: string; items: string[] }>({
    scopeKey: "",
    items: [],
  });

  useEffect(() => {
    if (!ready) return;
    let active = true;
    setState({ scopeKey, items: readB2CoreItems(userId) });
    void syncB2CoreItems(userId)
      .then((items) => {
        if (active) setState({ scopeKey, items });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [ready, scopeKey, userId]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const refresh = (event: Event) => {
      const detail = (event as CustomEvent<{ scopeKey?: string }>).detail;
      if (detail?.scopeKey && detail.scopeKey !== scopeKey) return;
      setState({ scopeKey, items: readB2CoreItems(userId) });
    };
    window.addEventListener(B2_CORE_PROGRESS_EVENT, refresh);
    return () => window.removeEventListener(B2_CORE_PROGRESS_EVENT, refresh);
  }, [scopeKey, userId]);

  const items = state.scopeKey === scopeKey ? state.items : ready ? readB2CoreItems(userId) : [];
  const markItem = useCallback(
    (missionId: string, kind: B2CoreProgressKind, moveId?: string) => {
      const itemKey = b2CoreItemKey(missionId, kind, moveId);
      markB2CoreItem(missionId, kind, moveId, userId);
      setState((current) => {
        const base = current.scopeKey === scopeKey ? current.items : readB2CoreItems(userId);
        if (base.includes(itemKey)) return { scopeKey, items: base };
        return { scopeKey, items: [...base, itemKey] };
      });
    },
    [scopeKey, userId],
  );

  return { ready, userId, items, markItem, authError: error, retryAuth: retry };
}
