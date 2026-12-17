# Edirom Connected Workspace

Web component for connecting multiple devices in a shared session via WebSocket: session creation, joining via ID or QR code, device management, and a synced per-client state.

## Usage

Expects `edirom-core-web-components` as a sibling directory (it provides `edirom-icon`).

```html
<script defer src="path/to/edirom-connected-workspace/edirom-connected-workspace.js" type="module"></script>

<edirom-connected-workspace
  ws-url="wss://example.com/ws"
  session="ABC123"
  invite-url="https://example.com/join/"
>
</edirom-connected-workspace>
```

## Attributes

| Attribute | Type | Description |
|---|---|---|
| `ws-url` | string | WebSocket server URL. Required for connection. |
| `session` | string | Session ID to auto-join on connect. When set, the component automatically joins the given session and opens the popover. Without it the component still takes its tab's place in a session back after a page reload (see "Page reloads"). |
| `invite-url` | string | Base URL used to generate invite links and QR codes. Combined with the current session ID. |
| `lang` | `en` \| `de` | Language of the UI. Defaults to `en`; unsupported values also fall back to `en`. Can be changed at any time — the open page is re-rendered. Already shown notifications keep their language. |

## Events

| Event | Detail | Description |
|---|---|---|
| `session-joined` | `{ sessionId, isCreatingSession, resumed }` | This client created or joined a session, or (`resumed: true`) took its place back after a page reload. |

## Methods

| Method | Description |
|---|---|
| `registerStateHandler({ keys, get, apply })` | Registers the host app's handler for a group of session-state keys. Returns a function that unregisters it. See below. |
| `updateState(patch)` | Reports that (part of) this client's state changed locally, e.g. `updateState({ connection: 'xyz' })`. See below. |
| `shareDocument(link)` | Hands a document over to another device of the session. Resolves with the outcome; see "Sending documents" below. |
| `registerDocumentHandler({ open })` | Registers how the host app opens a document another device sent here. Returns a function that unregisters it. See "Sending documents" below. |

| Property | Description |
|---|---|
| `sessionId` | Read-only. ID of the session this client is in, or `null`. Hosts add it to the URL when they navigate away themselves (e.g. `?session=ABC123`). |
| `canShare` | Read-only. `true` if a WebSocket server is configured (`ws-url`), i.e. a host should offer its "send to device" button. Being in a session is not required: `shareDocument` guides the user into one. |

## Page reloads

A reload, or a switch between two UIs of the same application (Desktop ⇄ Mobile), closes the WebSocket. Without help that means leaving the session and joining it again: everyone sees "left" and "joined", and a session with a single member would be gone for a moment.

Instead, the server keeps a member's place for a short grace period (default 10 s, `RECONNECT_GRACE_MS`) whenever its socket drops without it having left on purpose. The other members see the device as *reconnecting* — no notification. The new page takes the place back with a `resumeToken`:

- The token is handed out in `sessionJoined`, kept in `sessionStorage` (private to the tab, survives same-origin navigations) and sent with the `sessionId` on the next connection. The host app doesn't have to do anything.
- If the member doesn't return in time, the others get the usual "left" notification.
- Leaving, being removed or dissolving the session happens immediately, without a grace period.
- A connection without a valid token (new tab, expired, used up) simply joins as a new member, so adding `?session=…` to a URL is a harmless fallback when `sessionStorage` is blocked.

## Session state

The WebSocket server keeps a `state` per client and orchestrates it between clients:

- **`updateState`** (client → server): "my state changed". Other clients that don't have the new value yet are sent a `syncState`.
- **`syncState`** (server → client): "move to this state". A newly joined client always receives one with the current session state.

The host app keeps the actual values; the component only mirrors what the server knows for this client. Register a handler for a group of keys, and call `updateState` whenever a value settles locally:

```js
const workspace = document.querySelector('edirom-connected-workspace');

workspace.registerStateHandler({
  keys: ['edition', 'work', 'connection'],
  get: () => ({ edition, work, connection }),   // current values from the app's store
  apply: async (patch) => { /* move the app to patch.connection etc.; resolve when settled */ }
});

workspace.updateState({ connection: 'xyz' });   // null is a valid value
```

