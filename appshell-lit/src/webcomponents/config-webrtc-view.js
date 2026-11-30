import { LitElement, html, css } from 'lit'
import { announce } from '../a11y/index.js'
import { configSource } from '../app-config.js'
import { webrtcService } from '../services/webrtc-service.js'

/**
 * Config > Áudio, Vídeo & WebRTC — diagnóstico de capacidades WebRTC,
 * preferências de dispositivos locais (câmera, microfone e saída de áudio)
 * e configuração do modo de sinalização. Carrega `<fzl-webrtc-device-check>`
 * sob demanda apenas quando WebRTC está habilitado no app.
 */
export class ConfigWebRtcView extends LitElement {
  static properties = {
    _prefs: { state: true },
    _cfg: { state: true },
    _status: { state: true },
    _diag: { state: true },
  }

  static styles = css`
    :host {
      display: block;
      max-width: 760px;
      margin: 0 auto;
      padding: 16px 24px 64px;
      color: var(--md-sys-color-on-surface, #1d1b20);
    }
    h1 {
      font-size: 1.5rem;
      margin: 0 0 6px;
    }
    h2 {
      font-size: 1.05rem;
      margin: 0 0 12px;
      color: var(--md-sys-color-primary, #6750a4);
    }
    .hint {
      margin: 0 0 20px;
      font-size: 0.9rem;
      line-height: 1.5;
      color: var(--md-sys-color-on-surface-variant, #49454f);
    }
    .card {
      margin-bottom: 20px;
      padding: 16px 20px;
      border-radius: 12px;
      border: 1px solid var(--md-sys-color-outline-variant, #cac4d0);
      background: var(--md-sys-color-surface, #ffffff);
    }
    dl {
      display: grid;
      grid-template-columns: max-content 1fr;
      gap: 8px 16px;
      margin: 0;
      font-size: 0.9rem;
    }
    dt {
      color: var(--md-sys-color-on-surface-variant, #49454f);
    }
    dd {
      margin: 0;
      font-weight: 600;
      overflow-wrap: anywhere;
    }
    .ok {
      color: var(--md-sys-color-primary, #006a6a);
    }
    .warn {
      color: var(--md-sys-color-error, #b3261e);
    }
    .field {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin-bottom: 14px;
    }
    .field label {
      font-size: 0.875rem;
      font-weight: 600;
    }
    .field select,
    .field input {
      padding: 9px 12px;
      border-radius: 8px;
      border: 1px solid var(--md-sys-color-outline, #79747e);
      background: var(--md-sys-color-surface, #ffffff);
      color: inherit;
      font: inherit;
      font-size: 0.9rem;
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      align-items: center;
    }
    .links {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      margin-top: 8px;
    }
    .status {
      margin-top: 12px;
      padding: 8px 12px;
      border-radius: 8px;
      background: var(--md-sys-color-primary-container, #e0f2f1);
      color: var(--md-sys-color-on-primary-container, #004d40);
      font-size: 0.875rem;
    }
    .brave-callout {
      margin-top: 14px;
      padding: 12px 14px;
      border-radius: 10px;
      background: #fff7ed;
      border: 1px solid #fdba74;
      color: #7c2d12;
      font-size: 0.875rem;
      line-height: 1.5;
    }
  `

  constructor() {
    super()
    this._prefs = webrtcService.getPreferences()
    this._cfg = webrtcService.getConfig()
    this._status = ''
    this._diag = null
  }

  connectedCallback() {
    super.connectedCallback()
    this._refresh()
    import('@fzl/webcomponents-lit/webrtc-device-check').catch(() => {})
    this._unsubscribe = webrtcService.subscribe(() => this._refresh())
  }

  disconnectedCallback() {
    super.disconnectedCallback()
    this._unsubscribe?.()
  }

  _refresh() {
    this._prefs = webrtcService.getPreferences()
    this._cfg = webrtcService.getConfig()
    Promise.resolve(webrtcService.diagnoseBrowser())
      .then((diag) => {
        this._diag = diag
      })
      .catch(() => {})
  }

  _savePrefs(e) {
    e?.preventDefault()
    this._prefs = webrtcService.setPreferences({
      preferredSignalingMode: this._prefs.preferredSignalingMode,
      signalingUrlOverride: this._prefs.signalingUrlOverride,
    })
    this._status = 'Preferências WebRTC salvas neste aparelho.'
    announce(this._status)
  }

  _resetPrefs() {
    this._prefs = webrtcService.resetPreferences()
    this._status = 'Preferências WebRTC restauradas para o padrão do app.'
    announce(this._status)
  }

  _onDeviceChange(e) {
    const { audioDeviceId = '', videoDeviceId = '', audioOutputId = '' } = e?.detail ?? {}
    this._prefs = webrtcService.setPreferences({
      audioDeviceId,
      videoDeviceId,
      audioOutputId,
    })
    this._status = 'Dispositivos de áudio e vídeo atualizados.'
    announce(this._status)
  }

