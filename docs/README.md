# FZL Web Components — Documentation Hub

Welcome to the documentation hub for `fzl-fund-ui-widgets-components`. This directory is structured using a **Docs-as-Code** workflow so that our documentation stays strictly synchronized with the implementation across all three Web Component approaches (`webcomponents-es6`, `webcomponents-lit`, and `webcomponents-angular`).

---

## How We Keep Documentation Synchronized

Every widget follows a 4-step lifecycle:

```mermaid
flowchart LR
    Step1["1. Component Spec\n(docs/components/<widget>.md)"] --> Step2["2. TypeScript + JSDoc\n(@customElement, @attr, @fires)"]
    Step2 --> Step3["3. CEM Analyzer\n(custom-elements.json)"]
    Step3 --> Step4["4. Auto-Sync Docs & Storybook\n(npm run docs:sync)"]
```

1. **Specification First (`docs/components/<name>.md`):** Before coding a new widget, copy [`_template.md`](./components/_template.md) to define the UX purpose, functional requirements, and target attributes/events across ES6, Lit, and Angular.
2. **Code with Rich JSDoc Annotations:** Document attributes, properties, custom events, slots, CSS variables, and Shadow DOM parts directly in the TypeScript component class.
3. **Custom Elements Manifest (`npm run analyze`):** Generates standards-compliant `custom-elements.json` files inside each package.
4. **Automated Markdown Sync (`npm run docs:sync`):** Injects the generated API tables between `<!-- CEM:START -->` and `<!-- CEM:END -->` markers in `docs/components/<name>.md`.

---

## Contents

### Architecture Decision Records (`docs/architecture/`)
- [ADR-001: Monorepo Workspace & Multi-Engine Web Components](./architecture/001-monorepo-and-tech-stack.md)
- [ADR-002: Design Tokens, Shadow DOM Encapsulation & Form Participation](./architecture/002-design-tokens-and-shadow-dom.md)
- [ADR-003: Appshell Lit dentro do monorepo](./architecture/003-appshell-in-monorepo.md)
- [ADR-004: Internationalization (i18n) & Localization (l10n) Architecture](./architecture/004-internationalization-and-localization.md)
- [ADR-005: Shared Widget Core, Utilities, and Mixins (`@fzl/core`)](./architecture/005-widget-core-and-mixins.md)
- [ADR-006: Reactive Store & State Management Architecture](./architecture/006-reactive-store-and-data-model.md)
- [ADR-007: Plataformas de Gestão de Consentimento (CMPs), Cookiebot e Alternativas Livres](./architecture/007-consent-management-platforms-and-cookiebot.md)
- [ADR-008: Arquitetura de Acessibilidade (WCAG 2.2 / LBI), Leitor de Texto em Voz Alta (TTS) e Catálogo de Widgets](./architecture/008-accessibility-architecture-and-widgets.md)
- [ADR-009: Testabilidade de Acessibilidade (Accessibility Testability), ARC Toolkit e Normas Regulatórias (WCAG 2.2, WAI-ARIA 1.2, LBI)](./architecture/009-accessibility-testability-and-arc-toolkit.md)
- [ADR-010: Arquitetura Opt-In de WebRTC (Áudio, Vídeo, Tela e P2P `RTCDataChannel`)](./architecture/010-webrtc-opt-in-architecture.md)

### Feature Roadmaps & Planning (`docs/roadmap/`)
- [Internationalization (i18n) & Localization (l10n) Roadmap](./roadmap/i18n-roadmap.md)

### Integration Guides (`docs/guides/`)
- [Consuming `<fzl-*>` Widgets in Host Applications (Angular, React, Vue, Plain HTML)](./guides/host-integration.md)
- [AppShell Deployment, Release Strategy & Rollback Guide](../appshell-lit/documentation/deploy.md)

### Controllers (`docs/controllers/`)
- [`FzlWebRtcController` — Controller Reativo WebRTC & Sinalização Plugável](./controllers/webrtc.md)

### Component Specifications (`docs/components/`)
- [Component Specification Template (`_template.md`)](./components/_template.md)
- [`<fzl-webrtc-call>` — Chamada Áudio/Vídeo, Compartilhamento de Tela & Chat P2P](./components/webrtc-call.md)
- [`<fzl-webrtc-device-check>` — Diagnóstico de Câmera, Microfone & STUN/ICE](./components/webrtc-device-check.md)
- [`<fzl-webrtc-data-channel>` — Canal de Dados, JSON & Transferência P2P de Arquivos](./components/webrtc-data-channel.md)
