import { html } from 'lit'
import '../src/styles/theme.css'
import './home-view.js'
import './components/components-view.js'
import './developers-view.js'
import './controllers/controllers-view.js'
import './a11y-tests/a11y-overview-view.js'
import './a11y-tests/a11y-structure-view.js'
import './a11y-tests/a11y-forms-media-view.js'
import './a11y-tests/a11y-keyboard-focus-view.js'
import './a11y-tests/a11y-aria-live-view.js'
import './a11y-tests/a11y-reflow-spacing-view.js'
import { catalog, findComponent } from './components/catalog.js'
import { controllers, findController } from './controllers/catalog.js'
import { createAppShell, pattern } from '../src/index.js'

// Só o que é código. Título, analytics, chave do push... estão no
// appshell.config.js, e o createAppShell() os recebe pelo build.
createAppShell({
  mount: '#app',
  home: () => html`<home-view></home-view>`,
  // Documentação viva e playground dos web components (demo/components/).
  routes: [
    {
      name: 'componentes',
      match: pattern('componentes'),
      title: 'Componentes',
      crumb: [{ label: 'Componentes' }],
      render: () => html`<components-view></components-view>`,
    },
    {
      name: 'componente',
      match: (segments, query) =>
        pattern('componentes/:id/:impl')(segments, query) ?? pattern('componentes/:id')(segments, query),
      title: ({ params }) => findComponent(params.id)?.name ?? 'Componente',
      crumb: ({ params }) => [
        { label: 'Componentes', href: '#/componentes' },
        { label: findComponent(params.id)?.name ?? params.id },
      ],
      render: ({ params }) =>
        html`<component-docs-view .component=${findComponent(params.id)} .implId=${params.impl}></component-docs-view>`,
    },
    // Documentação dos controllers extensíveis (@fzl/webcomponents-lit/controllers)
    {
      name: 'controllers',
      match: pattern('controllers'),
      title: 'Controllers',
      crumb: [{ label: 'Controllers' }],
      render: () => html`<controllers-view></controllers-view>`,
    },
    {
      name: 'controller',
      match: pattern('controllers/:id'),
      title: ({ params }) => findController(params.id)?.name ?? 'Controller',
      crumb: ({ params }) => [
        { label: 'Controllers', href: '#/controllers' },
        { label: findController(params.id)?.name ?? params.id },
      ],
      render: ({ params }) => html`<controller-docs-view .controllerId=${params.id}></controller-docs-view>`,
    },
    // Compatibilidade com rotas legadas do showcase: redireciona para a visão viva dos componentes
    {
      name: 'showcase',
      match: pattern('showcase'),
      title: 'Componentes',
      crumb: [{ label: 'Componentes' }],
      render: () => html`<components-view></components-view>`,
    },
    {
      name: 'showcase-component',
      match: pattern('showcase/:id'),
      title: ({ params }) => findComponent(params.id)?.name ?? 'Componente',
      crumb: ({ params }) => [
        { label: 'Componentes', href: '#/componentes' },
        { label: findComponent(params.id)?.name ?? params.id },
      ],
      render: ({ params }) =>
        html`<component-docs-view .component=${findComponent(params.id)}></component-docs-view>`,
    },
    // Rota dedicada para o Explorador de Malhas Territoriais IBGE & SIG
    {
      name: 'mapas',
      match: pattern('mapas'),
      title: 'Explorador de Malhas IBGE & SIG',
      crumb: [{ label: 'Mapas IBGE & SIG' }],
      render: () => {
        import('@fzl/webcomponents-lit/geo-explorer')
        return html`
          <div style="height: calc(100vh - 110px); min-height: 600px; padding: 12px; box-sizing: border-box;">
            <fzl-geo-explorer style="width: 100%; height: 100%;"></fzl-geo-explorer>
          </div>
        `
      },
    },
    // Rota dedicada para a página de Infraestrutura de Componentes (Dijit / dojo/store)
    {
      name: 'developers',
      match: (segments, query) =>
        pattern('developers')(segments, query) ?? pattern('desenvolvedores')(segments, query),
      title: 'Infraestrutura de Componentes',
      crumb: [{ label: 'Desenvolvedores' }],
      render: () => html`<developers-view></developers-view>`,
    },
    // Rotas de Testes Específicos de Acessibilidade (ARC Toolkit / WCAG 2.2 / LBI)
    {
      name: 'testes-acessibilidade',
      match: pattern('testes-acessibilidade'),
      title: 'Testes de Acessibilidade (ARC Toolkit)',
      crumb: [{ label: 'Testes de Acessibilidade' }],
      render: () => html`<a11y-overview-view></a11y-overview-view>`,
    },
    {
      name: 'testes-acessibilidade-estrutura',
      match: pattern('testes-acessibilidade/estrutura'),
      title: 'Estrutura & Semântica (ARC Toolkit)',
      crumb: [
        { label: 'Testes de Acessibilidade', href: '#/testes-acessibilidade' },
        { label: 'Estrutura & Semântica' },
      ],
      render: () => html`<a11y-structure-view></a11y-structure-view>`,
    },
    {
      name: 'testes-acessibilidade-formularios-midia',
      match: pattern('testes-acessibilidade/formularios-midia'),
      title: 'Formulários & Mídia (ARC Toolkit)',
      crumb: [
        { label: 'Testes de Acessibilidade', href: '#/testes-acessibilidade' },
        { label: 'Formulários & Mídia' },
      ],
      render: () => html`<a11y-forms-media-view></a11y-forms-media-view>`,
    },
    {
      name: 'testes-acessibilidade-teclado-foco',
      match: pattern('testes-acessibilidade/teclado-foco'),
      title: 'Teclado, Foco & Navegação (ARC Toolkit)',
      crumb: [
        { label: 'Testes de Acessibilidade', href: '#/testes-acessibilidade' },
        { label: 'Teclado & Foco' },
      ],
      render: () => html`<a11y-keyboard-focus-view></a11y-keyboard-focus-view>`,
    },
    {
      name: 'testes-acessibilidade-aria-live',
      match: pattern('testes-acessibilidade/aria-live'),
      title: 'ARIA & Regiões Vivas (ARC Toolkit)',
      crumb: [
        { label: 'Testes de Acessibilidade', href: '#/testes-acessibilidade' },
        { label: 'ARIA & Regiões Vivas' },
      ],
      render: () => html`<a11y-aria-live-view></a11y-aria-live-view>`,
    },
    {
      name: 'testes-acessibilidade-reflow-spacing',
      match: pattern('testes-acessibilidade/reflow-spacing'),
      title: 'Espaçamento, Reflow & Contraste (ARC Toolkit)',
      crumb: [
        { label: 'Testes de Acessibilidade', href: '#/testes-acessibilidade' },
        { label: 'Espaçamento & Reflow' },
      ],
      render: () => html`<a11y-reflow-spacing-view></a11y-reflow-spacing-view>`,
    },
  ],
  drawer: {
    sections: [
      {
        id: 'a11y-tests',
        label: 'Acessibilidade & Testes ARC',
        items: [
          { label: 'Visão Geral & Hub ARC', icon: 'accessibility_new', href: '#/testes-acessibilidade' },
          { label: 'Estrutura & Semântica', icon: 'account_tree', href: '#/testes-acessibilidade/estrutura' },
          { label: 'Formulários & Mídia', icon: 'input', href: '#/testes-acessibilidade/formularios-midia' },
          { label: 'Teclado & Navegabilidade', icon: 'keyboard', href: '#/testes-acessibilidade/teclado-foco' },
          { label: 'ARIA & Regiões Vivas', icon: 'record_voice_over', href: '#/testes-acessibilidade/aria-live' },
          { label: 'Espaçamento, Reflow & Contraste', icon: 'aspect_ratio', href: '#/testes-acessibilidade/reflow-spacing' },
        ],
      },
      {
        id: 'developers',
        label: 'Engenharia & Arquitetura',
        items: [
          { label: 'Infraestrutura de Componentes', icon: 'terminal', href: '#/developers' },
        ],
      },
      {
        id: 'controllers',
        label: 'Controllers (extensíveis)',
        items: [
          { label: 'Todos os controllers', icon: 'account_tree', href: '#/controllers' },
          ...controllers.map((controller) => ({
            label: controller.name,
            icon: controller.icon,
            href: `#/controllers/${controller.id}`,
          })),
        ],
      },
      {
        id: 'gis',
        label: 'Geoprocessamento & SIG',
        items: [
          { label: 'Explorador de Malhas IBGE', icon: 'map', href: '#/mapas' },
        ],
      },
      {
        id: 'componentes',
        label: 'Componentes (Multi-Engine)',
        items: [
          { label: 'Todos os componentes', icon: 'widgets', href: '#/componentes' },
          ...catalog.map((component) => ({
            label: component.name,
            icon: component.icon,
            href: `#/componentes/${component.id}`,
          })),
        ],
      },
    ],
  },
  // A demo não tem backend — onSubscribe só mostra a inscrição que um app
  // de verdade enviaria ao servidor. Para testar a chegada de um push, use
  // o botão "Push" do Chrome DevTools (Application > Service workers) no
  // `npm run serve`.
  push: {
    onSubscribe: (subscription) => console.log('[demo] guardar no backend:', subscription),
    onUnsubscribe: (subscription) => console.log('[demo] apagar do backend:', subscription.endpoint),
  },
  // Eventos do shell (lista completa em SHELL_EVENTS). Aqui só logam; um
  // app de verdade carrega/limpa dados do usuário, pausa a fila de
  // sincronização sem rede, recarrega a tela quando o PWA volta ao
  // primeiro plano... `debug: true` loga todos sem precisar listá-los.
  on: {
    'shell:ready': () => console.log('[demo] shell pronto'),
    'auth:login': ({ user, reason }) => console.log(`[demo] login de ${user.email} (${reason})`),
    'auth:logout': ({ user, reason }) => console.log(`[demo] logout de ${user.email} (${reason})`),
    'auth:signup': ({ user }) => console.log(`[demo] conta nova: ${user.email}`),
    'network:online': ({ kind }) => console.log(`[demo] conexão voltou${kind ? ` (${kind})` : ''}`),
    'network:offline': () => console.log('[demo] conexão caiu'),
    'network:change': ({ kind }) => console.log(`[demo] rede agora é ${kind}`),
    'route:change': ({ name, params, initial }) => console.log(`[demo] rota ${name}`, params, initial ? '(inicial)' : ''),
    'app:visible': () => console.log('[demo] app em primeiro plano'),
    'app:hidden': () => console.log('[demo] app em segundo plano'),
    'pwa:update-available': () => console.log('[demo] versão nova disponível'),
    'pwa:offline-ready': () => console.log('[demo] pronto para uso offline'),
    'pwa:installed': () => console.log('[demo] app instalado'),
    'consent:change': ({ consent }) => console.log(`[demo] consentimento: ${consent}`),
    'a11y:change': ({ preferences }) => console.log('[demo] acessibilidade:', preferences),
    'notification:new': ({ notification }) => console.log(`[demo] notificação: ${notification.title}`),
    'push:permission-change': ({ permission }) => console.log(`[demo] permissão de push: ${permission}`),
    'push:subscribed': () => console.log('[demo] push ativado'),
    'push:unsubscribed': () => console.log('[demo] push desativado'),
    'push:subscription-change': () => console.log('[demo] inscrição de push renovada'),
    'push:received': ({ title, body }) => console.log(`[demo] push recebido: ${title} — ${body}`),
    'push:clicked': ({ url, action }) => console.log(`[demo] push clicado (url: ${url}, ação: ${action})`),
    'backend:reachable': ({ backend }) => console.log(`[demo] backend ${backend} respondendo`),
    'backend:unreachable': ({ backend, error }) => console.log(`[demo] backend ${backend} fora: ${error}`),
    'backend:unauthorized': ({ backend }) => console.log(`[demo] backend ${backend}: 401, mandar para o login`),
    'wakelock:acquired': () => console.log('[demo] wake lock ativado (tela mantida acesa)'),
    'wakelock:released': ({ reason }) => console.log(`[demo] wake lock liberado (${reason})`),
    'wakelock:error': ({ error }) => console.log(`[demo] wake lock recusado (${error.name}: ${error.message})`),
    'wakelock:change': ({ enabled }) => console.log(`[demo] preferência de tela ativa: ${enabled}`),
    'webrtc:call-started': ({ roomId, mode }) => console.log(`[demo] WebRTC chamada iniciada (sala=${roomId}, modo=${mode})`),
    'webrtc:call-ended': ({ roomId, reason }) => console.log(`[demo] WebRTC chamada encerrada (sala=${roomId}, motivo=${reason})`),
    'webrtc:peer-connected': ({ peerId }) => console.log(`[demo] WebRTC peer conectado: ${peerId ?? '-'}`),
    'webrtc:peer-disconnected': ({ peerId }) => console.log(`[demo] WebRTC peer desconectado: ${peerId ?? '-'}`),
    'webrtc:data-received': ({ channel, kind }) => console.log(`[demo] WebRTC dados recebidos (${channel ?? 'default'}/${kind ?? 'text'})`),
    'webrtc:error': ({ error }) => console.log(`[demo] WebRTC erro (${error?.name}: ${error?.message})`),
  },
})
