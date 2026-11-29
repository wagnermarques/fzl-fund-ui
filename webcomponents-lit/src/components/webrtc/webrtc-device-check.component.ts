import { LitElement, html, css, unsafeCSS, nothing, type PropertyValues } from 'lit';
import { property, state, query } from 'lit/decorators.js';
import { fzlDesignTokensCss } from '@fzl/design-tokens';
import { FzlWidgetMixin } from '@fzl/core';
import {
  DEFAULT_STUN_SERVER,
  FzlIceCheckResult,
  FzlMediaDeviceGroup,
  isRtcPeerConnectionSupported,
  isWebRtcMediaSupported,
  parseIceServers,
} from './webrtc.types';
import { FzlWebRtcController } from '../../controllers/webrtc.controller';

export * from './webrtc.types';

/**
 * Componente de pré-chamada e diagnóstico de hardware/rede WebRTC (`fzl-webrtc-device-check`).
 *
 * Permite ao usuário testar câmera e microfone com indicador de volume em tempo real (VU Meter),
 * selecionar dispositivos preferidos de áudio/vídeo e executar sondagem de conectividade STUN/TURN (ICE).
 *
 * @customElement fzl-webrtc-device-check
 * @tag fzl-webrtc-device-check
 *
 * @attr {string} [ice-servers='stun:stun.l.google.com:19302'] - Lista ou JSON de servidores STUN/TURN para teste ICE
 * @attr {boolean} [auto-preview=false] - Inicia câmera e microfone automaticamente ao conectar ao DOM
 * @attr {boolean} [show-ice-check=true] - Exibe o painel de teste de conectividade STUN/TURN
 * @attr {string} [audio-device-id=''] - ID do microfone selecionado
 * @attr {string} [video-device-id=''] - ID da câmera selecionada
 * @attr {string} [audio-output-id=''] - ID da saída de áudio selecionada
 *
 * @fires {CustomEvent<{ audioDeviceId: string; videoDeviceId: string; audioOutputId: string }>} fzl-device-change - Seleção de dispositivo alterada
 * @fires {CustomEvent<FzlIceCheckResult>} fzl-ice-check-complete - Diagnóstico ICE concluído
 * @fires {CustomEvent<{ name: string; message: string; phase: string }>} fzl-webrtc-error - Erro de permissão ou hardware
 *
 * @csspart container - Contêiner raiz do widget de diagnóstico
 * @csspart preview - Área de visualização da câmera local
 * @csspart meter - Barra indicadora do nível de áudio do microfone
 */
export class FzlWebRtcDeviceCheck extends FzlWidgetMixin(LitElement) {
  static override styles = [
    unsafeCSS(fzlDesignTokensCss),
    css`
      :host {
        display: block;
        font-family: var(--_fzl-font-family, system-ui, sans-serif);
        color: var(--_fzl-color-text, #0f172a);
        box-sizing: border-box;
      }
      *, *::before, *::after {
        box-sizing: inherit;
      }
      .card {
        background: var(--md-sys-color-surface, #ffffff);
        border: 1px solid var(--md-sys-color-outline-variant, #cbd5e1);
        border-radius: var(--_fzl-radius-lg, 12px);
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .preview-box {
        position: relative;
        background: #0f172a;
        border-radius: 10px;
        overflow: hidden;
        aspect-ratio: 16 / 9;
        max-height: 280px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #cbd5e1;
      }
      video {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transform: scaleX(-1);
      }
      .placeholder {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        padding: 24px;
        text-align: center;
        font-size: 0.9rem;
      }
      .meter-row {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 0.85rem;
      }
      .meter-track {
        flex: 1;
        height: 10px;
        border-radius: 999px;
        background: #e2e8f0;
        overflow: hidden;
      }
      .meter-fill {
        height: 100%;
        background: linear-gradient(90deg, #006a6a, #0284c7);
        transition: width 80ms linear;
      }
      .devices-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 12px;
      }
      .field {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      label {
        font-size: 0.8rem;
        font-weight: 600;
        color: var(--md-sys-color-on-surface-variant, #475569);
      }
      select {
        padding: 8px 10px;
        border-radius: 8px;
        border: 1px solid var(--md-sys-color-outline, #94a3b8);
        background: var(--md-sys-color-surface, #ffffff);
        color: inherit;
        font: inherit;
        font-size: 0.875rem;
      }
      .actions {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
      }
      button {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 9px 14px;
        border-radius: 8px;
        border: 1px solid transparent;
        font: inherit;
        font-size: 0.875rem;
        font-weight: 600;
        cursor: pointer;
      }
      button:focus-visible,
      select:focus-visible {
        outline: 2px solid var(--_fzl-color-primary, #006a6a);
        outline-offset: 2px;
      }
      .btn-primary {
        background: var(--_fzl-color-primary, #006a6a);
        color: #ffffff;
      }
      .btn-secondary {
        background: transparent;
        border-color: var(--_fzl-color-primary, #006a6a);
        color: var(--_fzl-color-primary, #006a6a);
      }
      .btn-danger {
        background: #b91c1c;
        color: #ffffff;
      }
      .ice-result {
        padding: 10px 12px;
        border-radius: 8px;
        font-size: 0.85rem;
        background: #f1f5f9;
        border: 1px solid #cbd5e1;
      }
      .ice-result.ok {
        background: #ecfdf5;
        border-color: #a7f3d0;
        color: #065f46;
      }
      .ice-result.fail {
        background: #fef2f2;
        border-color: #fecaca;
        color: #991b1b;
      }
    `,
  ];

