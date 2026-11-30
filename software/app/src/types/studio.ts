import type { UnlistenFn } from "@tauri-apps/api/event";

import type { ArtifactInspection } from "../lib/bindings/ArtifactInspection";
import type { BoardSummary } from "../lib/bindings/BoardSummary";
import type { Device } from "../lib/bindings/Device";
import type { FlashOutcome } from "../lib/bindings/FlashOutcome";
import type { FlashProgress } from "../lib/bindings/FlashProgress";
import type { VolumeInfo } from "../lib/bindings/VolumeInfo";

export type LoadStatus = "idle" | "loading" | "ready" | "error";
export type FlashStatus = "idle" | "confirming" | "flashing" | "done" | "error";

export interface StudioStore {
  status: LoadStatus;
  devices: Device[];
  error: string | null;
  scan: () => Promise<void>;

  boards: BoardSummary[];
  boardsStatus: LoadStatus;
  boardsError: string | null;
  selectedBoard: BoardSummary | null;
  loadBoards: () => Promise<void>;
  selectBoard: (board: BoardSummary) => void;

  customBoards: BoardSummary[];
  customArtifacts: Record<string, ArtifactInspection>;
  addCustomBoard: (board: BoardSummary, artifact: ArtifactInspection | null) => void;

  volume: VolumeInfo | null;
  volumeStatus: LoadStatus;
  volumeError: string | null;
  detectVolume: () => Promise<void>;

  artifact: ArtifactInspection | null;
  artifactStatus: LoadStatus;
  artifactError: string | null;
  chooseArtifact: () => Promise<void>;
  clearArtifact: () => void;

  flashStatus: FlashStatus;
  progress: FlashProgress | null;
  outcome: FlashOutcome | null;
  flashError: string | null;
  cancelling: boolean;
  beginFlash: () => void;
  cancelConfirmation: () => void;
  confirmFlash: (confirmation: string) => Promise<void>;
  cancelFlash: () => Promise<void>;
  resetFlash: () => void;
  subscribeToProgress: () => Promise<UnlistenFn>;
}
