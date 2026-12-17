// Single source of truth for the WebSocket wire protocol shared between
// edirom-ws-server and this component. Zero dependencies (no DOM, no
// imports) so it can be loaded as-is by both a browser ES module and a
// Node.js script (via dynamic import()).
//
// Layout of this file, top to bottom: connecting, then messages the server
// sends, then messages the client sends, then error reasons, then the two
// generic build/matches helpers that work with any message name from either
// table. To add a message: add one entry to the matching table below — no
// other part of this file needs to change.

// -----------------------------------------------------------------------
// Connecting — query params on the initial WebSocket upgrade URL, before
// any JSON message is exchanged.
// -----------------------------------------------------------------------

// Bump this whenever a change to this file would make an older client and a
// newer server (or vice versa) misunderstand each other. The server rejects
// any connection whose `protocolVersion` differs (see ERROR_REASONS.protocolMismatch),
// including one that sends none.
export const PROTOCOL_VERSION = 3;

export const CONNECT_PARAMS = {
    ping: 'ping',
    sessionId: 'sessionId',
    clientName: 'clientName',
    deviceType: 'deviceType',
    protocolVersion: 'protocolVersion',
    // Secret handed out in `sessionJoined`. Sent together with `sessionId` after a
    // page reload to take over the place the previous page of this tab kept in
    // the session (see RECONNECTING below). An unknown/expired token is not an
    // error — the connection simply joins as a new member.
    resumeToken: 'resumeToken'
};

export function buildConnectUrl(wsUrl, { clientName, deviceType, sessionId, resumeToken } = {}) {
    const params = new URLSearchParams({
        [CONNECT_PARAMS.protocolVersion]: PROTOCOL_VERSION,
        [CONNECT_PARAMS.clientName]: clientName,
        [CONNECT_PARAMS.deviceType]: deviceType
    });
    if (sessionId) params.set(CONNECT_PARAMS.sessionId, sessionId);
    if (sessionId && resumeToken) params.set(CONNECT_PARAMS.resumeToken, resumeToken);
    return `${wsUrl}?${params.toString()}`;
}

export function buildPingUrl(wsUrl) {
    const params = new URLSearchParams({
        [CONNECT_PARAMS.ping]: 'true',
        [CONNECT_PARAMS.protocolVersion]: PROTOCOL_VERSION
    });
    return `${wsUrl}?${params.toString()}`;
}

// -----------------------------------------------------------------------
// Messages the server sends to the client.
// Registry key == the value carried in `channel` on the wire.
// -----------------------------------------------------------------------