  @property({ type: String, attribute: 'ice-servers' })
  iceServers = DEFAULT_STUN_SERVER;

  @property({ type: Boolean, attribute: 'auto-preview', reflect: true })
  autoPreview = false;

  @property({ type: Boolean, attribute: 'show-ice-check', reflect: true })
  showIceCheck = true;

  @property({ type: String, attribute: 'audio-device-id' })
  audioDeviceId = '';

  @property({ type: String, attribute: 'video-device-id' })
  videoDeviceId = '';

  @property({ type: String, attribute: 'audio-output-id' })
  audioOutputId = '';

  @state() private _previewActive = false;
  @state() private _audioLevel = 0;
  @state() private _devices: FzlMediaDeviceGroup = {
    audioInputs: [],
    videoInputs: [],
    audioOutputs: [],
  };
  @state() private _iceChecking = false;
  @state() private _iceResult: FzlIceCheckResult | null = null;
  @state() private _errorMessage = '';

  @query('video') private _videoEl?: HTMLVideoElement;

  readonly controller = new FzlWebRtcController(this);

  private _audioCtx: AudioContext | null = null;
  private _levelTimer: ReturnType<typeof setInterval> | null = null;

  override connectedCallback(): void {
    super.connectedCallback();
    void this.refreshDevices();
    if (this.autoPreview) {
      void this.startPreview();
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stopPreview();
  }

  override updated(changed: PropertyValues): void {
    super.updated(changed);
    const videoEl = this._videoEl;
    if (videoEl && 'srcObject' in videoEl) {
      const next = this._previewActive ? this.controller.localStream : null;
      if (videoEl.srcObject !== next) {
        try {
          videoEl.srcObject = next;
        } catch {
          // Ignora ambientes de teste onde srcObject é somente leitura.
        }
      }
    }
  }

  async refreshDevices(): Promise<FzlMediaDeviceGroup> {
    try {
      const group = await this.controller.listDevices();
      this._devices = group;
      if (!this.audioDeviceId && group.audioInputs[0]?.deviceId) {
        this.audioDeviceId = group.audioInputs[0].deviceId;
      }
      if (!this.videoDeviceId && group.videoInputs[0]?.deviceId) {
        this.videoDeviceId = group.videoInputs[0].deviceId;
      }
      if (!this.audioOutputId && group.audioOutputs[0]?.deviceId) {
        this.audioOutputId = group.audioOutputs[0].deviceId;
      }
      return group;
    } catch {
      return this._devices;
    }
  }

  async startPreview(): Promise<void> {
    this._errorMessage = '';
    try {
      const stream = await this.controller.startLocalMedia({
        audio: true,
        video: true,
        audioDeviceId: this.audioDeviceId || undefined,
        videoDeviceId: this.videoDeviceId || undefined,
      });
      this._previewActive = true;
      await this.refreshDevices();
      this._startAudioMeter(stream);
    } catch (err) {
      this._previewActive = false;
      this._errorMessage =
        err instanceof Error ? err.message : 'Não foi possível acessar câmera/microfone.';
    }
  }

  stopPreview(): void {
    this._stopAudioMeter();
    this.controller.stopLocalMedia();
    this._previewActive = false;
    this._audioLevel = 0;
  }

  private _startAudioMeter(stream: MediaStream): void {
    this._stopAudioMeter();
    if (typeof globalThis.AudioContext !== 'function') return;
    const audioTracks = stream.getAudioTracks?.() ?? [];
    if (audioTracks.length === 0) return;

    try {
      const ctx = new AudioContext();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      this._audioCtx = ctx;
      this._levelTimer = setInterval(() => {
        analyser.getByteTimeDomainData(data);
        let peak = 0;
        for (let i = 0; i < data.length; i++) {
          const val = Math.abs(data[i] - 128);
          if (val > peak) peak = val;
        }
        this._audioLevel = Math.min(100, Math.round((peak / 64) * 100));
      }, 90);
    } catch {
      // Sem AudioContext disponível para medição.
    }
  }

  private _stopAudioMeter(): void {
    if (this._levelTimer !== null) {
      clearInterval(this._levelTimer);
      this._levelTimer = null;
    }
    if (this._audioCtx) {
      void this._audioCtx.close().catch(() => {});
      this._audioCtx = null;
    }
  }

  private _onDeviceSelect(kind: 'audio' | 'video' | 'output', value: string): void {
    if (kind === 'audio') this.audioDeviceId = value;
    else if (kind === 'video') this.videoDeviceId = value;
    else this.audioOutputId = value;

    this.dispatchEvent(
      new CustomEvent('fzl-device-change', {
        bubbles: true,
        composed: true,
        detail: {
          audioDeviceId: this.audioDeviceId,
          videoDeviceId: this.videoDeviceId,
          audioOutputId: this.audioOutputId,
        },
      }),
    );

    if (this._previewActive && kind !== 'output') {
      void this.startPreview();
    }
  }

  /**
   * Executa sondagem rápida nos servidores STUN/TURN configurados coletando candidatos ICE.
   */
  async runIceCheck(): Promise<FzlIceCheckResult> {
    if (!isRtcPeerConnectionSupported()) {
      const res: FzlIceCheckResult = {
        ok: false,
        candidatesCount: 0,
        candidateTypes: [],
        durationMs: 0,
        error: 'RTCPeerConnection não é suportado neste navegador.',
      };
      this._iceResult = res;
      this.dispatchEvent(
        new CustomEvent('fzl-ice-check-complete', { bubbles: true, composed: true, detail: res }),
      );
      return res;
    }

    this._iceChecking = true;
    const start = Date.now();
    const types = new Set<string>();
    let count = 0;

    let pc: RTCPeerConnection | null = null;
    try {
      pc = new RTCPeerConnection({ iceServers: parseIceServers(this.iceServers) });
      pc.createDataChannel('ice-probe');

      await new Promise<void>((resolve) => {
        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          clearTimeout(timer);
          resolve();
        };
        const timer = setTimeout(finish, 2500);

        pc!.onicecandidate = (event) => {
          if (!event.candidate) {
            finish();
            return;
          }
          count++;
          if (event.candidate.type) types.add(event.candidate.type);
          else if (event.candidate.candidate) {
            const match = event.candidate.candidate.match(/\btyp\s+(host|srflx|prflx|relay)\b/i);
            if (match?.[1]) types.add(match[1].toLowerCase());
          }
        };
        pc!.onicegatheringstatechange = () => {
          if (pc?.iceGatheringState === 'complete') finish();
        };
      });

      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      const res: FzlIceCheckResult = {
        ok: count > 0,
        candidatesCount: count,
        candidateTypes: [...types],
        durationMs: Date.now() - start,
        ...(count === 0 ? { error: 'Nenhum candidato ICE coletado (verifique rede ou HTTPS).' } : {}),
      };
      this._iceResult = res;
      this.dispatchEvent(
        new CustomEvent('fzl-ice-check-complete', { bubbles: true, composed: true, detail: res }),
      );
      return res;
    } catch (err) {
      const res: FzlIceCheckResult = {
        ok: false,
        candidatesCount: count,
        candidateTypes: [...types],
        durationMs: Date.now() - start,
        error: err instanceof Error ? err.message : String(err),
      };
      this._iceResult = res;
      this.dispatchEvent(
        new CustomEvent('fzl-ice-check-complete', { bubbles: true, composed: true, detail: res }),
      );
      return res;
    } finally {
      pc?.close();
      this._iceChecking = false;
    }
  }

