# `<fzl-webrtc-call>` — Chamada Áudio/Vídeo, Compartilhamento de Tela & Chat P2P

Widget Web Component para videoconferência P2P 1:1 com suporte a câmera, microfone, troca de câmera, compartilhamento de tela (`getDisplayMedia` + `replaceTrack`), chat P2P em `RTCDataChannel` e quatro modos de sinalização (`broadcast`, `manual` serverless, `websocket` e `custom`).

> Parte integrante do opt-in WebRTC documentado em [ADR-010](../architecture/010-webrtc-opt-in-architecture.md).

---

## Importação

```ts
import '@fzl/webcomponents-lit/webrtc-call'
```

---

## Exemplo de Uso

```html
<fzl-webrtc-call
  signaling-mode="manual"
  room-id="comite-investimentos"
  display-name="Analista FZL"
  ice-servers="stun:stun.l.google.com:19302"
  enable-screen-share
  enable-chat
></fzl-webrtc-call>
```

---

## API Reference

<!-- CEM:START -->

### `<fzl-webrtc-call>` — Lit (`@fzl/webcomponents-lit`)

Componente completo de Chamada Áudio/Vídeo, Compartilhamento de Tela e Chat P2P WebRTC (`fzl-webrtc-call`).

Suporta sinalização plugável (`broadcast` entre abas, `manual` 100% serverless por código/link,
`websocket` para backend de salas ou `custom` via `signalingAdapter`).

#### Attributes & Properties
| Attribute | Property | Type | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `signaling-mode` | `signalingMode` | `FzlSignalingMode` | `'broadcast'` | Modo de sinalização P2P |
| `signaling-url` | `signalingUrl` | `string` | `''` | URL WebSocket (quando signaling-mode='websocket') |
| `room-id` | `roomId` | `string` | `'sala-fzl'` | Identificador da sala |
| `display-name` | `displayName` | `string` | `'Participante'` | Nome exibido no chat e badges |
| `ice-servers` | `iceServers` | `string` | `DEFAULT_STUN_SERVER` | Servidores STUN/TURN |
| `audio-only` | `audioOnly` | `boolean` | `false` | Opera apenas com áudio sem ativar câmera |
| `enable-screen-share` | `enableScreenShare` | `boolean` | `true` | Habilita compartilhamento de tela |
| `enable-chat` | `enableChat` | `boolean` | `true` | Habilita painel lateral/inferior de chat P2P via DataChannel |

#### Events
| Event Name | Detail Type | Description |
| :--- | :--- | :--- |
| `fzl-webrtc-call-start` | `CustomEvent<{ roomId: string; mode: string }>` | Chamada iniciada |
| `fzl-webrtc-call-end` | `CustomEvent<{ roomId: string; reason: string }>` | Chamada encerrada |
| `fzl-webrtc-peer-connected` | `CustomEvent<{ peerId: string \| null; roomId: string }>` | Par remoto conectado |
| `fzl-webrtc-peer-disconnected` | `CustomEvent<{ peerId: string \| null; reason: string }>` | Par remoto desconectado |
| `fzl-webrtc-message` | `CustomEvent` | Mensagem de chat recebida ou enviada |
| `fzl-webrtc-error` | `CustomEvent` | Erro de conexão ou mídia |

#### CSS Shadow Parts (`::part`)
| Part Name | Description |
| :--- | :--- |
| `container` | Contêiner raiz do widget de chamada |
| `stage` | Palco de vídeo remoto e PiP local |
| `toolbar` | Barra de controles de mídia e chamada |

<!-- CEM:END -->