export const MESSAGES_TO_CLIENT = {
    // Sent right after this client creates or joins a session.
    // `resumeToken` is private to this client (never part of sessionData) and
    // is replaced by a fresh one on every connection. `resumed` is true when
    // the client took over its previous place after a page reload: nobody else
    // was told it left. The initial `syncState` that follows carries the state
    // the server held for this member meanwhile (only values that were ever
    // set, so a member that never reported anything is not reset to defaults).
    sessionJoined: {
        channel: 'response',
        build: ({ sessionId, clientId, sessionData, resumeToken, resumed = false }) => ({ response: 'sessionJoined', sessionId, clientId, sessionData, resumeToken, resumed })
    },
    // Sent to existing members when someone joins.
    clientConnected: {
        channel: 'response',
        build: ({ clientData, sessionData }) => ({ response: 'clientConnected', clientData, sessionData })
    },
    // Sent to remaining members when someone leaves.
    clientDisconnected: {
        channel: 'response',
        build: ({ clientData, sessionData }) => ({ response: 'clientDisconnected', clientData, sessionData })
    },
    // Sent to other members after a client renames itself, and whenever a
    // member's `status` changes (see RECONNECTING).
    sessionDataUpdated: {
        channel: 'response',
        build: ({ sessionData }) => ({ response: 'sessionDataUpdated', sessionData })
    },
    // Sent to a client another member kicked, right before the server closes its socket.
    clientRemoved: {
        channel: 'response',
        build: () => ({ response: 'clientRemoved' })
    },
    // Sent to every member when the session is dissolved, right before the server closes their sockets.
    sessionDissolved: {
        channel: 'response',
        build: () => ({ response: 'sessionDissolved' })
    },
    // Sent to every connected client right before the server process itself
    // shuts down (a deploy/restart, or as a last resort after an unexpected
    // error) — distinct from sessionDissolved, which means a session ended
    // while the server keeps running. The socket is closed right after.
    serverShutdown: {
        channel: 'response',
        build: () => ({ response: 'serverShutdown' })
    },
    // Sent, then the socket is closed, when the server refuses a connection
    // (unknown sessionId, full session/server, incompatible protocol version).
    // `reason` is one of ERROR_REASONS; `details` are reason-specific extra
    // fields (protocolMismatch carries `serverVersion`).
    error: {
        channel: 'response',
        build: ({ reason, ...details }) => ({ response: 'error', reason, ...details })
    },
    // Reply to a ping=true health check.
    pong: {
        channel: 'response',
        build: () => ({ response: 'pong' })
    },
    // Pushes a shared-state change to a client. Always sent once to a joiner
    // (possibly with an empty patch) so it knows its initial state is settled.
    syncState: {
        channel: 'type',
        build: ({ patch }) => ({ type: 'syncState', payload: { patch } })
    },
    // Another member sends this client a document (see DOCUMENT TRANSFER). The
    // client answers with documentResult, carrying the same transferId.
    incomingDocument: {
        channel: 'response',
        build: ({ transferId, fromClientId, fromName, link }) => ({ response: 'incomingDocument', transferId, fromClientId, fromName, link })
    },
    // The outcome of this client's sendDocument. `delivered` is true once the
    // target opened the document; otherwise `reason` is one of
    // TRANSFER_FAILURE_REASONS, and for `rejected` the target's own reason is
    // passed on as `detail`. `returnLink` is a document the target sent back
    // in exchange (it can show only one at a time), or null.
    documentTransferResult: {
        channel: 'response',
        build: ({ transferId, delivered, reason = null, detail = null, returnLink = null, targetName = null }) => ({ response: 'documentTransferResult', transferId, delivered, reason, detail, returnLink, targetName })
    }
};

// -----------------------------------------------------------------------
// Messages the client sends to the server.
// Declaration order matters here: server-side dispatch precedence depends
// on 'message'-channel entries appearing before 'type'-channel ones — do
// not let a formatter/linter alphabetize this object.
// -----------------------------------------------------------------------

export const MESSAGES_TO_SERVER = {
    // Renames this client; other members get sessionDataUpdated.
    updateClientName: {
        channel: 'message',
        build: ({ clientName }) => ({ message: 'updateClientName', clientName })
    },
    // Kicks the named client (by id) from the session.
    removeClient: {
        channel: 'message',
        build: ({ clientId }) => ({ message: 'removeClient', clientId })
    },
    // Ends the session for everyone.
    dissolveSession: {
        channel: 'message',
        build: () => ({ message: 'dissolveSession' })
    },
    // Sends a document (a link such as `xmldb:exist:///db/…/doc.xml#id`) to
    // another member of the session, see DOCUMENT TRANSFER. `transferId` is
    // chosen by the sender and comes back in documentTransferResult.
    sendDocument: {
        channel: 'message',
        build: ({ transferId, targetClientId, link }) => ({ message: 'sendDocument', transferId, targetClientId, link })
    },
    // The target's answer to incomingDocument: whether it opened the document.
    // `reason` says why not (free text for the sender's host, e.g. 'notReady').
    // `returnLink` is a document the target hands back in exchange, or null.
    documentResult: {
        channel: 'message',
        build: ({ transferId, opened, reason = null, returnLink = null }) => ({ message: 'documentResult', transferId, opened, reason, returnLink })
    },
    // Reports a client-side state change. `cause: 'syncResult'` marks a client
    // reporting what it actually applied after a syncState push — the server
    // stores it but never fans it back out. Any other/absent cause is a
    // user-driven change, pushed to other members as syncState.
    updateState: {
        channel: 'type',
        build: ({ patch, cause }) => ({ type: 'updateState', payload: cause ? { patch, cause } : { patch } })
    }
};