  override render() {
    const mediaSupported = isWebRtcMediaSupported();

    return html`
      <div class="card" part="container">
        <div class="preview-box" part="preview">
          ${this._previewActive
            ? html`<video autoplay muted playsinline aria-label="Pré-visualização da câmera local"></video>`
            : html`
                <div class="placeholder">
                  <span>🎥</span>
                  <span>
                    ${mediaSupported
                      ? 'Clique em "Iniciar Teste" para visualizar câmera e microfone.'
                      : 'Câmera/microfone indisponíveis neste contexto (requer HTTPS ou permissões do navegador).'}
                  </span>
                </div>
              `}
        </div>

        <div class="meter-row">
          <span>🎙️ Microfone:</span>
          <div
            class="meter-track"
            part="meter"
            role="meter"
            aria-label="Nível do microfone"
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow=${this._audioLevel}
          >
            <div class="meter-fill" style="width: ${this._audioLevel}%"></div>
          </div>
          <span>${this._audioLevel}%</span>
        </div>

        <div class="devices-grid">
          <div class="field">
            <label for="audio-input-select">Microfone</label>
            <select
              id="audio-input-select"
              .value=${this.audioDeviceId}
              @change=${(e: Event) => this._onDeviceSelect('audio', (e.target as HTMLSelectElement).value)}
            >
              ${this._devices.audioInputs.length === 0
                ? html`<option value="">Padrão do sistema</option>`
                : this._devices.audioInputs.map(
                    (d, idx) => html`<option value=${d.deviceId}>${d.label || `Microfone ${idx + 1}`}</option>`,
                  )}
            </select>
          </div>

          <div class="field">
            <label for="video-input-select">Câmera</label>
            <select
              id="video-input-select"
              .value=${this.videoDeviceId}
              @change=${(e: Event) => this._onDeviceSelect('video', (e.target as HTMLSelectElement).value)}
            >
              ${this._devices.videoInputs.length === 0
                ? html`<option value="">Padrão do sistema</option>`
                : this._devices.videoInputs.map(
                    (d, idx) => html`<option value=${d.deviceId}>${d.label || `Câmera ${idx + 1}`}</option>`,
                  )}
            </select>
          </div>

          <div class="field">
            <label for="audio-output-select">Saída de Áudio</label>
            <select
              id="audio-output-select"
              .value=${this.audioOutputId}
              @change=${(e: Event) => this._onDeviceSelect('output', (e.target as HTMLSelectElement).value)}
            >
              ${this._devices.audioOutputs.length === 0
                ? html`<option value="">Padrão do sistema</option>`
                : this._devices.audioOutputs.map(
                    (d, idx) => html`<option value=${d.deviceId}>${d.label || `Alto-falante ${idx + 1}`}</option>`,
                  )}
            </select>
          </div>
        </div>

        <div class="actions">
          ${this._previewActive
            ? html`
                <button type="button" class="btn-danger" @click=${() => this.stopPreview()}>
                  Parar Teste
                </button>
              `
            : html`
                <button type="button" class="btn-primary" @click=${() => void this.startPreview()}>
                  Iniciar Teste de Câmera e Microfone
                </button>
              `}
          ${this.showIceCheck
            ? html`
                <button
                  type="button"
                  class="btn-secondary"
                  ?disabled=${this._iceChecking}
                  @click=${() => void this.runIceCheck()}
                >
                  ${this._iceChecking ? 'Testando STUN/ICE...' : 'Testar Servidores ICE / STUN'}
                </button>
              `
            : nothing}
        </div>

        ${this._errorMessage
          ? html`<div class="ice-result fail" role="alert">${this._errorMessage}</div>`
          : nothing}

        ${this._iceResult
          ? html`
              <div class="ice-result ${this._iceResult.ok ? 'ok' : 'fail'}" role="status">
                ${this._iceResult.ok
                  ? html`
                      <strong>ICE OK:</strong> ${this._iceResult.candidatesCount} candidato(s) coletado(s) em
                      ${this._iceResult.durationMs}ms
                      (${this._iceResult.candidateTypes.join(', ') || 'host'}).
                    `
                  : html`<strong>Falha ICE:</strong> ${this._iceResult.error || 'Sem conectividade STUN/TURN.'}`}
              </div>
            `
          : nothing}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'fzl-webrtc-device-check': FzlWebRtcDeviceCheck;
  }
}

if (typeof customElements !== 'undefined' && !customElements.get('fzl-webrtc-device-check')) {
  customElements.define('fzl-webrtc-device-check', FzlWebRtcDeviceCheck);
}
