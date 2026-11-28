// The live counts of the portal's queues, worked out from the same facts the queues and the pandit
// pages use (src/admin/facts.ts), so the side list, the dashboard tiles and the pages always agree
// and go down as items are decided.
import { useMock, getState, setScratch, type MockState } from "../mock/store";
import { openRecordings, openCases, openChanges, waitingApps } from "./facts";
import { expertQueue } from "./manage/data";

/** Mark one change request as done (the other queues store their decisions as facts). */
export function markDone(key: "work.chDone", id: string) {
  const cur = (getState().scratch[key] as string[] | undefined) ?? [];
  if (!cur.includes(id)) setScratch(key, [...cur, id]);
}

export interface Counts { listening: number; "identity-checks": number; "change-requests": number; expert: number; applications: number }

export function countsFrom(s: MockState): Counts {
  return {
    listening: openRecordings(s, false).length + openRecordings(s, true).length,
    "identity-checks": openCases(s).length,
    "change-requests": openChanges(s).length,
    expert: expertQueue(s.scratch).length,
    applications: waitingApps(s).length,
  };
}

export function useCounts(): Counts {
  return countsFrom(useMock());
}