Notes:
- `updateState` is idempotent — values the server already knows are dropped, so it can be called generously.
- A `syncState` is applied through `apply` without being reported back. If the app couldn't reach the requested value, the actual value is reported once.
- A `syncState` that arrives before a handler is registered is kept and applied on `registerStateHandler`.
- The component reports the handlers' state automatically when a session is created, and after the initial `syncState` of a joined session.
- Which keys exist, and whether they're shared with other clients, is defined by `STATE_SCHEMA` in the ws-server.

## Sending documents

A document — a link such as `xmldb:exist:///db/apps/edition/sources/source1.xml#measure12` — can be handed over to another device of the session: it opens there and closes here. Everything general happens in the component; the host only tells it which link it shows and opens what it receives.

```js
// Sender: e.g. the "share" button of a document window
const result = await workspace.shareDocument(currentLink);
if (result.status === 'sent') {
    closeTheDocument();
    if (result.returnLink) openInItsPlace(result.returnLink);   // the target gave back what it had open
}

// Receiver
workspace.registerDocumentHandler({
    open: async (link, { fromName }) => {
        if (!canOpen(link)) return { opened: false, reason: 'notReady' };
        const returnLink = appShowsOnlyOneDocument ? currentLink : null;   // handed back in exchange
        await openTheDocument(link);
        return { opened: true, returnLink };
    }
});
```

What `shareDocument` does depends on the session:

| situation | what happens | result |
|---|---|---|
| not in a session (or the server is unreachable) | popover opens on its start (or failure) page, red toast | `cancelled` / `notInSession` |
| alone in the session | popover opens on the session information (with "Add new device"), red toast | `cancelled` / `noOtherDevices` |
| exactly one other member | sent to it straight away; if it is reconnecting, red toast instead | `sent`, or `failed` / `targetUnavailable` |
| two or more other members | popover opens on the "Send to device" page; the user picks a device (reconnecting ones are greyed out) or closes the popover | `sent`, `failed`, or `cancelled` / `cancelled` |

The host only closes its document on `status: 'sent'`: by then the target has confirmed it opened it. Otherwise the document stays where it is, and a red toast tells the user why (target unreachable, left the session, did not respond, could not open it). A green toast confirms the transfer on both devices. A second call while a transfer is running resolves as `cancelled` / `busy`. Received documents are passed to `open` one at a time; without a registered handler they are refused.

Known limit: if the *sender* reloads its page between sending and the confirmation, the document ends up open on both devices (and a document the target handed back in exchange is not opened anywhere).

## Wire protocol

[`ws-protocol.js`](ws-protocol.js) is the single source of truth for every JSON message exchanged with `edirom-ws-server` over the WebSocket — both this component and the server load this exact file (the server vendors this repo as a git submodule and loads it via dynamic `import()`, since the server is CommonJS). Changing the protocol means editing `ws-protocol.js` once; both ends pick it up automatically. This section is a human-readable overview; the code is authoritative if the two ever disagree.

### Connecting

The WebSocket upgrade URL carries these query parameters (see `CONNECT_PARAMS`, `buildConnectUrl`, `buildPingUrl`):

| param | purpose |
|---|---|
| `protocolVersion` | **required**, must equal `PROTOCOL_VERSION` in `ws-protocol.js`. A missing or different value is answered with `error`/`protocolMismatch` and the socket is closed — also for `ping=true`, so the availability check already reveals an incompatible server. Bump `PROTOCOL_VERSION` whenever a change to `ws-protocol.js` would make an older client and a newer server (or vice versa) misunderstand each other. |
| `ping` | `true` → lightweight health check; server replies `pong` and closes. No session is touched. |
| `sessionId` | join an existing session (case-insensitive, 6-character code). Omit to create a new session. |
| `clientName` | display name for this client. The server strips control characters and truncates to 64 characters (also on `updateClientName`). |
| `deviceType` | free-form device label (server strips control characters and truncates to 32 characters). |
| `resumeToken` | optional, together with `sessionId`: the token from this tab's last `sessionJoined`. If the server holds that member's place (see "Page reloads"), the connection takes it over instead of joining as a new member. Anything else is not an error — it joins normally. |

`buildConnectUrl` and `buildPingUrl` add `protocolVersion` automatically.

### Server → client messages