// -----------------------------------------------------------------------
// Error reasons — the `reason` field of an `error` message.
// -----------------------------------------------------------------------

export const ERROR_REASONS = {
    // The requested sessionId doesn't match a live session.
    sessionNotFound: 'sessionNotFound',
    // The connection's protocolVersion differs from the server's (also sent in reply to a ping).
    protocolMismatch: 'protocolMismatch',
    // The server is at its session limit, so no new session can be created.
    serverFull: 'serverFull',
    // The requested session is at its member limit.
    sessionFull: 'sessionFull'
};

// -----------------------------------------------------------------------
// RECONNECTING — member status. Every entry of `sessionData.sessionMembers`
// carries a `status`.
//
// When a member's socket drops without that member having left on purpose
// (page reload, switching between the Desktop and Mobile UI, a network
// blip), the server keeps their place for a short grace period instead of
// removing them: `status` becomes 'reconnecting' (announced with
// sessionDataUpdated, not clientDisconnected). If the member returns with its
// resumeToken in time, it goes back to 'connected' and nobody sees a
// leave/join. Otherwise the normal clientDisconnected follows after the
// grace period.
// -----------------------------------------------------------------------

export const MEMBER_STATUS = {
    connected: 'connected',
    reconnecting: 'reconnecting'
};

// -----------------------------------------------------------------------
// DOCUMENT TRANSFER — handing a document over to another member.
//
//   sender  --sendDocument-------------->  server
//   server  --incomingDocument---------->  target
//   target  --documentResult------------>  server   (after trying to open it)
//   server  --documentTransferResult---->  sender
//
// The sender closes its document only once `delivered` is true, so nothing
// is lost when the target can't take it. The server refuses right away
// when the target isn't in the session or is reconnecting, reports
// `targetLeft` when the target drops before answering, and `timeout` when
// it doesn't answer within its time limit. A target that can show only one
// document at a time sends the one it had open back as `returnLink`.
// -----------------------------------------------------------------------

export const TRANSFER_FAILURE_REASONS = {
    // No member with targetClientId in the sender's session.
    targetNotFound: 'targetNotFound',
    // The target is reconnecting (no socket right now).
    targetUnavailable: 'targetUnavailable',
    // The target left or lost its connection before answering.
    targetLeft: 'targetLeft',
    // The target didn't answer in time.
    timeout: 'timeout',
    // The target answered that it could not open the document (see `detail`).
    rejected: 'rejected',
    // Malformed request: missing/oversized fields, the sender itself as target, a reused transferId.
    invalid: 'invalid'
};

// Upper bounds the server enforces on client-supplied transfer fields.
export const TRANSFER_LIMITS = {
    maxLinkLength: 2048,
    maxTransferIdLength: 64,
    maxReasonLength: 64
};

// -----------------------------------------------------------------------
// Building and reading messages — work with any name from either table
// above, so callers don't need to know or care which direction it's for.
// -----------------------------------------------------------------------

function definitionFor(name) {
    const def = MESSAGES_TO_CLIENT[name] ?? MESSAGES_TO_SERVER[name];
    if (!def) throw new Error(`Unknown protocol message "${name}"`);
    return def;
}

export function build(name, args = {}) {
    return definitionFor(name).build(args);
}

export function matches(raw, name) {
    const def = definitionFor(name);
    return raw != null && raw[def.channel] === name;
}
