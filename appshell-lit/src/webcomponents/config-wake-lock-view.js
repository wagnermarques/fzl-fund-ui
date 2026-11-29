import { LitElement, html, css } from 'lit'
import { announce } from '../a11y/index.js'
import { wakeLockService } from '../services/wake-lock-service.js'

/**
 * Config > Tela ativa — controla a Screen Wake Lock API (`navigator.wakeLock`)
 * neste aparelho, mantendo a tela acesa enquanto o PWA estiver visível em
 * primeiro plano sem alterar configurações globais do sistema operacional.
 */
export class ConfigWakeLockView extends LitElement {
  static properties = {
    _state: { state: true },
    _busy: { state: true },
  }

  static styles = css`
    :host {
      display: block;
      max-width: 680px;
      margin: 0 auto;
      padding: 16px 24px 64px;
      color: var(--md-sys-color-on-surface, #1d1b20);
    }
    h1 {
      font-size: 1.5rem;
      margin: 0 0 8px;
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
    .switch-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      min-height: 48px;
      padding: 12px 16px;
      border-radius: 12px;
      border: 1px solid var(--md-sys-color-outline-variant, #cac4d0);
      background: var(--md-sys-color-surface-container-low, #f7f2fa);
      font-size: 1rem;
      font-weight: 500;
      cursor: pointer;
    }
    .status-card {
      margin: 20px 0;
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
      line-height: 1.45;
    }
    dt {
      color: var(--md-sys-color-on-surface-variant, #49454f);
    }
    dd {
      margin: 0;
      font-weight: 600;
    }
    .ok {
      color: var(--md-sys-color-primary, #006a6a);
    }
    .warn {
      color: var(--md-sys-color-error, #b3261e);
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      margin: 16px 0 24px;
    }
    .notes {
      margin: 0;
      padding-left: 20px;
      font-size: 0.875rem;
      line-height: 1.6;
      color: var(--md-sys-color-on-surface-variant, #49454f);
    }
    .notes li + li {
      margin-top: 6px;
    }
  `

  constructor() {
    super()
    this._state = wakeLockService.getState()
    this._busy = false
  }

  connectedCallback() {
    super.connectedCallback()
    this._refresh()
    this._unsubscribe = wakeLockService.subscribe(() => this._refresh())
    this._onVisibility = () => this._refresh()
    document.addEventListener('visibilitychange', this._onVisibility)
  }

  disconnectedCallback() {
    super.disconnectedCallback()
    this._unsubscribe?.()
    document.removeEventListener('visibilitychange', this._onVisibility)
  }

  _refresh() {
    this._state = wakeLockService.getState()
  }

  async _toggle(e) {
    const turnOn = e.target.selected ?? e.target.hasAttribute('selected')
    this._busy = true
    try {
      if (turnOn) {
        await wakeLockService.enable()
        announce('Manter tela ativa ligado')
      } else {
        await wakeLockService.disable()
        announce('Manter tela ativa desligado')
      }
    } finally {
      this._busy = false
      this._refresh()
    }
  }

  async _requestNow() {
    this._busy = true
    try {
      await wakeLockService.request()
      announce('Bloqueio temporário de tela solicitado')
    } finally {
      this._busy = false
      this._refresh()
    }
  }

  async _releaseNow() {
    this._busy = true
    try {
      await wakeLockService.release()
      announce('Bloqueio de tela liberado nesta sessão')
    } finally {
      this._busy = false
      this._refresh()
    }
  }

  async _reset() {
    this._busy = true
    try {
      await wakeLockService.reset()
      announce('Configuração de tela ativa restaurada para o padrão')
    } finally {
      this._busy = false
      this._refresh()
    }
  }

  _lockStatusText(state) {
    if (!state.supported) {
      return 'Indisponível neste navegador ou contexto (requer HTTPS)'
    }
    if (state.active) {
      return 'Ativo — a tela permanecerá acesa enquanto o app estiver em primeiro plano'
    }
    if (state.desired && state.visibilityState !== 'visible') {
      return 'Em espera — liberado em segundo plano; reativará ao voltar'
    }
    if (state.error) {
      return `Recusado/liberado pelo sistema (${state.error.name}: ${state.error.message})`
    }
    return 'Inativo'
  }

  render() {
    const state = this._state
    return html`
      <h1>Tela ativa</h1>
      <p class="hint">
        Impede que a tela do celular escureça ou bloqueie automaticamente enquanto o app estiver
        visível em primeiro plano, usando a <strong>Screen Wake Lock API</strong> (sem alterar a
        configuração global do sistema operacional).
      </p>

      <label class="switch-row">
        <span>Manter a tela ativa enquanto o app estiver aberto</span>
        <md-switch
          .selected=${Boolean(state.enabled)}
          ?selected=${Boolean(state.enabled)}
          ?disabled=${this._busy || !state.configured}
          @change=${this._toggle}
        ></md-switch>
      </label>

      <section class="status-card" aria-labelledby="wl-diag-heading">
        <h2 id="wl-diag-heading">Diagnóstico do dispositivo</h2>
        <dl>
          <dt>Suporte da API (<code>navigator.wakeLock</code>):</dt>
          <dd class=${state.supported ? 'ok' : 'warn'}>
            ${state.supported
              ? 'Suportado neste navegador'
              : 'Não suportado neste navegador/contexto (exige HTTPS; Chrome/Edge no Android ou Safari/PWA no iOS 18.4+)'}
          </dd>

          <dt>Preferência neste aparelho:</dt>
          <dd>${state.enabled ? 'Ativa (padrão do app)' : 'Desativada pelo usuário'}</dd>

          <dt>Estado atual do bloqueio:</dt>
          <dd role="status" class=${state.active ? 'ok' : state.error ? 'warn' : ''}>
            ${this._lockStatusText(state)}
          </dd>
        </dl>
      </section>

      <div class="actions">
        ${state.active
          ? html`
              <md-outlined-button ?disabled=${this._busy} @click=${this._releaseNow}>
                Liberar bloqueio nesta sessão
              </md-outlined-button>
            `
          : state.supported
            ? html`
                <md-outlined-button ?disabled=${this._busy} @click=${this._requestNow}>
                  Solicitar bloqueio agora
                </md-outlined-button>
              `
            : ''}
        <md-text-button ?disabled=${this._busy} @click=${this._reset}>
          Restaurar padrão
        </md-text-button>
      </div>

      <ul class="notes">
        <li>
          <strong>Requisitos e suporte:</strong> exige conexão segura (HTTPS) e funciona
          nativamente no Chrome/Edge (Android) e Safari/PWAs instalados a partir do iOS 18.4.
        </li>
        <li>
          <strong>Liberação automática:</strong> ao minimizar o PWA, trocar de aba/app ou pressionar
          o botão físico de bloqueio, o sistema libera o bloqueio na hora e o app o reativa ao
          voltar para o primeiro plano (<code>visibilitychange</code>).
        </li>
        <li>
          <strong>Restrições do sistema:</strong> o aparelho pode recusar ou liberar o bloqueio caso
          a bateria esteja muito baixa ou o modo de economia de energia esteja ativo.
        </li>
      </ul>
    `
  }
}

customElements.define('config-wake-lock-view', ConfigWakeLockView)