| message | shape | when |
|---|---|---|
| `sessionJoined` | `{ response, sessionId, clientId, sessionData, resumeToken, resumed }` | right after this client creates or joins a session. `resumeToken` is private to this client and renewed on every connection. `resumed` is true if the client took its place back after a reload — then nobody was told it left, and the initial `syncState` carries the state held for it meanwhile |
| `clientConnected` | `{ response, clientData, sessionData }` | another member joined |
| `clientDisconnected` | `{ response, clientData, sessionData }` | another member left (including: did not come back within the grace period) |
| `sessionDataUpdated` | `{ response, sessionData }` | another member renamed itself, or its `status` changed (`connected` ⇄ `reconnecting`) |
| `clientRemoved` | `{ response }` | this client was kicked; the socket is closed right after |
| `sessionDissolved` | `{ response }` | the session ended; the socket is closed right after |
| `serverShutdown` | `{ response }` | the server process itself is shutting down (restart/deploy, or a last-resort crash recovery); the socket is closed right after |
| `error` | `{ response, reason, ...details }` | the server refused the connection; `reason` is one of `ERROR_REASONS` — `sessionNotFound`, `sessionFull` (session at its member limit), `serverFull` (server at its session limit), `protocolMismatch` (carries `serverVersion`). The socket is closed right after |
| `pong` | `{ response }` | reply to a `ping=true` health check |
| `syncState` | `{ type, payload: { patch } }` | a shared-state change (see "Session state" above). Always sent once to a joiner, possibly with an empty `patch` |
| `incomingDocument` | `{ response, transferId, fromClientId, fromName, link }` | another member sends this client a document; answer with `documentResult` |
| `documentTransferResult` | `{ response, transferId, delivered, reason, detail, returnLink, targetName }` | the outcome of this client's `sendDocument`. `reason` is one of `TRANSFER_FAILURE_REASONS` (`targetNotFound`, `targetUnavailable`, `targetLeft`, `timeout`, `rejected`, `invalid`); for `rejected`, `detail` is the target's own reason. `returnLink` is a document the target gave back in exchange, or `null` |

`sessionData` is always `{ sessionMembers: [{ id, metadata: { name, deviceType }, status }, ...] }`; `status` is `connected` or `reconnecting` (`MEMBER_STATUS`). `clientData` is always `{ id, metadata: { name, deviceType } }`.

### Client → server messages

| message | shape | effect |
|---|---|---|
| `updateClientName` | `{ message, clientName }` | renames this client |
| `removeClient` | `{ message, clientId }` | kicks the named client |
| `dissolveSession` | `{ message }` | ends the session for everyone |
| `updateState` | `{ type, payload: { patch, cause? } }` | reports a state change (see "Session state" above) |
| `sendDocument` | `{ message, transferId, targetClientId, link }` | sends a document to another member. The server refuses a target that is not in the session or is reconnecting, and answers in any case with `documentTransferResult` (at the latest after its timeout, default 15 s) |
| `documentResult` | `{ message, transferId, opened, reason, returnLink }` | the target's answer to `incomingDocument` |

Unknown `message`/`type` values are ignored by the server (a warning is logged there for an unrecognized `type`).

A client that sends messages faster than the server's rate limit (default: 40/s sustained, bursts of 80) is disconnected with WebSocket close code `1008`. A server that is at its total connection limit refuses the upgrade itself with HTTP `503`.

## Styling

Themed via CSS custom properties, overridable on the element or any ancestor:

| Custom property | Default | Description |
|---|---|---|
| `--primary-color` | `#000000` | Primary text and icon color |
| `--secondary-color` | `#cacaca` | Background of headers, buttons and interactive elements |
| `--tertiary-color` | `#ffffff` | Background of the content area |
| `--quaternary-color` | `--secondary-color` | Color of the disconnected status icon |

```css
edirom-connected-workspace {
  --primary-color: #232a44;
  --secondary-color: #e9d9af;
  --tertiary-color: #faf6f0;
}
```

## Dependencies

- **[`edirom-icon`](https://github.com/Edirom/edirom-core-web-components)** — icon rendering. Imported as `../edirom-core-web-components/src/edirom-icon.js`, so it must be present next to this component.

Bowser and qrcode-generator are injected into the host `<head>` automatically — no separate `<script>` tags needed.

- [Bowser](https://github.com/lancedikson/bowser) — browser/OS detection (`vendor/bowser-es5.js`).
- [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) — QR code generation (`vendor/qrcode.js`).
