// What the app keeps on the phone (data-model §2). Nothing here ever leaves the device (FR-027).

export type Progress = {
  pathId: "mandukya";
  /** Lesson IDs stay stable across content fixes; this records which build the progress met. */
  contentVersion: string;
  /** In Path order, with no gaps. */
  completed: { lessonId: string; at: string }[];
  /** Local date (YYYY-MM-DD) a lesson was last read; used by the reminder (FR-022). */
  lastReadOn?: string;
};

/** Newest first (FR-009, FR-010). */
export type Saved = { lessonId: string; savedAt: string }[];

export type JournalEntry = {
  /** Kept so v2 can add "ask" entries. */
  kind: "lesson";
  /** Creation time in ms. */
  id: number;
  /** At most one entry per lesson. */
  lessonId: string;
  /** Never empty: an empty reply saves nothing. */
  response: string;
  createdAt: string;
  /** Changes when the reply is edited from the lesson (FR-014). */
  updatedAt: string;
};

export type Settings = {
  reminder: { on: boolean; time?: string /* "HH:mm" */ };
  /** Set only if the phone's region is neither AU nor IN, or the person switches (FR-030). */
  supportRegion?: "AU" | "IN";
};

/** Every storage key and the value it holds. The `_v1` suffix lets a later format migrate. */
export type StorageSchema = {
  turiya_progress_v1: Progress;
  turiya_saved_v1: Saved;
  turiya_journal_v1: JournalEntry[];
  turiya_settings_v1: Settings;
};

export type StorageKey = keyof StorageSchema;