  render() {
    const cfg = this._cfg
    const signalingSource = configSource('webrtc.signalingUrl')
    const iceList = Array.isArray(cfg?.iceServers) && cfg.iceServers.length > 0
      ? cfg.iceServers.join(', ')
      : 'stun:stun.l.google.com:19302'

    return html`
      <h1>Áudio, Vídeo &amp; WebRTC</h1>
      <p class="hint">
        Recursos em tempo real (chamadas P2P, compartilhamento de tela e canal de dados)
        habilitados em <code>appshell.config.js</code>. Aplicações que não usam WebRTC mantêm essa
        funcionalidade desligada por padrão.
      </p>

      <section class="card" aria-labelledby="webrtc-cap-heading">
        <h2 id="webrtc-cap-heading">Capacidades do navegador e configuração</h2>
        <dl>
          <dt>RTCPeerConnection:</dt>
          <dd class=${webrtcService.isSupported() ? 'ok' : 'warn'}>
            ${webrtcService.isSupported() ? 'Suportado' : 'Não suportado neste navegador'}
          </dd>

          <dt>Câmera &amp; Microfone (getUserMedia):</dt>
          <dd class=${webrtcService.isMediaSupported() ? 'ok' : 'warn'}>
            ${webrtcService.isMediaSupported() ? 'Suportado' : 'Indisponível (requer HTTPS e permissão)'}
          </dd>

          <dt>Compartilhamento de tela:</dt>
          <dd class=${webrtcService.isScreenShareSupported() ? 'ok' : 'warn'}>
            ${webrtcService.isScreenShareSupported() ? 'Suportado' : 'Indisponível neste dispositivo'}
          </dd>

          <dt>Canal de dados P2P (RTCDataChannel):</dt>
          <dd class=${webrtcService.isDataChannelSupported() ? 'ok' : 'warn'}>
            ${webrtcService.isDataChannelSupported() ? 'Suportado' : 'Indisponível'}
          </dd>

          <dt>Servidores STUN / TURN:</dt>
          <dd><code>${iceList}</code></dd>

          <dt>Servidor de sinalização padrão:</dt>
          <dd>
            ${cfg?.signalingUrl ? html`<code>${cfg.signalingUrl}</code>` : 'Não definido (use Broadcast ou Convite Serverless)'}
            ${signalingSource ? html` <span style="font-weight: normal; font-size: 0.8rem;">(origem: ${signalingSource})</span>` : ''}
          </dd>

          <dt>Tela ativa durante chamada:</dt>
          <dd>${cfg?.keepAwakeDuringCall !== false ? 'Ativada automaticamente via Screen Wake Lock' : 'Desativada'}</dd>

          ${this._diag
            ? html`
                <dt>Navegador detectado:</dt>
                <dd>${this._diag.browserName}</dd>

                <dt>Modo de execução:</dt>
                <dd>${this._diag.isPwaStandalone ? 'PWA Instalado (Standalone)' : 'Aba do navegador'}</dd>

                <dt>Contexto seguro (HTTPS):</dt>
                <dd class=${this._diag.isSecureContext ? 'ok' : 'warn'}>
                  ${this._diag.isSecureContext
                    ? `Seguro (${this._diag.origin || this._diag.protocol || 'https:'})`
                    : `Inseguro (${this._diag.origin || 'HTTP'}) — requer HTTPS ou localhost`}
                </dd>
              `
            : ''}
        </dl>
        ${this._diag?.isBrave && this._diag?.isPwaStandalone
          ? html`
              <div class="brave-callout" role="note">
                <strong>Brave em modo aplicativo (PWA Standalone):</strong> a barra de endereços fica oculta nesta
                janela. Caso o teste ICE retorne 0 candidatos ou somente <code>host</code>, pressione
                <code>Ctrl + T</code> para abrir uma aba normal, acesse <code>brave://settings/privacy</code> e
                ajuste <strong>Política de tratamento de IP WebRTC</strong> para
                <strong>Default public and private interfaces</strong>. Antes, libere câmera e microfone clicando em
                <em>Iniciar Teste de Câmera e Microfone</em>.
              </div>
            `
          : ''}
      </section>

      <section class="card" aria-labelledby="webrtc-prefs-heading">
        <h2 id="webrtc-prefs-heading">Preferências de sinalização</h2>
        <form @submit=${this._savePrefs}>
          <div class="field">
            <label for="webrtc-pref-mode">Modo padrão de conexão</label>
            <select
              id="webrtc-pref-mode"
              .value=${this._prefs.preferredSignalingMode}
              @change=${(e) => (this._prefs = { ...this._prefs, preferredSignalingMode: e.target.value })}
            >
              <option value="broadcast">Abas do Navegador (BroadcastChannel)</option>
              <option value="manual">Convite Serverless (Copiar/Colar Link/SDP)</option>
              <option value="websocket">Servidor WebSocket (wss://)</option>
            </select>
          </div>

          <div class="field">
            <label for="webrtc-pref-url">Sobrescrever URL WebSocket (opcional neste aparelho)</label>
            <input
              id="webrtc-pref-url"
              type="url"
              placeholder="wss://signal.exemplo.com/ws"
              .value=${this._prefs.signalingUrlOverride || ''}
              @input=${(e) => (this._prefs = { ...this._prefs, signalingUrlOverride: e.target.value })}
            />
          </div>

          <div class="actions">
            <md-outlined-button type="submit">Salvar preferências</md-outlined-button>
            <md-text-button type="button" @click=${this._resetPrefs}>Restaurar padrão</md-text-button>
          </div>
        </form>
        ${this._status ? html`<div class="status" role="status">${this._status}</div>` : ''}
      </section>

      <section class="card" aria-labelledby="webrtc-devices-heading">
        <h2 id="webrtc-devices-heading">Teste de dispositivos e conectividade STUN/ICE</h2>
        <fzl-webrtc-device-check
          .iceServers=${iceList}
          .audioDeviceId=${this._prefs.audioDeviceId || ''}
          .videoDeviceId=${this._prefs.videoDeviceId || ''}
          .audioOutputId=${this._prefs.audioOutputId || ''}
          @fzl-device-change=${this._onDeviceChange}
        ></fzl-webrtc-device-check>
      </section>

      <section class="card" aria-labelledby="webrtc-demos-heading">
        <h2 id="webrtc-demos-heading">Testar ao vivo no Catálogo</h2>
        <div class="links">
          <md-outlined-button href="#/componentes/webrtc-call">
            Abrir Chamada Áudio/Vídeo &amp; Tela
          </md-outlined-button>
          <md-outlined-button href="#/componentes/webrtc-data-channel">
            Abrir Canal de Dados &amp; Arquivos P2P
          </md-outlined-button>
        </div>
      </section>

      <section class="card" aria-labelledby="webrtc-tutorial-heading">
        <h2 id="webrtc-tutorial-heading">Tutorial em Vídeo: Conectando Dois Aparelhos Diferentes</h2>
        <p class="hint" style="margin-bottom: 12px;">
          Passo a passo completo mostrando como duas pessoas em aparelhos distintos (notebook no
          Wi-Fi e celular no 4G/5G) se comunicam via WebRTC com Convite Serverless ou Sala WebSocket.
        </p>
        <video
          controls
          preload="metadata"
          style="width: 100%; border-radius: 10px; background: #0f172a; display: block;"
          aria-label="Tutorial em vídeo: comunicação WebRTC entre dispositivos diferentes"
        >
          <source src="tutorials/webrtc-cross-device-tutorial.mp4" type="video/mp4" />
          <track
            kind="captions"
            src="tutorials/webrtc-cross-device-tutorial.pt-BR.vtt"
            srclang="pt-BR"
            label="Português (Brasil)"
            default
          />
          <track
            kind="captions"
            src="tutorials/webrtc-cross-device-tutorial.en.vtt"
            srclang="en"
            label="English"
          />
          Seu navegador não suporta reprodução de vídeo HTML5.
        </video>
        <details style="margin-top: 12px; padding: 10px 12px; border-radius: 8px; border: 1px solid var(--md-sys-color-outline-variant, #cac4d0);">
          <summary style="font-weight: 600; cursor: pointer;">
            Abrir Transcrição &amp; Resumo Passo a Passo
          </summary>
          <ol style="margin: 10px 0 0; padding-left: 20px; font-size: 0.875rem; line-height: 1.55;">
            <li><strong>Diagnóstico pré-chamada (<code>#/config/webrtc</code>):</strong> valide câmera, microfone, candidatos STUN/ICE e manutenção da tela ativa (Wake Lock).</li>
            <li><strong>Convite Serverless — Etapa 1 (Anfitrião no Notebook):</strong> em <code>#/componentes/webrtc-call</code>, escolha <em>Convite Serverless</em>, clique em <em>Gerar Código de Convite</em>, copie e envie pelo WhatsApp/Telegram/e-mail.</li>
            <li><strong>Convite Serverless — Etapa 2 (Convidado no Celular):</strong> cole o código recebido, toque em <em>Aceitar Convite &amp; Gerar Resposta</em> e envie a resposta de volta.</li>
            <li><strong>Conexão P2P ao Vivo — Etapa 3:</strong> o anfitrião cola a resposta em Step 3 e clica em <em>Conectar P2P</em>. Áudio, vídeo, compartilhamento de tela e arquivos fluem criptografados (DTLS/SRTP).</li>
            <li><strong>Modo Automático WebSocket (<code>wss://</code>):</strong> informe o servidor de sinalização, digite a mesma sala nos dois aparelhos e clique em <em>Entrar na Sala</em>.</li>
          </ol>
        </details>
      </section>
    `
  }
}

customElements.define('config-webrtc-view', ConfigWebRtcView)
