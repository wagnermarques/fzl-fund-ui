/**
 * WebRTC Types & Helpers for `@fzl/webcomponents-lit`
 */

export type FzlSignalingMode = 'broadcast' | 'manual' | 'websocket' | 'custom';

export type FzlSignalingMessageType =
  | 'offer'
  | 'answer'
  | 'candidate'
  | 'hangup'
  | 'peer-ready'
  | 'custom';

export interface FzlSignalingMessage {
  type: FzlSignalingMessageType;
  roomId?: string;
  senderId: string;
  targetId?: string;
  sdp?: RTCSessionDescriptionInit;
  candidate?: RTCIceCandidateInit;
  payload?: unknown;
  timestamp?: number;
}

export interface FzlSignalingAdapter {
  readonly kind: FzlSignalingMode;
  readonly connected: boolean;
  connect(roomId?: string): Promise<void>;
  disconnect(): Promise<void>;
  send(message: FzlSignalingMessage): Promise<void> | void;
  subscribe(handler: (msg: FzlSignalingMessage) => void): () => void;
}

export type FzlWebRtcConnectionState =
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'disconnected'
  | 'failed'
  | 'closed';

export interface FzlWebRtcChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: number;
  self: boolean;
}

export interface FzlWebRtcFileTransfer {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  progress: number;
  direction: 'incoming' | 'outgoing';
  completed: boolean;
  blob?: Blob;
  url?: string;
  timestamp: number;
}

export interface FzlMediaDeviceGroup {
  audioInputs: MediaDeviceInfo[];
  videoInputs: MediaDeviceInfo[];
  audioOutputs: MediaDeviceInfo[];
}

export interface FzlIceCheckResult {
  ok: boolean;
  candidatesCount: number;
  candidateTypes: string[];
  durationMs: number;
  error?: string;
}

export interface FzlWebRtcErrorInfo {
  name: string;
  message: string;
  phase: string;
}

export interface FzlManualSignalToken {
  v: number;
  role: 'offer' | 'answer';
  sdp: RTCSessionDescriptionInit;
  senderId?: string;
  roomId?: string;
}

export const DEFAULT_STUN_SERVER = 'stun:stun.l.google.com:19302';

/**
 * Converte configuração de servidores ICE (JSON array, lista separada por vírgulas ou `RTCIceServer[]`)
 * para `RTCIceServer[]`, garantindo ao menos o servidor STUN padrão quando vazio.
 */
export function parseIceServers(input?: string | RTCIceServer[]): RTCIceServer[] {
  if (Array.isArray(input)) {
    const valid = input.filter((item) => item && item.urls);
    return valid.length > 0 ? valid : [{ urls: DEFAULT_STUN_SERVER }];
  }
  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (!trimmed) return [{ urls: DEFAULT_STUN_SERVER }];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          const valid = parsed.filter((item): item is RTCIceServer => Boolean(item && item.urls));
          return valid.length > 0 ? valid : [{ urls: DEFAULT_STUN_SERVER }];
        }
      } catch {
        // Fallback para lista separada por vírgula.
      }
    }
    const urls = trimmed
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean);
    if (urls.length > 0) {
      return urls.map((url) => ({ urls: url }));
    }
  }
  return [{ urls: DEFAULT_STUN_SERVER }];
}

export function isRtcPeerConnectionSupported(): boolean {
  return typeof globalThis !== 'undefined' && typeof globalThis.RTCPeerConnection === 'function';
}

export function isWebRtcMediaSupported(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices) &&
    typeof navigator.mediaDevices.getUserMedia === 'function'
  );
}

export function isScreenShareSupported(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices) &&
    typeof navigator.mediaDevices.getDisplayMedia === 'function'
  );
}

export function generatePeerId(prefix = 'peer'): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${rand}`;
}
