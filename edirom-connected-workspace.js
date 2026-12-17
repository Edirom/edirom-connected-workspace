import '../edirom-core-web-components/src/edirom-icon.js';
import * as protocol from './ws-protocol.js';

console.log("Connected Workspace Web Component loaded");

// Resolve the component's own script URL at definition time, so we can
// locate vendor libraries relative to ourselves even when the component
// is deployed at an unknown path.
const _COMPONENT_BASE = (() => {
    // Classic <script> tag
    if (document.currentScript) {
        return new URL('.', document.currentScript.src).href;
    }
    // ES module (imported or loaded with type="module")
    try {
        if (import.meta.url) {
            return new URL('.', import.meta.url).href;
        }
    } catch (_) { }
    return '';
})();


const DEFAULT_LANGUAGE = 'en';

// sessionStorage key for this tab's place in a session (see "Session resume").
const STORAGE_KEY = 'edirom-connected-workspace:session';

const TRANSLATIONS = {

    en: {
        // Header & navigation
        'header.title': 'Connected Workspace',
        'button.open': 'Connected Workspace',
        'button.back': 'Back',
        'button.close': 'Close',

        // Device (name, type)
        'device.editName': 'Edit device name',
        'device.type.mobile': 'Smartphone',
        'device.type.tablet': 'Tablet',
        'device.type.desktop': 'Computer',
        'device.type.tv': 'TV',
        'device.type.unknown': 'Unknown device type',
        'member.reconnecting': 'Reconnecting…',

        // Start page
        'initial.deviceName': 'Device name:',
        'initial.createSession': 'Create session',
        'initial.joinSession': 'Join session',
        'initial.intro': 'The Connected Workspace lets you use the digital edition on several devices at the same time.',

        // Join page
        'join.enterSessionId': 'Enter session ID:',

        // Session information page
        'session.title': 'Session information',
        'session.devices': 'Devices',
        'session.addDevice': 'Add new device',
        'session.leave': 'Leave session',
        'session.leaveConfirm': 'Do you really want to leave this session?',
        'session.dissolve': 'Dissolve session',
        'session.dissolveConfirm': 'Do you really want to dissolve this session?',

        // Members list
        'member.remove': 'Remove device',
        'member.removeConfirm': 'Do you really want to remove the device "{name}"?',
        'member.unknown': 'Unknown device',

        // Invite page
        'invite.sessionId': 'Session ID',
        'invite.qrCode': 'QR code',
        'invite.url': 'URL',
        'invite.copyUrl': 'Copy URL',
        'invite.copied': 'Copied!',
        'invite.share': 'Share',

        // Connection failed page
        'failed.noConnection': 'The connection to the server could not be established.',
        'failed.retry': 'Try again',

        // Notifications
        'notify.sessionCreated': 'Session created.',
        'notify.joined': 'Joined successfully.',
        'notify.clientJoined': '"{name}" joined the session.',
        'notify.clientLeft': '"{name}" left the session.',
        'notify.sessionDissolved': 'The session was dissolved.',
        'notify.removed': 'Your device was removed from the session.',
        'notify.left': 'You left the session.',
        'notify.connectionLost': 'Connection lost.',
        'notify.connectionSuccess': 'Connection to the server established.',
        'notify.connectionFailed': 'Could not connect to the server.',
        'notify.serverShutdown': 'The server for the Connected Workspace is temporarily unavailable.',
        'notify.sessionNotFound': 'This session ID does not exist.',
        'notify.sessionFull': 'This session is full.',
        'notify.serverFull': 'The server is currently busy. Please try again later.',
        'notify.incompatible': 'Client and server are not compatible. Please reload the page.',

        // Sending a document to another device
        'share.title': 'Send to device',
        'share.noTargets': 'There is no other device in this session.',
        'share.notInSession': 'Join a session first to send documents to other devices.',
        'share.noOtherDevices': 'There is no other device in this session yet.',
        'share.sent': 'Sent to "{name}".',
        'share.swapped': 'Swapped documents with "{name}".',
        'share.received': 'Document received from "{name}".',
        'share.failed.unavailable': '"{name}" cannot be reached right now.',
        'share.failed.timeout': '"{name}" did not respond. The document stays open here.',
        'share.failed.left': '"{name}" is no longer in the session.',
        'share.failed.rejected': '"{name}" could not open the document.',
        'share.failed.generic': 'The document could not be sent.',
    },

    de: {
        // Header & navigation
        'header.title': 'Vernetzte Arbeitsumgebung',
        'button.open': 'Vernetzte Arbeitsumgebung',
        'button.back': 'Zurück',
        'button.close': 'Schließen',

        // Device (name, type)
        'device.editName': 'Gerätename bearbeiten',
        'device.type.mobile': 'Smartphone',
        'device.type.tablet': 'Tablet',
        'device.type.desktop': 'Computer',
        'device.type.tv': 'Fernseher',
        'device.type.unknown': 'Unbekannter Gerätetyp',
        'member.reconnecting': 'Verbindung wird wiederhergestellt …',

        // Start page
        'initial.deviceName': 'Gerätename:',
        'initial.createSession': 'Sitzung erstellen',
        'initial.joinSession': 'Sitzung beitreten',
        'initial.intro': 'Mit der vernetzten Arbeitsumgebung können Sie die digitale Edition auf mehreren Geräten gleichzeitig nutzen.',

        // Join page
        'join.enterSessionId': 'Sitzungs-ID eingeben:',

        // Session information page
        'session.title': 'Sitzungsinformationen',
        'session.devices': 'Geräte',
        'session.addDevice': 'Neues Gerät hinzufügen',
        'session.leave': 'Sitzung verlassen',
        'session.leaveConfirm': 'Möchten Sie diese Sitzung wirklich verlassen?',
        'session.dissolve': 'Sitzung auflösen',
        'session.dissolveConfirm': 'Möchten Sie diese Sitzung wirklich auflösen?',

        // Members list
        'member.remove': 'Gerät entfernen',
        'member.removeConfirm': 'Möchten Sie das Gerät "{name}" wirklich entfernen?',
        'member.unknown': 'Unbekanntes Gerät',

        // Invite page
        'invite.sessionId': 'Sitzungs-ID',
        'invite.qrCode': 'QR-Code',
        'invite.url': 'URL',
        'invite.copyUrl': 'URL kopieren',
        'invite.copied': 'Kopiert!',
        'invite.share': 'Teilen',

        // Connection failed page
        'failed.noConnection': 'Die Verbindung zum Server konnte nicht hergestellt werden.',
        'failed.retry': 'Erneut versuchen',

        // Notifications
        'notify.sessionCreated': 'Sitzung wurde erstellt.',
        'notify.joined': 'Erfolgreich beigetreten.',
        'notify.clientJoined': '"{name}" ist der Sitzung beigetreten.',
        'notify.clientLeft': '"{name}" hat die Sitzung verlassen.',
        'notify.sessionDissolved': 'Die Sitzung wurde aufgelöst.',
        'notify.removed': 'Dein Gerät wurde aus der Sitzung entfernt.',
        'notify.left': 'Du hast die Sitzung verlassen.',
        'notify.connectionLost': 'Verbindung unterbrochen.',
        'notify.connectionSuccess': 'Verbindung zum Server erfolgreich.',
        'notify.connectionFailed': 'Verbindung konnte nicht hergestellt werden.',
        'notify.serverShutdown': 'Der Server für die Vernetzte Arbeitsumgebung steht kurzfristig nicht zur Verfügung.',
        'notify.sessionNotFound': 'Diese Sitzungs-ID existiert nicht.',
        'notify.sessionFull': 'Diese Sitzung ist voll.',
        'notify.serverFull': 'Der Server ist derzeit ausgelastet. Bitte versuchen Sie es später erneut.',
        'notify.incompatible': 'Client und Server sind nicht kompatibel. Bitte laden Sie die Seite neu.',

        // Dokument an ein anderes Gerät senden
        'share.title': 'An Gerät senden',
        'share.noTargets': 'In dieser Sitzung befindet sich kein anderes Gerät.',
        'share.notInSession': 'Treten Sie zuerst einer Sitzung bei, um Dokumente an andere Geräte zu senden.',
        'share.noOtherDevices': 'In dieser Sitzung befindet sich noch kein anderes Gerät.',
        'share.sent': 'An "{name}" gesendet.',
        'share.swapped': 'Dokumente mit "{name}" getauscht.',
        'share.received': 'Dokument von "{name}" empfangen.',
        'share.failed.unavailable': '"{name}" ist gerade nicht erreichbar.',
        'share.failed.timeout': '"{name}" hat nicht geantwortet. Das Dokument bleibt hier geöffnet.',
        'share.failed.left': '"{name}" ist nicht mehr in der Sitzung.',
        'share.failed.rejected': '"{name}" konnte das Dokument nicht öffnen.',
        'share.failed.generic': 'Das Dokument konnte nicht gesendet werden.',
    },
};

/**
 * Maps a raw `lang` attribute value onto a language that has translations.
 * Case-insensitive, and a regional variant falls back to its base language
 * ("de-AT" → "de"). Anything unknown or empty yields DEFAULT_LANGUAGE.
 *
 * @param {string|null|undefined} value
 * @returns {string}
 */
function resolveLanguage(value) {
    const code = String(value ?? '').trim().toLowerCase();
    if (code in TRANSLATIONS) return code;
    const base = code.split(/[-_]/)[0];
    return base in TRANSLATIONS ? base : DEFAULT_LANGUAGE;
}

/**
 * Looks up `key` in `lang` (falling back to the default language, then to the
 * key itself) and fills in `{placeholder}` values from `params`.
 *
 * @param {string} lang - an already resolved language code
 * @param {string} key
 * @param {Object<string, string|number>} [params]
 * @returns {string}
 */
function translate(lang, key, params = {}) {
    let text = TRANSLATIONS[lang]?.[key];
    if (text === undefined) {
        console.warn(`EdiromConnectedWorkspace: no "${lang}" translation for "${key}".`);
        text = TRANSLATIONS[DEFAULT_LANGUAGE][key] ?? key;
    }
    return text.replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match));
}

/**
 * A random id for a document transfer. crypto.randomUUID() exists only in
 * secure contexts (https, localhost), and an edition may well be served over
 * plain http in a local network; getRandomValues() works everywhere.
 *
 * @returns {string}
 */
function generateTransferId() {
    if (typeof crypto.randomUUID === 'function' && window.isSecureContext) return crypto.randomUUID();
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

const componentTemplate = `
<style>
    :host {
        display: block;
        height: 100%;
        --_ws-primary: var(--primary-color, #000000);
        --_ws-secondary: var(--secondary-color, #cacaca);
        --_ws-tertiary: var(--tertiary-color, #ffffff);
        --_ws-quaternary: var(--quaternary-color, var(--_ws-secondary));
    }

    #ws-container {
        display: flex;
        align-items: center;
        justify-content: center;
        height: 100%;
    }

    #ws-button {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: 100%;
        padding: 0;
        border: none;
        border-radius: 50%;
        background: transparent;
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
        -webkit-user-select: none;
        user-select: none;
    }

    #ws-button:active {
        background: rgba(255, 255, 255, 0.2);
    }

    #ws-button edirom-icon {
        width: 100%;
        height: 100%;
    }

    #session-popover {
        position: fixed;
        inset: 0;
        margin: auto;
        width: 95dvw;
        max-width: 600px;
        height: 95dvh;
        border: none;
        padding: 0;
        border-radius: 12px;
        background: transparent;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.6);
        overflow: hidden;
        transform-origin: var(--popover-origin-x, 50%) var(--popover-origin-y, 50%);
        transition: transform 0.75s cubic-bezier(0.22, 1.15, 0.36, 1), opacity 0.15s ease-out;
    }

    @starting-style {
        #session-popover:popover-open {
            transform: scale(0.04);
        }
        #session-popover:popover-open::backdrop {
            backdrop-filter: blur(0px);
            -webkit-backdrop-filter: blur(0px);
        }
    }

    #session-popover.closing {
        transform: scale(0.04);
        opacity: 0.5;
        transition: transform 0.2s cubic-bezier(0.4, 0, 0.8, 0.3), opacity 0.2s ease-in 0.2s;
    }

    #session-popover.closing::backdrop {
        backdrop-filter: blur(0px);
        -webkit-backdrop-filter: blur(0px);
        transition: backdrop-filter 0.2s ease-in;
    }

    #session-popover::backdrop {
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        transition: backdrop-filter 0.75s ease;
    }

    #session-popover-inner {
        display: flex;
        flex-direction: column;
        height: 100%;
        padding: 0;
        box-sizing: border-box;
        gap: 0;
    }

    #session-popover-header {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 0 20px;
        height: 50px;
        box-sizing: border-box;
        background-color: var(--_ws-secondary);
        color: var(--_ws-primary);
        font-size: 1rem;
        font-weight: 600;
        user-select: none;
        -webkit-user-select: none;
        flex-shrink: 0;
    }

    #session-popover-header edirom-icon {
        width: 1.4rem;
        height: 1.4rem;
        flex-shrink: 0;
    }

    #notification-host {
        position: fixed;
        top: 16px;
        left: 0;
        right: 0;
        margin: 0 auto;
        width: fit-content;
        max-width: min(480px, 90dvw);
        display: flex;
        flex-direction: column;
        gap: 8px;
        align-items: stretch;
        border: none;
        padding: 0;
        background: transparent;
        box-shadow: none;
    }

    .notification-toast {
        min-height: 50px;
        min-width: 100px;
        box-sizing: border-box;
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 10px 16px 10px;
        border-radius: 12px;
        position: relative;
        overflow: hidden;
        transform-origin: center center;
        animation: toast-appear 0.35s cubic-bezier(0.22, 1.15, 0.36, 1) forwards;
    }

    .notification-toast.dismissing {
        animation: toast-dismiss 0.25s ease-in forwards;
    }

    .toast-green  { background: #83c702; color: #fff; }
    .toast-yellow { background: #f0a500; color: #fff; }
    .toast-red    { background: #e05353; color: #fff; }
    .toast-grey   { background: #6b7280; color: #fff; }

    .notification-toast edirom-icon {
        flex-shrink: 0;
        width: 2rem;
        height: 2rem;
    }

    .toast-message {
        flex: 1;
        font-size: 0.95rem;
        font-weight: 500;
        line-height: 1.4;
    }

    .toast-progress-bar {
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        height: 5px;
        background: rgba(0, 0, 0, 0.15);
        border-radius: 0 0 12px 12px;
        overflow: hidden;
    }

    .toast-progress-inner {
        height: 100%;
        width: 100%;
        background: rgba(0, 0, 0, 0.3);
        transform-origin: left center;
        animation: toast-progress-shrink 3s linear forwards;
    }

    @keyframes toast-appear {
        from { transform: scale(0); opacity: 0; }
        to   { transform: scale(1); opacity: 1; }
    }

    @keyframes toast-dismiss {
        from { transform: scale(1); opacity: 1; }
        to   { transform: scale(0); opacity: 0; }
    }

    @keyframes toast-progress-shrink {
        from { transform: scaleX(1); }
        to   { transform: scaleX(0); }
    }

    #session-content {
        flex: 1;
        overflow-y: auto;
        scrollbar-gutter: stable;
        color: var(--_ws-primary);
        background-color: var(--_ws-tertiary);
        padding: 16px 20px;
        box-sizing: border-box;
        -webkit-overflow-scrolling: touch;
    }

    #session-content h2 {
        font-size: 1rem;
        margin: 12px 0 6px;
        user-select: none;
        -webkit-user-select: none;
    }

    #session-content hr {
        border: none;
        border-top: 1px solid color-mix(in oklch, var(--_ws-primary) 20%, transparent);
        margin: 12px 0;
    }

    #qr-code-placeholder {
        text-align: center;
    }

    #qr-code-placeholder img {
        max-width: min(300px, 60vw);
        max-height: min(300px, 60vw);
        border-radius: 12px;
    }

    #session-id {
        text-align: center;
        font-size: 4rem;
        font-family: monospace;
        font-weight: 600;
        color: var(--_ws-primary);
        letter-spacing: 4px;
    }

    .members-table {
        display: flex;
        flex-direction: column;
        margin: 0 0 4px;
    }

    .member-row {
        display: grid;
        grid-template-columns: 20px 1fr auto;
        align-items: center;
        gap: 8px;
        padding: 6px 0;
        border-bottom: 1px solid color-mix(in oklch, var(--_ws-primary) 10%, transparent);
    }

    .member-icon {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 20px;
        height: 20px;
    }

    .member-icon edirom-icon {
        width: 100%;
        height: 100%;
    }

    .member-name {
        font-size: 0.9rem;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        min-width: 0;
    }

    .member-row.reconnecting .member-icon,
    .member-row.reconnecting .member-name {
        opacity: 0.5;
    }

    .member-status {
        font-size: 0.75rem;
        font-style: italic;
        opacity: 0.7;
        margin-left: 6px;
    }

    .member-name-input {
        width: 100%;
        min-width: 0;
        padding: 0;
        margin: 0;
        height: 1lh;
        box-sizing: border-box;
        border: none;
        border-bottom: 1px solid var(--_ws-secondary);
        background: transparent;
        color: inherit;
        font-size: inherit;
        line-height: inherit;
        font-family: inherit;
        outline: none;
    }

    .member-actions {
        display: flex;
        gap: 2px;
        flex-shrink: 0;
    }

    .member-actions .icon-button {
        width: 18px;
        height: 18px;
    }

    .share-targets {
        display: flex;
        flex-direction: column;
        gap: 10px;
    }

    .share-target-row {
        display: grid;
        grid-template-columns: 32px 1fr;
        align-items: center;
        gap: 14px;
        width: 100%;
        min-height: 60px;
        padding: 12px 16px;
        border: none;
        border-radius: 12px;
        background: var(--_ws-secondary);
        color: var(--_ws-primary);
        font-family: inherit;
        font-size: 1rem;
        font-weight: 600;
        text-align: left;
        cursor: pointer;
        box-sizing: border-box;
        -webkit-tap-highlight-color: transparent;
        -webkit-user-select: none;
        user-select: none;
    }

    .share-target-row:hover:not([disabled]),
    .share-target-row:focus-visible {
        background: color-mix(in oklch, var(--_ws-secondary) 90%, black);
    }

    .share-target-row:active:not([disabled]) {
        background: color-mix(in oklch, var(--_ws-secondary) 80%, black);
    }

    .share-target-row[disabled] {
        cursor: default;
    }

    .share-target-row[disabled] .member-icon,
    .share-target-row[disabled] .member-name {
        opacity: 0.5;
    }

    .share-target-row .member-icon {
        width: 32px;
        height: 32px;
    }

    .share-target-row .member-name {
        font-size: 1rem;
    }

    .share-empty {
        font-size: 0.9rem;
        opacity: 0.7;
        text-align: center;
        margin: 12px 0;
    }

    #bottom-row {
        display: flex;
        justify-content: flex-end;
        align-items: center;
        gap: 14px;
        flex-shrink: 0;
        height: 60px;
        box-sizing: border-box;
        background: transparent;
        padding: 0 20px;
    }

    #close-button {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        padding: 0;
        cursor: pointer;
        border: none;
        border-radius: 50%;
        background: var(--_ws-secondary);
        color: var(--_ws-primary);
        flex-shrink: 0;
        -webkit-tap-highlight-color: transparent;
        user-select: none;
        -webkit-user-select: none;
    }

    /* ---- Page System ---- */

    .page-session-information {
        display: flex;
        flex-direction: column;
        min-height: 100%;
    }

    .page-failed-connection {
        display: flex;
        flex-direction: column;
        gap: 16px;
        padding-top: 12px;
    }

    .connection-error-card {
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 16px 18px;
        border-radius: 15px;
        background: #e05353;
        color: #fff;
    }

    .connection-error-card edirom-icon {
        flex-shrink: 0;
        width: 2rem;
        height: 2rem;
    }

    .connection-error-card p {
        margin: 0;
        font-size: 0.95rem;
        line-height: 1.4;
    }

    .session-info-footer {
        margin-top: auto;
        padding-top: 40px;
    }

    #session-content h1 {
        font-size: 1.25rem;
        font-weight: 600;
        text-align: center;
        margin: 0 0 20px;
        user-select: none;
        -webkit-user-select: none;
    }

    .device-name-row {
        display: flex;
        align-items: center;
        margin-bottom: 24px;
        font-size: 0.95rem;
        color: var(--_ws-primary);
    }

    .device-name-label {
        flex-shrink: 0;
        white-space: nowrap;
        user-select: none;
        -webkit-user-select: none;
    }

    .device-name-text {
        flex: 0 1 auto;
        min-width: 0;
        font-weight: 600;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        padding: 6px 10px;
        border: 1px solid transparent;
        border-radius: 6px;
        box-sizing: border-box;
        cursor: pointer;
        user-select: none;
        -webkit-user-select: none;
    }

    .device-name-input {
        flex: 0 1 auto;
        min-width: 5ch;
        font-size: 0.95rem;
        font-weight: 600;
        padding: 6px 10px;
        border: 1px solid color-mix(in oklch, var(--_ws-secondary) 70%, transparent);
        border-radius: 6px;
        background: transparent;
        color: var(--_ws-primary);
        font-family: inherit;
        box-sizing: border-box;
        field-sizing: content;
    }

    .device-name-row .icon-button {
        width: 20px;
        height: 20px;
    }

    .icon-button {
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 0;
        border: none;
        border-radius: 6px;
        background: transparent;
        cursor: pointer;
        user-select: none;
        -webkit-user-select: none;
        flex-shrink: 0;
        -webkit-tap-highlight-color: transparent;
    }

    .icon-button:active {
        background: rgba(0, 0, 0, 0.1);
    }

    .icon-button edirom-icon {
        width: 100%;
        height: 100%;
    }

    .action-buttons-row {
        display: flex;
        gap: 4%;
        justify-content: center;
        margin-bottom: 20px;
    }

    .action-button {
        container-type: inline-size;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 10px;
        width: 100%;
        max-width: 200px;
        aspect-ratio: 1 / 1;
        padding: 18px 10px;
        border: none;
        border-radius: 12px;
        background: var(--_ws-secondary);
        color: var(--_ws-primary);
        cursor: pointer;
        font-family: inherit;
        font-weight: 500;
        text-align: center;
        line-height: 1.3;
        -webkit-tap-highlight-color: transparent;
        -webkit-user-select: none;
        user-select: none;
    }

    .action-button:active {
        background: color-mix(in oklch, var(--_ws-secondary) 85%, black);
    }

    .action-button edirom-icon {
        width: 40%;
        height: 40%;
        display: block;
    }

    .action-button > span {
        font-size: clamp(0.85rem, 8cqw, 1.6rem);
    }

    .intro-text {
        font-size: 0.85rem;
        color: var(--_ws-primary);
        opacity: 0.7;
        text-align: center;
        margin: 0;
        line-height: 1.5;
    }

    .add-device-button {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        width: 100%;
        padding: 14px 20px;
        margin-top: 16px;
        border: none;
        border-radius: 10px;
        background: var(--_ws-secondary);
        color: var(--_ws-primary);
        cursor: pointer;
        font-family: inherit;
        font-size: 1rem;
        font-weight: 600;
        box-sizing: border-box;
        -webkit-tap-highlight-color: transparent;
        -webkit-user-select: none;
        user-select: none;
    }

    .add-device-button:active {
        background: color-mix(in oklch, var(--_ws-secondary) 85%, black);
    }

    .add-device-button edirom-icon {
        width: 1.4rem;
        height: 1.4rem;
        flex-shrink: 0;
    }

    .dissolve-session-button {
        margin-top: 10px;
        background: #ed121261;
        color: #fff;
    }

    .dissolve-session-button:active {
        background: color-mix(in oklch, #ed121261 85%, black);
    }

    .invite-type-container {
        padding-top: 13px;
        padding-bottom: 13px;
    }

    .invite-type-label {
        text-align: center;
        font-size: 0.88rem;
        color: var(--_ws-primary);
        user-select: none;
        -webkit-user-select: none;
        }

    .qr-code-container {
        text-align: center;
        margin-bottom: 16px;
    }

    .qr-code-container img {
        max-width: min(220px, 60vw);
    }

    .url-row {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 10px 14px;
        border-radius: 8px;
        background: var(--_ws-secondary);
        color: var(--_ws-primary);
    }

    .url-row .icon-button {
        width: 1.2rem;
        height: 1.2rem;
    }

    .url-text {
        flex: 1;
        font-size: 0.85rem;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        margin: 0;
        -webkit-user-select: none;
        user-select: none;
    }

    .copy-btn-wrapper {
        position: relative;
        display: inline-flex;
        align-items: center;
    }

    .copy-tooltip {
        position: absolute;
        bottom: calc(100% + 15px);
        left: 50%;
        transform: translateX(-50%);
        background: var(--_ws-secondary);
        color: var(--_ws-primary);
        font-size: 0.75rem;
        padding: 4px 8px;
        border-radius: 6px;
        white-space: nowrap;
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.15s;
    }

    .copy-tooltip.visible {
        opacity: 1;
    }

    .join-input-row {
        display: flex;
        flex-direction: column;
        gap: 8px;
        margin-bottom: 16px;
    }

    .join-input-label {
        font-size: 0.95rem;
        color: var(--_ws-primary);
        margin: 0;
        user-select: none;
        -webkit-user-select: none;
    }

    .join-input {
        font-size: 1.5rem;
        font-weight: 600;
        text-align: center;
        letter-spacing: 0.3em;
        padding: 12px;
        border: 2px solid var(--_ws-secondary);
        border-radius: 10px;
        background: transparent;
        color: var(--_ws-primary);
        font-family: monospace;
        width: 100%;
        box-sizing: border-box;
        text-transform: uppercase;
    }

    .join-input:focus {
        outline: none;
        border-color: color-mix(in oklch, var(--_ws-secondary) 70%, white);
    }

    .join-error {
        color: #e05353;
        font-size: 0.9rem;
        font-weight: 500;
        margin: 0 0 8px;
    }

    #back-button {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        padding: 0;
        cursor: pointer;
        border: none;
        border-radius: 50%;
        background: var(--_ws-secondary);
        color: var(--_ws-primary);
        flex-shrink: 0;
        -webkit-tap-highlight-color: transparent;
        user-select: none;
        -webkit-user-select: none;
    }

    #back-button:active {
        background: color-mix(in oklch, var(--_ws-secondary) 85%, black);
    }

    #back-button.hidden {
        display: none;
    }

    #close-button edirom-icon,
    #back-button edirom-icon {
        width: 1.4rem;
        height: 1.4rem;
    }
</style>
<div id="ws-container">
    <button id="ws-button" data-i18n-label="button.open">
        <edirom-icon name="hub" size="fill"></edirom-icon>
    </button>
    <div id="session-popover" popover="manual">
        <div id="session-popover-inner">
            <div id="session-popover-header">
                <edirom-icon name="hub" size="fill"></edirom-icon>
                <span data-i18n="header.title"></span>
            </div>
            <div id="session-content"></div>
            <div id="bottom-row">
                <button id="back-button" class="hidden" data-i18n-label="button.back">
                    <edirom-icon name="arrow_back" size="fill"></edirom-icon>
                </button>
                <button id="close-button" data-i18n-label="button.close">
                    <edirom-icon name="close" size="fill"></edirom-icon>
                </button>
            </div>
        </div>
    </div>
    <div id="notification-host" popover="manual"></div>
</div>
`;

// Device types as reported by the server (`deviceType` of a member), with the
// icon shown in the members list and the translation key of the hover label.
const DEVICE_TYPES = {
    mobile:  { icon: 'smartphone',  labelKey: 'device.type.mobile' },
    tablet:  { icon: 'tablet_mac',  labelKey: 'device.type.tablet' },
    desktop: { icon: 'laptop_mac',  labelKey: 'device.type.desktop' },
    tv:      { icon: 'tv_gen',      labelKey: 'device.type.tv' },
    unknown: { icon: 'mobile_question', labelKey: 'device.type.unknown' },
};

const CONNECTION_STATE_COLORS = {
    failed: 'red',
    connected: '#ed9418',
    checking: 'var(--_ws-quaternary)',
    session: '#83c702',
};


class EdiromConnectedWorkspace extends HTMLElement {

    constructor() {
        super();
        this.shadow = this.attachShadow({ mode: 'open', delegatesFocus: true });
        this._lang = DEFAULT_LANGUAGE;
        this._connectionState = 'checking';
        this._webSocket = null;
        this._clientId = null;
        this._sessionId = null;
        this._sessionData = null;
        this._joinError = null;
        this.deviceName = "";
        this._currentPageName = null;
        this._pageHistory = [];
        this.wsUrl = null;
        this._inviteUrl = null;
        this._autoJoined = false;
        this._disconnectReason = null;
        // True once the server told us (protocolMismatch) that it speaks a
        // different protocol version than this build; only a page reload
        // (i.e. a newer/older component) can fix that, so it is shown as a
        // dedicated failure instead of a generic "no connection".
        this._incompatibleServer = false;
        this._isCreatingSession = false;
        this._browserReady = false;
        this._pendingAutoJoinSessionId = null;
        // Resuming a session after a page reload (see "Session resume" below).
        this._joiningSessionId = null;      // session the socket currently being opened is for
        this._silentResume = false;         // the pending join was not asked for by the host or user
        this._joinIsSilentResume = false;   // ... and this is the connection attempt it applies to
        this._storedResumeChecked = false;
        this._pageHiding = false;

        // State sync (see "Session State" section below). This is protocol
        // bookkeeping only — the actual values live in the host app.
        this._stateHandlers = [];   // { keys, get, apply, queue }
        this._knownState = {};      // what the server currently holds for this client
        this._pendingSync = {};     // keys received via syncState that no handler owns yet
        this._applyingKeys = new Set(); // keys whose remote apply is in flight
        this._stateReady = false;   // false until the initial state exchange finished
        this._stateEpoch = 0;       // bumped whenever a session starts/ends; invalidates async work

        // Sending documents to other members (see "Document Transfer" below).
        this._pendingShare = null;          // { transferId, targetName, resolve } while waiting for the server's answer
        this._pickResolve = null;           // resolves the member chosen on the send target page (null = cancelled)
        this._documentHandler = null;       // { open } registered by the host app
        this._incomingQueue = Promise.resolve(); // received documents are opened one after the other
        this._closingHandler = null;        // transitionend handler of a popover close in progress
    }

    // -------------------------------------------------------------------------
    // Vendor library loading (shared across all instances)
    // -------------------------------------------------------------------------

    static _bowserLoadPromise = null;
    static _qrcodeLoadPromise = null;

    /**
     * Ensures a single vendor library is loaded by injecting a <script> tag
     * into the host's <head>. Deduplicates across all instances of the
     * component.
     *
     * @param {string} globalName - window property to check after load
     * @param {string} relativePath - path relative to this component's script
     * @returns {Promise<void>}
     */
    static _ensureLibrary(globalName, relativePath) {
        if (window[globalName]) return Promise.resolve();

        const cacheKey = `_${globalName}LoadPromise`;
        if (EdiromConnectedWorkspace[cacheKey]) {
            return EdiromConnectedWorkspace[cacheKey];
        }

        if (!_COMPONENT_BASE) {
            return Promise.reject(new Error(
                `Cannot determine component location to load ${relativePath}. ` +
                `Preload the library with a <script> tag before this component.`
            ));
        }

        const scriptSrc = new URL(relativePath, _COMPONENT_BASE).href;

        EdiromConnectedWorkspace[cacheKey] = new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = scriptSrc;
            script.onload = () => {
                if (window[globalName]) {
                    resolve();
                } else {
                    reject(new Error(
                        `${relativePath} loaded but window.${globalName} is not set.`
                    ));
                }
            };
            script.onerror = () => {
                reject(new Error(`Failed to load ${relativePath} from: ${scriptSrc}`));
            };
            document.head.appendChild(script);
        });

        return EdiromConnectedWorkspace[cacheKey];
    }

    /** ID of the session this client is currently in, or null. */
    get sessionId() {
        return this._connectionState === 'session' ? this._sessionId : null;
    }

    /**
     * Whether documents can be sent from here at all: a WebSocket server is
     * configured. Being in a session is not required, `shareDocument` guides
     * the user into one.
     */
    get canShare() {
        return !!this.wsUrl;
    }

    static get observedAttributes() {
        return ['ws-url', 'session', 'invite-url', 'lang'];
    }

    // -------------------------------------------------------------------------
    // Lifecycle
    // -------------------------------------------------------------------------

    connectedCallback() {
        console.log('EdiromConnectedWorkspace connected!');
        this._applyTemplate();
        this._setupElements();
        this._setupEventListeners();
        this._setConnectionState('checking');
        this._initialCheckPromise = this._runAvailabilityCheck();
        this._tryAutoJoin();
        this.setAttribute('data-handles-back-request', '');
        this.addEventListener('back-request', this._handleBackRequest);
        window.addEventListener('pagehide', this._handlePageHide);
        window.addEventListener('pageshow', this._handlePageShow);

        // Load bowser from the component's own vendor directory (injected into
        // the host <head> if not already present). Once ready, initialise
        // browser-dependent state.
        EdiromConnectedWorkspace._ensureLibrary('bowser', 'vendor/bowser-es5.js')
            .then(() => {
                this.browser = bowser.getParser(window.navigator.userAgent);
                this._browserReady = true;
                this.initDeviceName();
                this._tryAutoJoin();
            })
            .catch((err) => {
                console.warn('EdiromConnectedWorkspace: bowser not available, using fallback.', err);
                this.browser = null;
                this._browserReady = true;
                this.initDeviceName();
                this._tryAutoJoin();
            });

        // Pre-load qrcode in the background — _renderQrCode checks for it at
        // render time and falls back to plain text if absent.
        EdiromConnectedWorkspace._ensureLibrary('qrcode', 'vendor/qrcode.js').catch(() => {});
    }

    disconnectedCallback() {
        console.log('EdiromConnectedWorkspace disconnected!');
        this.removeEventListener('back-request', this._handleBackRequest);
        window.removeEventListener('pagehide', this._handlePageHide);
        window.removeEventListener('pageshow', this._handlePageShow);
        document.removeEventListener('keydown', this._handleDocumentKeydown);
        document.removeEventListener('click', this._handleDocumentClick, true);
        if (this._webSocket) {
            this._webSocket.onclose = null; // prevent state updates after removal
            this._webSocket.close();
            this._webSocket = null;
        }
        this._resetStateSync();
        this._abortShare();
    }

    attributeChangedCallback(name, oldValue, newValue) {
        if (oldValue === newValue) return;
        if (name === 'ws-url') {
            this.wsUrl = newValue;
        } else if (name === 'session') {
            if (newValue) {
                this._pendingAutoJoinSessionId = newValue;
                this._tryAutoJoin();
            }
        } else if (name === 'lang') {
            this._setLanguage(newValue);
        } else if (name === 'invite-url') {
            this._inviteUrl = newValue;
            if (this._currentPageName === 'invitePage') {
                const urlTextEl = this._sessionContent?.querySelector('.url-text');
                if (urlTextEl) urlTextEl.textContent = this._getFullInviteUrl() ?? '—';
                const qrPlaceholder = this._sessionContent?.querySelector('#qr-code-placeholder');
                if (qrPlaceholder) this._renderQrCode(qrPlaceholder);
            }
        }
    }

    // -------------------------------------------------------------------------
    // Template & Elements
    // -------------------------------------------------------------------------

    _applyTemplate = () => {
        const template = document.createElement('template');
        template.innerHTML = componentTemplate;
        this.shadow.innerHTML = '';
        this.shadow.append(template.content.cloneNode(true));
        this._translateStaticElements();
    }

    // -------------------------------------------------------------------------
    // Localization (texts live in TRANSLATIONS at the top of this file)
    // -------------------------------------------------------------------------

    /** Returns the translated text for `key` in the current language. */
    _t = (key, params) => translate(this._lang, key, params);

    /**
     * Gives an icon-only element its translated accessible name (`aria-label`)
     * and a hover tooltip (`title`) — both from the same text.
     */
    _setLabel = (el, key) => {
        const text = this._t(key);
        el.setAttribute('aria-label', text);
        el.title = text;
    }

    /**
     * Applies the `lang` attribute value. Unsupported values fall back to the
     * default language. Re-renders what is currently shown.
     */
    _setLanguage = (value) => {
        const lang = resolveLanguage(value);
        if (lang === this._lang) return;
        this._lang = lang;
        if (!this._sessionContent) return; // not rendered yet — the first render picks it up
        this._translateStaticElements();
        if (this._currentPageName !== null) {
            this._switchPage(this._currentPageName, { pushHistory: false });
        }
    }

    /**
     * Fills the template's static texts: `data-i18n` (text content) and
     * `data-i18n-label` (accessible name + hover tooltip of icon-only elements).
     */
    _translateStaticElements = () => {
        this.shadow.querySelectorAll('[data-i18n]').forEach((el) => {
            el.textContent = this._t(el.dataset.i18n);
        });
        this.shadow.querySelectorAll('[data-i18n-label]').forEach((el) => {
            this._setLabel(el, el.dataset.i18nLabel);
        });
    }

    _setupElements = () => {
        this._wsButton = this.shadow.querySelector('#ws-button');
        this._statusIcon = this._wsButton.querySelector('edirom-icon');
        this._sessionPopover = this.shadow.querySelector('#session-popover');
        this._notificationHost = this.shadow.querySelector('#notification-host');
        this._sessionContent = this.shadow.querySelector('#session-content');
        this._backButton = this.shadow.querySelector('#back-button');
        this._closeButton = this.shadow.querySelector('#close-button');
    }

    _setupEventListeners = () => {
        this._wsButton.addEventListener('click', () => {
            this._openPopover();
        });
        this._backButton.addEventListener('click', () => {
            this._navigateBack();
        });
        this._closeButton.addEventListener('click', () => {
            this._closePopover();
        });

        // `popover="manual"` has no built-in light dismissal, so close the
        // session popover ourselves when the user presses Escape or clicks
        // anywhere outside it. The toast notification host is intentionally
        // NOT affected by these handlers.
        document.addEventListener('keydown', this._handleDocumentKeydown);
        // Capture phase: runs before the trigger button's own click handler,
        // so opening (button shows the popover) and toggling closed both work.
        document.addEventListener('click', this._handleDocumentClick, true);
    }

    _handleBackRequest = (event) => {
        if (!this._sessionPopover?.matches(':popover-open')) return;
        event.preventDefault();
        if (this._pageHistory.length > 0) {
            this._navigateBack();
        } else {
            this._closePopover();
        }
    }

    _handleDocumentKeydown = (event) => {
        if (event.key !== 'Escape') return;
        if (this._sessionPopover?.matches(':popover-open')) {
            this._closePopover();
        }
    }

    _handleDocumentClick = (event) => {
        if (!this._sessionPopover?.matches(':popover-open')) return;
        const path = event.composedPath();
        if (path.includes(this._sessionPopover)) return;
        this._closePopover();
    }

    /**
     * Opens the session popover. With `pageName`, it shows that page as a fresh
     * start (no Back history), also if the popover is open already.
     */
    _openPopover = (pageName = null) => {
        this._cancelClosing();
        const btnRect = this._wsButton.getBoundingClientRect();
        const btnCenterX = btnRect.left + btnRect.width / 2;
        const btnCenterY = btnRect.top + btnRect.height / 2;
        const popoverLeft = window.innerWidth * 0.025;
        const popoverTop = window.innerHeight * 0.025;
        this._sessionPopover.style.setProperty('--popover-origin-x', `${btnCenterX - popoverLeft}px`);
        this._sessionPopover.style.setProperty('--popover-origin-y', `${btnCenterY - popoverTop}px`);
        if (pageName) {
            this._pageHistory = [];
            this._switchPage(pageName, { pushHistory: false });
        } else if (this._currentPageName === null) {
            this._switchPage(this._startPageForState(), { pushHistory: false });
        }
        if (!this._sessionPopover.matches(':popover-open')) this._sessionPopover.showPopover();
        // Opened for something the user asked a host for (e.g. a document's share button): take the focus, so
        // that the keyboard works in the popover and Escape reaches it. Left in the host, Escape would go to the
        // host instead (an ExtJS window, for one, closes itself on Escape).
        if (pageName) this._focusPopover();
    }

    _focusPopover = () => {
        const target = this._sessionContent?.querySelector('.share-target-row:not([disabled])') ?? this._closeButton;
        target?.focus({ preventScroll: true });
    }

    // A click outside the popover starts closing it before the click's own handler runs (e.g. a host's
    // share button that opens the popover again): stop the close, so the popover stays open.
    _cancelClosing = () => {
        if (!this._closingHandler) return;
        this._sessionPopover.removeEventListener('transitionend', this._closingHandler);
        this._closingHandler = null;
        this._sessionPopover.classList.remove('closing');
    }

    _startPageForState = () => {
        if (this._connectionState === 'session') return 'sessionInformation';
        if (this._connectionState === 'failed') return 'failedConnectionPage';
        return 'initialPage';
    }

    _closePopover = () => {
        // Closing the send target page without choosing a device cancels sending.
        this._endPick(null);
        if (this._closingHandler) return;
        this._sessionPopover.classList.add('closing');
        const handler = (event) => {
            if (event.propertyName === 'transform') {
                this._sessionPopover.removeEventListener('transitionend', handler);
                this._closingHandler = null;
                this._sessionPopover.classList.remove('closing');
                this._sessionPopover.hidePopover();
                this._pageHistory = [];
                this._currentPageName = null;
            }
        };
        this._closingHandler = handler;
        this._sessionPopover.addEventListener('transitionend', handler);
    }

    // -------------------------------------------------------------------------
    // Connection State
    // -------------------------------------------------------------------------

    _setConnectionState = (state) => {
        if (["checking", "connected", "failed", "session"].includes(state)) {
            this._connectionState = state;
            this._updateStatusIcon();
        }
    }

    _updateStatusIcon = () => {
        if (!this._statusIcon) return;
        const color = CONNECTION_STATE_COLORS[this._connectionState] ?? 'grey';
        this._statusIcon.setAttribute('color', color);
    }

    // -------------------------------------------------------------------------
    // WebSocket
    // -------------------------------------------------------------------------

    /**
     * Probes whether the WebSocket server is reachable via a dedicated
     * `?ping=true` handshake. Does not create or join a session.
     * @returns {Promise<boolean>}
     */
    _checkServerAvailability = () => {
        return new Promise((resolve) => {
            if (!this.wsUrl) { resolve(false); return; }
            this._incompatibleServer = false;
            const ws = new WebSocket(protocol.buildPingUrl(this.wsUrl));
            let settled = false;
            const finish = (result) => {
                if (settled) return;
                settled = true;
                clearTimeout(timeoutId);
                ws.onopen = ws.onmessage = ws.onerror = ws.onclose = null;
                if (ws.readyState === WebSocket.CONNECTING || ws.readyState === WebSocket.OPEN) ws.close();
                resolve(result);
            };
            const timeoutId = setTimeout(() => finish(false), 5000);
            ws.onmessage = (event) => {
                try {
                    const message = JSON.parse(event.data);
                    if (protocol.matches(message, 'pong')) {
                        finish(true);
                    } else if (protocol.matches(message, 'error') && message.reason === protocol.ERROR_REASONS.protocolMismatch) {
                        this._incompatibleServer = true;
                        finish(false);
                    }
                } catch (_) { /* ignore */ }
            };
            ws.onerror = () => finish(false);
            ws.onclose = () => finish(false);
        });
    }

    /**
     * Central entry point for the pre-session availability gate: runs the
     * ping check, updates connection state/icon color, keeps the currently
     * displayed page in sync, and (only for an explicit retry) shows the
     * result as a toast.
     * @param {{isRetry?: boolean}} [options]
     * @returns {Promise<boolean>}
     */
    _runAvailabilityCheck = async ({ isRetry = false } = {}) => {
        const available = await this._checkServerAvailability();
        this._setConnectionState(available ? 'connected' : 'failed');
        this._currentPageName = null;
        if (this._sessionPopover?.matches(':popover-open')) {
            this._switchPage(this._startPageForState(), { pushHistory: false });
        }
        if (isRetry) {
            this._showNotification(
                this._t(available ? 'notify.connectionSuccess' : 'notify.connectionFailed'),
                available ? 'green' : 'red'
            );
        }
        return available;
    }

    _buildInitialConnection = (sessionId = null) => {
        if (!this.wsUrl) {
            console.warn('EdiromConnectedWorkspace: no ws-url attribute set, skipping connection.');
            return;
        }

        if (this._webSocket) {
            // Moving on from a session on purpose is leaving it: say so, so the server
            // doesn't hold this member's place for a page that is not coming back.
            if (this._connectionState === 'session' && this._clientId) this._sendRemoveClient(this._clientId);
            this._webSocket.onclose = null;
            this._webSocket.close();
        }

        this._clientId = null;
        this._sessionId = null;
        this._sessionData = null;
        this._resetStateSync();
        this._abortShare();

        // This connection attempt is a silent resume if that's what asked for it.
        this._joinIsSilentResume = this._silentResume;
        this._silentResume = false;
        this._joiningSessionId = sessionId;

        const url = protocol.buildConnectUrl(this.wsUrl, {
            clientName: this.deviceName,
            deviceType: this.getDeviceType(),
            sessionId,
            resumeToken: sessionId ? this._readStoredSession(sessionId)?.resumeToken : undefined
        });
        this._webSocket = new WebSocket(url);

        this._webSocket.onopen = () => {
            console.log('EdiromConnectedWorkspace: connection opened.');
            this._setConnectionState('connected');
        };

        this._webSocket.onclose = () => {
            console.log('EdiromConnectedWorkspace: connection closed.');
            // The page is going away (reload, switch between Desktop and Mobile): the
            // server keeps this client's place, and nothing here is worth showing.
            if (this._pageHiding) return;
            const wasInSession = this._connectionState === 'session';
            // The session is gone, and with it any document on its way: the host keeps it.
            this._abortShare();
            const reason = this._disconnectReason;
            this._disconnectReason = null;
            this._joiningSessionId = null;
            // Left, kicked, dissolved or server gone: there is nothing to come back to.
            if (reason !== null) this._clearStoredSession();
            if (wasInSession) {
                if (reason === 'dissolved') this._showNotification(this._t('notify.sessionDissolved'), 'yellow');
                else if (reason === 'removed') this._showNotification(this._t('notify.removed'), 'yellow');
                else if (reason === 'left') this._showNotification(this._t('notify.left'), 'yellow');
                else if (reason === 'serverShutdown') this._showNotification(this._t('notify.serverShutdown'), 'red');
                else if (reason === null) this._showNotification(this._t('notify.connectionLost'), 'red');
            }
            if (this._connectionState !== 'failed') {
                if (reason === 'serverShutdown') {
                    // The server just told us directly that it's going away —
                    // trust that over a fresh availability check, which could
                    // briefly still succeed while the process finishes exiting.
                    this._setConnectionState('failed');
                } else {
                    // A closed session socket doesn't by itself tell us whether the
                    // server is still reachable (we may have just left/dissolved a
                    // session, or the server rejected a join) — so re-derive the
                    // state from a fresh availability check instead of guessing.
                    // 'checking' is only a transient placeholder while that
                    // check is in flight; it never lingers as a final state.
                    this._setConnectionState('checking');
                    this._checkServerAvailability().then((available) => {
                        if (this._connectionState !== 'session') {
                            this._setConnectionState(available ? 'connected' : 'failed');
                        }
                    });
                }
            }
            const joinedFromJoinPage = !!this._joinError;
            this._joinError = null;
            this._sessionId = null;
            this._clientId = null;
            this._sessionData = null;
            this._resetStateSync();
            this._pageHistory = [];
            this._currentPageName = null;
            if (this._sessionPopover?.matches(':popover-open')) {
                if (joinedFromJoinPage) {
                    this._pageHistory = ['initialPage'];
                    this._switchPage('joinPage', { pushHistory: false });
                } else if (reason === 'serverShutdown' || this._incompatibleServer) {
                    this._switchPage('failedConnectionPage', { pushHistory: false });
                } else {
                    this._switchPage('initialPage', { pushHistory: false });
                }
            }
        };

        this._webSocket.onmessage = (event) => {
            let dataJson;
            try {
                dataJson = JSON.parse(event.data);
            } catch (e) {
                console.error('EdiromConnectedWorkspace: could not parse message.', e);
                return;
            }
            this._handleMessage(dataJson);
        };

        this._webSocket.onerror = (error) => {
            console.error('EdiromConnectedWorkspace: connection error.', error);
            this._setConnectionState('failed');
            this._showNotification(this._t('notify.connectionFailed'), 'red');
        };
    }

    _createNewSession = () => {
        this._isCreatingSession = true;
        this._buildInitialConnection();
    }

    _joinSession = (sessionId) => {
        this._isCreatingSession = false;
        this._buildInitialConnection(sessionId.trim().toUpperCase());
    }

    /**
     * Attempts to auto-join a session requested via the "session" attribute.
     * Called from multiple points (attribute change, connectedCallback, bowser
     * load) since it can be set before connectedCallback has run (element
     * upgrade order puts attributeChangedCallback first) and must not fire
     * until both the availability check has started and the device name has
     * been initialised — otherwise the client connects with an empty name.
     */
    _tryAutoJoin = () => {
        if (!this._initialCheckPromise || !this._browserReady) return;
        if (!this._pendingAutoJoinSessionId && !this._storedResumeChecked) {
            // The host asked for no session: take over the place a previous page of
            // this tab (before a reload or a Desktop/Mobile switch) kept in one.
            this._storedResumeChecked = true;
            const stored = this._readStoredSession();
            if (stored) {
                this._pendingAutoJoinSessionId = stored.sessionId;
                this._silentResume = true;
            }
        }
        if (!this._pendingAutoJoinSessionId) return;
        const sessionId = this._pendingAutoJoinSessionId;
        this._pendingAutoJoinSessionId = null;
        // Already in (or on the way into) this session, e.g. the host names the
        // session a moment after it was resumed from storage.
        if (sessionId === this._joiningSessionId || sessionId === this._sessionId) {
            this._silentResume = false;
            return;
        }
        // Silent resumes stay in the background; a join the host/user asked for opens the popover.
        if (!this._silentResume) this._autoJoined = true;
        this._initialCheckPromise.then(() => this._joinSession(sessionId));
    }

    // -------------------------------------------------------------------------
    // Session resume
    //
    // A page reload, or a switch between the Desktop and Mobile UI, closes the
    // WebSocket. The server keeps this member's place for a short grace period
    // (shown to the others as "reconnecting", see ws-protocol.js), and the new
    // page takes it over with the `resumeToken` from `sessionJoined`. The token
    // lives in sessionStorage: it is private to the tab and survives same-origin
    // navigations — exactly the lifetime of "this tab's place in the session".
    // -------------------------------------------------------------------------

    _readStoredSession = (forSessionId) => {
        try {
            const stored = JSON.parse(window.sessionStorage.getItem(STORAGE_KEY));
            if (!stored || typeof stored.sessionId !== 'string' || typeof stored.resumeToken !== 'string') return null;
            if (forSessionId && stored.sessionId !== forSessionId) return null;
            return stored;
        } catch (e) {
            return null; // storage blocked or corrupt — resuming is a convenience, never required
        }
    }

    _storeSession = (sessionId, resumeToken) => {
        try {
            if (resumeToken) window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ sessionId, resumeToken }));
        } catch (e) { /* see _readStoredSession */ }
    }

    _clearStoredSession = () => {
        try {
            window.sessionStorage.removeItem(STORAGE_KEY);
        } catch (e) { /* see _readStoredSession */ }
    }

    // The page is being unloaded or put into the browser's back/forward cache. A page in that
    // cache stays alive, so its socket would stay open: the server would still count this
    // member as connected while the next page asks to take its place. Closing it here lets the
    // server hold the place right away (and keeps the page eligible for the cache).
    _handlePageHide = () => {
        this._pageHiding = true;
        if (this._webSocket && this._webSocket.readyState <= WebSocket.OPEN) this._webSocket.close();
    }

    // Fires on every page load too; it only matters for a page restored from the
    // back/forward cache, whose socket was closed in _handlePageHide: take the place back.
    _handlePageShow = (event) => {
        if (!this._pageHiding) return;
        this._pageHiding = false;
        if (!event.persisted || this._webSocket?.readyState === WebSocket.OPEN) return;
        // What the page remembers about its session is from before it was frozen.
        this._clientId = null;
        this._sessionId = null;
        this._sessionData = null;
        this._joiningSessionId = null;
        this._resetStateSync();
        this._storedResumeChecked = false;
        this._setConnectionState('checking');
        this._initialCheckPromise = this._runAvailabilityCheck();
        this._tryAutoJoin();
    }

    _sendRemoveClient = (clientId) => {
        if (this._webSocket?.readyState === WebSocket.OPEN) {
            this._webSocket.send(JSON.stringify(protocol.build('removeClient', { clientId })));
        }
    }

    _sendUpdateClientName = (name) => {
        if (this._webSocket?.readyState === WebSocket.OPEN) {
            this._webSocket.send(JSON.stringify(protocol.build('updateClientName', { clientName: name })));
        }
    }

    _sendDissolveSession = () => {
        if (this._webSocket?.readyState === WebSocket.OPEN) {
            this._webSocket.send(JSON.stringify(protocol.build('dissolveSession')));
        }
    }

    /**
     * Sends a generic message to the WebSocket server.
     * @param {string} type - Message type (e.g. "syncState")
     * @param {Object|null} [payload=null] - Optional payload data
     */
    sendMessage = (type, payload = null) => {
        if (this._webSocket?.readyState !== WebSocket.OPEN) return;
        const message = { type };
        if (payload !== null && payload !== undefined) message.payload = payload;
        this._webSocket.send(JSON.stringify(message));
        console.log('EdiromConnectedWorkspace: message sent', message);
    }


    _handleMessage = (dataJson) => {
        console.log('EdiromConnectedWorkspace: received message', dataJson);
        if (protocol.matches(dataJson, 'sessionJoined')) {
            this._clientId = dataJson.clientId;
            this._sessionId = dataJson.sessionId;
            this._sessionData = dataJson.sessionData;
            this._storeSession(dataJson.sessionId, dataJson.resumeToken);
            this._setConnectionState('session');
            this._pageHistory = [];
            this._switchPage('sessionInformation', { pushHistory: false });
            // A resumed member never really left, so there is nothing to announce.
            if (!dataJson.resumed) {
                const joinMsg = this._t(this._isCreatingSession ? 'notify.sessionCreated' : 'notify.joined');
                this._showNotification(joinMsg, 'green');
            }
            if (this._autoJoined) {
                this._autoJoined = false;
                // Not after a reload: the user is just continuing what they were doing.
                if (!dataJson.resumed) this._openPopover();
            }
            this._startStateSync(this._isCreatingSession);
            this.dispatchEvent(new CustomEvent('session-joined', {
                detail: {
                    sessionId: dataJson.sessionId,
                    isCreatingSession: this._isCreatingSession,
                    resumed: dataJson.resumed === true
                },
                bubbles: true,
                composed: true
            }));
        } else if (protocol.matches(dataJson, 'error') && dataJson.reason === protocol.ERROR_REASONS.sessionNotFound) {
            this._clearStoredSession();
            // A silent resume that finds the session gone (it ended while the page was
            // away) just continues without a session: the user never asked to join one.
            if (!this._joinIsSilentResume) {
                this._joinError = true;
                this._showNotification(this._t('notify.sessionNotFound'), 'red');
            }
        } else if (protocol.matches(dataJson, 'error') && dataJson.reason === protocol.ERROR_REASONS.sessionFull) {
            this._joinError = true; // like sessionNotFound: bring the user back to the join page
            this._showNotification(this._t('notify.sessionFull'), 'red');
        } else if (protocol.matches(dataJson, 'error') && dataJson.reason === protocol.ERROR_REASONS.serverFull) {
            this._showNotification(this._t('notify.serverFull'), 'red');
        } else if (protocol.matches(dataJson, 'error') && dataJson.reason === protocol.ERROR_REASONS.protocolMismatch) {
            // Set the state to 'failed' right away: onclose then skips its
            // availability re-check (which would only say "not compatible" again)
            // and shows the failure page.
            this._incompatibleServer = true;
            this._setConnectionState('failed');
            this._showNotification(this._t('notify.incompatible'), 'red');
        } else if (protocol.matches(dataJson, 'sessionDissolved')) {
            if (!this._disconnectReason) this._disconnectReason = 'dissolved';
        } else if (protocol.matches(dataJson, 'clientRemoved')) {
            if (!this._disconnectReason) this._disconnectReason = 'removed';
        } else if (protocol.matches(dataJson, 'serverShutdown')) {
            this._disconnectReason = 'serverShutdown';
        } else if (dataJson.sessionId && this._sessionId === null) {
            this._setSessionId(dataJson.sessionId);
        } else if (dataJson.clientId && this._clientId === null) {
            this._clientId = dataJson.clientId;
        } else if (protocol.matches(dataJson, 'syncState')) {
            this._handleSyncState(dataJson.payload?.patch).catch((error) => {
                console.error('EdiromConnectedWorkspace: applying syncState failed.', error);
            });
        } else if (protocol.matches(dataJson, 'incomingDocument')) {
            this._handleIncomingDocument(dataJson);
        } else if (protocol.matches(dataJson, 'documentTransferResult')) {
            this._handleTransferResult(dataJson);
        } else if (dataJson.message || dataJson.type) {
            this.dispatchEvent(new CustomEvent('received-message', {
                detail: dataJson,
                bubbles: true,
                composed: true
            }));
        } else if (protocol.matches(dataJson, 'clientConnected')) {
            console.log('EdiromConnectedWorkspace: client connected.');
            this._sessionData = dataJson.sessionData;
            this._updateMembersList();
            const connectedName = dataJson.clientData?.metadata?.name ?? this._t('member.unknown');
            this._showNotification(this._t('notify.clientJoined', { name: connectedName }), 'green');
        } else if (protocol.matches(dataJson, 'clientDisconnected')) {
            console.log('EdiromConnectedWorkspace: client disconnected.');
            this._sessionData = dataJson.sessionData;
            this._updateMembersList();
            const disconnectedName = dataJson.clientData?.metadata?.name ?? this._t('member.unknown');
            this._showNotification(this._t('notify.clientLeft', { name: disconnectedName }), 'yellow');
        } else if (protocol.matches(dataJson, 'sessionDataUpdated')) {
            this._sessionData = dataJson.sessionData;
            this._updateMembersList();
        } else if (dataJson.sessionData) {
            this._sessionData = dataJson.sessionData;
            this._updateMembersList();
        }
    }

    // -------------------------------------------------------------------------
    // Session State
    //
    // The server keeps a `state` per client and orchestrates it:
    //   updateState  (this client → server)  "my state changed"
    //   syncState    (server → this client)  "move to this state"
    //
    // The host app owns the actual values. It registers a handler that can
    // read them (`get`) and apply remote changes (`apply`), and calls
    // `updateState` whenever a value changes locally.
    //
    // Echo suppression is compare-based: `_knownState` mirrors what the server
    // holds for this client, and `updateState` drops values equal to it. A
    // received syncState is written into `_knownState` *before* it is applied,
    // so the change notifications the app fires while applying are no-ops.
    // If the app couldn't reach the requested state, the actual values are
    // reported once with cause "syncResult" (the server never fans those out).
    // -------------------------------------------------------------------------

    /**
     * Registers the host app's handler for a group of state keys.
     * A syncState that arrived before its handler existed is applied now.
     *
     * @param {Object} handler
     * @param {string[]} handler.keys - The state keys this handler owns
     * @param {() => Object|Promise<Object>} handler.get - Returns the current
     *   values of `keys` from the app's own store
     * @param {(patch: Object) => void|Promise<void>} handler.apply - Moves the
     *   app to the values in `patch` (a subset of `keys`). May be async; it
     *   should resolve when the app has settled.
     * @returns {() => void} Function that unregisters the handler
     */
    registerStateHandler = (handler) => {
        if (!handler || !Array.isArray(handler.keys) || typeof handler.get !== 'function' || typeof handler.apply !== 'function') {
            throw new Error('EdiromConnectedWorkspace: a state handler needs keys, get() and apply().');
        }
        const entry = { keys: [...handler.keys], get: handler.get, apply: handler.apply, queue: Promise.resolve() };
        this._stateHandlers.push(entry);
        this._activateStateHandler(entry).catch((error) => {
            console.error('EdiromConnectedWorkspace: activating state handler failed.', error);
        });
        return () => {
            this._stateHandlers = this._stateHandlers.filter(h => h !== entry);
        };
    }

    /**
     * Tells the server that (part of) this client's state changed locally.
     * Call it whenever the app reaches a settled new value. Values the server
     * already knows are dropped, so calling it generously is harmless.
     * Ignored outside a session and while the initial state exchange runs
     * (the current state is reported automatically once that has finished).
     *
     * @param {Object} patch - e.g. `{ connection: "xyz" }`; `null` is a valid value
     */
    updateState = (patch) => {
        if (!patch || typeof patch !== 'object') return;
        if (this._connectionState !== 'session' || !this._stateReady) return;
        const changed = {};
        for (const [key, value] of Object.entries(patch)) {
            if (value === undefined) continue;
            if (this._applyingKeys.has(key)) continue; // outcome is reconciled after apply
            // Strict equality is enough for strings/null. Object-valued keys
            // (e.g. open windows) will need a deep-equal here.
            if (this._knownState[key] !== value) changed[key] = value;
        }
        if (Object.keys(changed).length === 0) return;
        Object.assign(this._knownState, changed);
        const message = protocol.build('updateState', { patch: changed, cause: 'user' });
        this.sendMessage(message.type, message.payload);
    }

    _resetStateSync = () => {
        this._stateEpoch++;
        this._knownState = {};
        this._pendingSync = {};
        this._applyingKeys.clear();
        this._stateReady = false;
    }

    /**
     * Called when the session was joined. A creator is the source of truth and
     * reports its state right away. A joiner waits for the server's initial
     * syncState, which the server always sends.
     */
    _startStateSync = (isCreator) => {
        this._resetStateSync();
        if (!isCreator) return;
        this._stateReady = true;
        this._reportState().catch((error) => {
            console.error('EdiromConnectedWorkspace: reporting initial state failed.', error);
        });
    }

    async _readHandlerState(handler) {
        const values = (await handler.get()) ?? {};
        return Object.fromEntries(handler.keys.filter(key => values[key] !== undefined).map(key => [key, values[key]]));
    }

    /** Reports the current values of all handlers (only what differs from `_knownState` is sent). */
    _reportState = async () => {
        const epoch = this._stateEpoch;
        const full = {};
        for (const handler of [...this._stateHandlers]) {
            Object.assign(full, await this._readHandlerState(handler));
        }
        if (epoch !== this._stateEpoch) return;
        this.updateState(full);
    }

    _handleSyncState = async (patch) => {
        if (!patch || typeof patch !== 'object') patch = {};
        const epoch = this._stateEpoch;
        // Before applying: notifications fired during the apply then equal the known state.
        Object.assign(this._knownState, patch);

        const perHandler = new Map();
        for (const [key, value] of Object.entries(patch)) {
            const handler = this._stateHandlers.find(h => h.keys.includes(key));
            if (!handler) {
                this._pendingSync[key] = value; // applied once a handler registers
                continue;
            }
            if (!perHandler.has(handler)) perHandler.set(handler, {});
            perHandler.get(handler)[key] = value;
        }
        await Promise.all([...perHandler].map(([handler, subset]) => this._enqueueApply(handler, subset)));

        if (epoch !== this._stateEpoch || this._stateReady) return;
        // First syncState of a joined session is done: report whatever the server didn't know about.
        this._stateReady = true;
        await this._reportState();
    }

    /** Applies `subset` through the handler, one apply at a time per handler. */
    _enqueueApply = (handler, subset) => {
        handler.queue = handler.queue.then(async () => {
            const epoch = this._stateEpoch;
            const keys = Object.keys(subset);
            keys.forEach(key => this._applyingKeys.add(key));
            try {
                await handler.apply({ ...subset });
            } catch (error) {
                console.error('EdiromConnectedWorkspace: state handler apply() failed.', error);
            } finally {
                keys.forEach(key => this._applyingKeys.delete(key));
            }
            if (epoch !== this._stateEpoch) return;
            await this._reconcile(handler, subset);
        }).catch((error) => {
            console.error('EdiromConnectedWorkspace: state apply queue failed.', error);
        });
        return handler.queue;
    }

    /** Reports back values the app could not reach (cause "syncResult", never fanned out by the server). */
    _reconcile = async (handler, asked) => {
        const actual = await this._readHandlerState(handler);
        const mismatch = {};
        for (const [key, value] of Object.entries(asked)) {
            if (key in actual && actual[key] !== value) mismatch[key] = actual[key];
        }
        if (Object.keys(mismatch).length === 0) return;
        Object.assign(this._knownState, mismatch);
        const message = protocol.build('updateState', { patch: mismatch, cause: 'syncResult' });
        this.sendMessage(message.type, message.payload);
    }

    /** Applies syncState keys that arrived before this handler existed, then reports the rest of its state. */
    _activateStateHandler = async (handler) => {
        const epoch = this._stateEpoch;
        const pending = {};
        for (const key of handler.keys) {
            if (key in this._pendingSync) {
                pending[key] = this._pendingSync[key];
                delete this._pendingSync[key];
            }
        }
        if (Object.keys(pending).length > 0) {
            await this._enqueueApply(handler, pending);
        }
        if (epoch !== this._stateEpoch || !this._stateReady) return;
        this.updateState(await this._readHandlerState(handler));
    }

    // -------------------------------------------------------------------------
    // Document Transfer
    //
    // Hands a document (a link such as `xmldb:exist:///…/doc.xml#measure12`)
    // over to another member of the session (see DOCUMENT TRANSFER in
    // ws-protocol.js). This component decides where it goes, guides the user
    // (popover pages, toasts) and waits for the target's confirmation. The
    // host app only says which link it shows (`shareDocument`) and opens what
    // it receives (`registerDocumentHandler`).
    // -------------------------------------------------------------------------

    /**
     * Sends a document to another device of the session. Depending on the
     * session, it
     * - opens the popover to join or create a session (not in one),
     * - opens the session information to invite a device (alone in it),
     * - sends straight to the only other member, or
     * - lets the user pick the device on the "Send to device" page.
     * Toasts tell the user what happened. The promise resolves once the
     * outcome is known; only with `status: 'sent'` has the target opened
     * the document, and the host should then close it on its side.
     *
     * @param {string} link - The document and position, e.g. `xmldb:exist:///db/…/source.xml#measure12`
     * @returns {Promise<{status: 'sent'|'cancelled'|'failed', reason?: string, detail?: string|null,
     *   targetName?: string, returnLink?: string|null}>} `returnLink`: a document the target sent
     *   back in exchange (it shows only one at a time), which the host should open in its place.
     *   `reason` for 'cancelled': noDocument, busy, notInSession, noOtherDevices, cancelled;
     *   for 'failed': one of TRANSFER_FAILURE_REASONS or 'sessionEnded'.
     */
    shareDocument = async (link) => {
        if (typeof link !== 'string' || link === '') return { status: 'cancelled', reason: 'noDocument' };
        // One transfer at a time: a second click while one is running is ignored.
        if (this._pendingShare || this._pickResolve) return { status: 'cancelled', reason: 'busy' };

        if (this._connectionState !== 'session') {
            this._openPopover(this._startPageForState());
            this._showNotification(this._t('share.notInSession'), 'red');
            return { status: 'cancelled', reason: 'notInSession' };
        }

        const targets = this._shareTargets();
        if (targets.length === 0) {
            this._openPopover('sessionInformation');
            this._showNotification(this._t('share.noOtherDevices'), 'red');
            return { status: 'cancelled', reason: 'noOtherDevices' };
        }

        let target;
        if (targets.length === 1) {
            target = targets[0];
            if (!this._isShareTargetAvailable(target)) {
                const targetName = this._memberName(target);
                this._showNotification(this._t('share.failed.unavailable', { name: targetName }), 'red');
                return { status: 'failed', reason: protocol.TRANSFER_FAILURE_REASONS.targetUnavailable, targetName };
            }
        } else {
            target = await this._pickShareTarget();
            if (!target) return { status: 'cancelled', reason: 'cancelled' };
        }
        return this._sendDocumentTo(target, link);
    }

    /**
     * Registers how the host app opens a document another member sent here.
     * Documents are opened one at a time, in the order they arrive.
     *
     * @param {Object} handler
     * @param {(link: string, info: {fromName: string}) => Promise<{opened: boolean, reason?: string,
     *   returnLink?: string|null}>} handler.open - Opens the document. `opened: false` (with a short
     *   `reason`, e.g. 'notReady') leaves it with the sender. `returnLink`: a document this app had
     *   open and gives back in exchange, because it shows only one at a time.
     * @returns {() => void} Function that unregisters the handler
     */
    registerDocumentHandler = (handler) => {
        if (!handler || typeof handler.open !== 'function') {
            throw new Error('EdiromConnectedWorkspace: a document handler needs open().');
        }
        const entry = { open: handler.open };
        this._documentHandler = entry;
        return () => {
            if (this._documentHandler === entry) this._documentHandler = null;
        };
    }

    /** The other members of the session, whether they can receive right now or not. */
    _shareTargets = () => (this._sessionData?.sessionMembers ?? []).filter(member => member.id !== this._clientId);

    /** A member that is reconnecting (reloading its page) has no connection to receive anything on. */
    _isShareTargetAvailable = (member) => member.status !== protocol.MEMBER_STATUS.reconnecting;

    _memberName = (member) => member?.metadata?.name || this._t('member.unknown');

    /** Shows the "Send to device" page; resolves with the member the user picks, or null if they cancel. */
    _pickShareTarget = () => new Promise((resolve) => {
        this._pickResolve = resolve;
        this._openPopover('sendTargetPage');
    })

    /** Ends a running pick (no-op if none): `member` is the choice, null cancels. */
    _endPick = (member) => {
        const resolve = this._pickResolve;
        if (!resolve) return;
        this._pickResolve = null;
        resolve(member);
    }

    _sendDocumentTo = (target, link) => new Promise((resolve) => {
        const transferId = generateTransferId();
        const targetName = this._memberName(target);
        this._pendingShare = { transferId, targetName, resolve };
        const sent = this._sendProtocolMessage('sendDocument', { transferId, targetClientId: target.id, link });
        if (!sent) {
            this._pendingShare = null;
            this._showNotification(this._t('share.failed.generic'), 'red');
            resolve({ status: 'failed', reason: 'sessionEnded', targetName });
        }
        // No timer here: the server answers in any case (delivered, refused, target left, timed out).
    })

    _handleTransferResult = (message) => {
        const pending = this._pendingShare;
        if (!pending || message.transferId !== pending.transferId) return;
        this._pendingShare = null;
        const targetName = message.targetName || pending.targetName;
        if (message.delivered) {
            const returnLink = typeof message.returnLink === 'string' && message.returnLink ? message.returnLink : null;
            this._showNotification(this._t(returnLink ? 'share.swapped' : 'share.sent', { name: targetName }), 'green');
            pending.resolve({ status: 'sent', targetName, returnLink });
            return;
        }
        const reasons = protocol.TRANSFER_FAILURE_REASONS;
        const textKey = {
            [reasons.targetUnavailable]: 'share.failed.unavailable',
            [reasons.targetLeft]: 'share.failed.left',
            [reasons.targetNotFound]: 'share.failed.left',
            [reasons.timeout]: 'share.failed.timeout',
            [reasons.rejected]: 'share.failed.rejected'
        }[message.reason] ?? 'share.failed.generic';
        this._showNotification(this._t(textKey, { name: targetName }), 'red');
        pending.resolve({ status: 'failed', reason: message.reason ?? 'unknown', detail: message.detail ?? null, targetName });
    }

    /** The session ended (or is being left): a pick is cancelled, a document on its way stays with the host. */
    _abortShare = () => {
        this._endPick(null);
        const pending = this._pendingShare;
        if (!pending) return;
        this._pendingShare = null;
        pending.resolve({ status: 'failed', reason: 'sessionEnded', targetName: pending.targetName });
    }

    _handleIncomingDocument = (message) => {
        this._incomingQueue = this._incomingQueue
            .then(() => this._openIncomingDocument(message))
            .catch((error) => console.error('EdiromConnectedWorkspace: handling a received document failed.', error));
    }

    _openIncomingDocument = async ({ transferId, fromName, link }) => {
        let result = { opened: false, reason: 'unsupported' };
        if (this._documentHandler && typeof link === 'string') {
            try {
                result = (await this._documentHandler.open(link, { fromName: fromName || this._t('member.unknown') })) ?? { opened: false, reason: 'error' };
            } catch (error) {
                console.error('EdiromConnectedWorkspace: the document handler failed to open a received document.', error);
                result = { opened: false, reason: 'error' };
            }
        }
        const opened = result.opened === true;
        this._sendProtocolMessage('documentResult', {
            transferId,
            opened,
            reason: opened ? null : String(result.reason ?? 'unknown').slice(0, protocol.TRANSFER_LIMITS.maxReasonLength),
            returnLink: opened && typeof result.returnLink === 'string' && result.returnLink ? result.returnLink : null
        });
        if (opened) {
            this._showNotification(this._t('share.received', { name: fromName || this._t('member.unknown') }), 'green');
        }
    }

    /** Sends a protocol message by name; false if there is no open connection. */
    _sendProtocolMessage = (name, args) => {
        if (this._webSocket?.readyState !== WebSocket.OPEN) return false;
        this._webSocket.send(JSON.stringify(protocol.build(name, args)));
        return true;
    }

    // -------------------------------------------------------------------------
    // Session Info
    // -------------------------------------------------------------------------

    _setSessionId = (sessionId) => {
        this._sessionId = sessionId;
        if (this._currentPageName === 'invitePage') {
            const sessionIdEl = this._sessionContent?.querySelector('#session-id');
            if (sessionIdEl) sessionIdEl.textContent = sessionId;
            const urlTextEl = this._sessionContent?.querySelector('.url-text');
            if (urlTextEl) urlTextEl.textContent = this._getFullInviteUrl() ?? '—';
            const qrPlaceholder = this._sessionContent?.querySelector('#qr-code-placeholder');
            if (qrPlaceholder) this._renderQrCode(qrPlaceholder);
        }
    }

    _getFullInviteUrl = () => {
        if (!this._sessionId) return null;
        if (!this._inviteUrl) return this._sessionId;
        try {
            const url = new URL(this._inviteUrl, window.location.href);
            url.searchParams.set('session', this._sessionId);
            return url.toString();
        } catch (e) {
            console.warn('EdiromConnectedWorkspace: invalid invite-url, falling back to session id.', e);
            return this._sessionId;
        }
    }

    _updateMembersList = () => {
        if (!this._sessionData) return;
        const membersList = this._sessionContent?.querySelector('#session-members-list');
        if (membersList) {
            this._renderMembersIntoList(membersList);
        }
        const shareTargetsList = this._sessionContent?.querySelector('#share-targets-list');
        if (shareTargetsList) {
            this._renderShareTargetsIntoList(shareTargetsList);
        }
    }

    // -------------------------------------------------------------------------
    // Notification Toasts
    // -------------------------------------------------------------------------

    _toastIconMap = { green: 'check_circle', yellow: 'warning', red: 'error', grey: 'info' };

    _showNotification = (message, type = 'grey') => {
        const toast = this._createToast(message, type);
        const host = this._notificationHost;
        if (!host) return;

        // FLIP: First — record current positions of existing toasts
        const existingToasts = [...host.children];
        const oldRects = existingToasts.map(el => el.getBoundingClientRect());

        // Prepend new toast (newest at top)
        host.prepend(toast);

        // Show the notification host if not already open
        if (!host.matches(':popover-open')) {
            host.showPopover();
        }

        // FLIP: Last — get new positions after prepend
        const newRects = existingToasts.map(el => el.getBoundingClientRect());

        // FLIP: Invert — translate existing toasts so they appear unmoved
        existingToasts.forEach((el, i) => {
            const deltaY = oldRects[i].top - newRects[i].top;
            if (deltaY !== 0) {
                el.style.transition = 'none';
                el.style.transform = `translateY(${deltaY}px)`;
            }
        });

        // Force reflow
        host.offsetHeight;

        // FLIP: Play — animate existing toasts down to their new positions
        existingToasts.forEach(el => {
            el.style.transition = 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)';
            el.style.transform = '';
            el.addEventListener('transitionend', () => {
                el.style.transition = '';
            }, { once: true });
        });

        // Auto-dismiss after 3 s
        toast._dismissTimer = setTimeout(() => this._dismissToast(toast), 3000);
    }

    _createToast = (message, type) => {
        const toast = document.createElement('div');
        toast.className = `notification-toast toast-${type}`;

        const icon = document.createElement('edirom-icon');
        icon.setAttribute('name', this._toastIconMap[type] ?? 'info');
        icon.setAttribute('size', 'fill');
        toast.appendChild(icon);

        const msg = document.createElement('span');
        msg.className = 'toast-message';
        msg.textContent = message;
        toast.appendChild(msg);

        const progressBar = document.createElement('div');
        progressBar.className = 'toast-progress-bar';
        const progressInner = document.createElement('div');
        progressInner.className = 'toast-progress-inner';
        progressBar.appendChild(progressInner);
        toast.appendChild(progressBar);

        return toast;
    }

    _dismissToast = (toast) => {
        clearTimeout(toast._dismissTimer);
        toast.classList.add('dismissing');
        toast.addEventListener('animationend', () => {
            this._removeToast(toast);
        }, { once: true });
    }

    _removeToast = (toast) => {
        const host = this._notificationHost;
        if (!host) return;

        // FLIP: First — record positions of remaining toasts before removal
        const remaining = [...host.children].filter(el => el !== toast);
        const oldRects = remaining.map(el => el.getBoundingClientRect());

        toast.remove();

        if (host.children.length === 0) {
            host.hidePopover();
            return;
        }

        // FLIP: Last — positions after removal (toasts shift up)
        const newRects = remaining.map(el => el.getBoundingClientRect());

        // FLIP: Invert
        remaining.forEach((el, i) => {
            const deltaY = oldRects[i].top - newRects[i].top;
            if (deltaY !== 0) {
                el.style.transition = 'none';
                el.style.transform = `translateY(${deltaY}px)`;
            }
        });

        // Force reflow
        host.offsetHeight;

        // FLIP: Play
        remaining.forEach(el => {
            el.style.transition = 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)';
            el.style.transform = '';
            el.addEventListener('transitionend', () => {
                el.style.transition = '';
            }, { once: true });
        });
    }

    _showJoinError = (msg) => {
        this._joinError = msg;
        const errorEl = this._sessionContent?.querySelector('.join-error');
        if (errorEl) {
            errorEl.textContent = msg;
            errorEl.hidden = false;
        }
    }

    // -------------------------------------------------------------------------
    // Page System
    // -------------------------------------------------------------------------

    _switchPage = (pageName, { pushHistory = true } = {}) => {
        // Moving away from the send target page without choosing a device cancels sending.
        if (pageName !== 'sendTargetPage') this._endPick(null);
        if (pushHistory && this._currentPageName !== null) {
            this._pageHistory.push(this._currentPageName);
        }
        this._currentPageName = pageName;
        if (!this._sessionContent) return;
        this._sessionContent.innerHTML = '';
        let pageEl;
        switch (pageName) {
            case 'initialPage': pageEl = this._buildInitialPage(); break;
            case 'sessionInformation': pageEl = this._buildSessionInformationPage(); break;
            case 'invitePage': pageEl = this._buildInvitePage(); break;
            case 'joinPage': pageEl = this._buildJoinPage(); break;
            case 'failedConnectionPage': pageEl = this._buildFailedConnectionPage(); break;
            case 'sendTargetPage': pageEl = this._buildSendTargetPage(); break;
            default:
                console.warn(`EdiromConnectedWorkspace: unknown page "${pageName}"`);
                return;
        }
        this._sessionContent.appendChild(pageEl);
        this._updateBackButton();
    }

    _navigateBack = () => {
        if (this._pageHistory.length === 0) return;
        const prevPage = this._pageHistory.pop();
        this._switchPage(prevPage, { pushHistory: false });
    }

    _updateBackButton = () => {
        if (!this._backButton) return;
        if (this._pageHistory.length > 0) {
            this._backButton.classList.remove('hidden');
        } else {
            this._backButton.classList.add('hidden');
        }
    }

    // -------------------------------------------------------------------------
    // Page Builders
    // -------------------------------------------------------------------------

    _buildFailedConnectionPage = () => {
        const page = document.createElement('div');
        page.className = 'page-failed-connection';

        const card = document.createElement('div');
        card.className = 'connection-error-card';
        const cardIcon = document.createElement('edirom-icon');
        cardIcon.setAttribute('name', 'cloud_off');
        cardIcon.setAttribute('size', 'fill');
        const cardText = document.createElement('p');
        cardText.textContent = this._t(this._incompatibleServer ? 'notify.incompatible' : 'failed.noConnection');
        card.appendChild(cardIcon);
        card.appendChild(cardText);
        page.appendChild(card);

        const retryButton = document.createElement('button');
        retryButton.className = 'add-device-button';
        const retryIcon = document.createElement('edirom-icon');
        retryIcon.setAttribute('name', 'refresh');
        retryIcon.setAttribute('size', 'fill');
        const retryLabel = document.createElement('span');
        retryLabel.textContent = this._t('failed.retry');
        retryButton.appendChild(retryIcon);
        retryButton.appendChild(retryLabel);
        retryButton.addEventListener('click', () => {
            this._runAvailabilityCheck({ isRetry: true });
        });
        page.appendChild(retryButton);

        return page;
    }

    _buildInitialPage = () => {
        const page = document.createElement('div');
        page.className = 'page-initial';

        // Device name row
        const deviceNameRow = document.createElement('div');
        deviceNameRow.className = 'device-name-row';

        const label = document.createElement('span');
        label.className = 'device-name-label';
        label.textContent = this._t('initial.deviceName');

        const nameSpan = document.createElement('span');
        nameSpan.className = 'device-name-text';
        nameSpan.title = this._t('device.editName');
        nameSpan.textContent = this.deviceName || '';

        const editButton = document.createElement('button');
        editButton.className = 'icon-button';
        this._setLabel(editButton, 'device.editName');
        const editIcon = document.createElement('edirom-icon');
        editIcon.setAttribute('name', 'edit');
        editIcon.setAttribute('size', 'fill');
        editButton.appendChild(editIcon);

        const startEditing = () => {
            if (deviceNameRow.contains(document.activeElement) && document.activeElement.tagName === 'INPUT') return;
            const input = document.createElement('input');
            input.type = 'text';
            input.className = 'device-name-input';
            input.value = this.deviceName || '';
            input.minLength = 1;
            input.maxLength = 64;

            const save = () => {
                console.log('Saving device name:', input.value);
                const newName = input.value.trim()
                this.deviceName = newName;
                this.onDeviceNameChange();
                nameSpan.textContent = newName;
                if (input.parentNode === deviceNameRow) {
                    deviceNameRow.replaceChild(nameSpan, input);
                }
                editButton.style.visibility = '';
            };

            input.addEventListener('blur', save);
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') { e.preventDefault(); input.blur(); }
                if (e.key === 'Escape') {
                    e.stopPropagation(); // cancel editing only, keep popover open
                    if (input.parentNode === deviceNameRow) {
                        deviceNameRow.replaceChild(nameSpan, input);
                    }
                    editButton.style.visibility = '';
                }
            });

            deviceNameRow.replaceChild(input, nameSpan);
            editButton.style.visibility = 'hidden';
            input.focus();
            input.select();
        };

        nameSpan.addEventListener('click', startEditing);
        editButton.addEventListener('click', startEditing);

        deviceNameRow.appendChild(label);
        deviceNameRow.appendChild(nameSpan);
        deviceNameRow.appendChild(editButton);
        page.appendChild(deviceNameRow);

        // Action buttons row
        const actionRow = document.createElement('div');
        actionRow.className = 'action-buttons-row';

        const newSessionBtn = document.createElement('button');
        newSessionBtn.className = 'action-button';
        const newSessionIcon = document.createElement('edirom-icon');
        newSessionIcon.setAttribute('name', 'add_box');
        newSessionIcon.setAttribute('size', 'fill');
        const newSessionLabel = document.createElement('span');
        newSessionLabel.textContent = this._t('initial.createSession');
        newSessionBtn.appendChild(newSessionIcon);
        newSessionBtn.appendChild(newSessionLabel);
        newSessionBtn.addEventListener('click', () => {
            this._createNewSession();
        });

        const joinSessionBtn = document.createElement('button');
        joinSessionBtn.className = 'action-button';
        const joinSessionIcon = document.createElement('edirom-icon');
        joinSessionIcon.setAttribute('name', 'login');
        joinSessionIcon.setAttribute('size', 'fill');
        const joinSessionLabel = document.createElement('span');
        joinSessionLabel.textContent = this._t('initial.joinSession');
        joinSessionBtn.appendChild(joinSessionIcon);
        joinSessionBtn.appendChild(joinSessionLabel);
        joinSessionBtn.addEventListener('click', () => this._switchPage('joinPage'));

        actionRow.appendChild(newSessionBtn);
        actionRow.appendChild(joinSessionBtn);
        page.appendChild(actionRow);

        // Intro text
        const introText = document.createElement('p');
        introText.className = 'intro-text';
        introText.textContent = this._t('initial.intro');
        page.appendChild(introText);

        return page;
    }

    _buildSessionInformationPage = () => {
        const page = document.createElement('div');
        page.className = 'page-session-information';

        const h1 = document.createElement('h1');
        h1.textContent = this._t('session.title');
        page.appendChild(h1);

        const h2 = document.createElement('h2');
        h2.textContent = this._t('session.devices');
        page.appendChild(h2);

        const membersList = document.createElement('div');
        membersList.id = 'session-members-list';
        membersList.className = 'members-table';
        this._renderMembersIntoList(membersList);
        page.appendChild(membersList);

        const addDeviceBtn = document.createElement('button');
        addDeviceBtn.className = 'add-device-button';
        const addDeviceIcon = document.createElement('edirom-icon');
        addDeviceIcon.setAttribute('name', 'add_to_queue');
        addDeviceIcon.setAttribute('size', 'fill');
        const addDeviceLabel = document.createElement('span');
        addDeviceLabel.textContent = this._t('session.addDevice');
        addDeviceBtn.appendChild(addDeviceIcon);
        addDeviceBtn.appendChild(addDeviceLabel);
        addDeviceBtn.addEventListener('click', () => this._switchPage('invitePage'));
        page.appendChild(addDeviceBtn);

        const leaveSessionBtn = document.createElement('button');
        leaveSessionBtn.className = 'add-device-button';
        const leaveIcon = document.createElement('edirom-icon');
        leaveIcon.setAttribute('name', 'logout');
        leaveIcon.setAttribute('size', 'fill');
        const leaveLabel = document.createElement('span');
        leaveLabel.textContent = this._t('session.leave');
        leaveSessionBtn.appendChild(leaveIcon);
        leaveSessionBtn.appendChild(leaveLabel);
        leaveSessionBtn.addEventListener('click', () => {
            const shouldLeave = window.confirm(this._t('session.leaveConfirm'));
            if (shouldLeave) {
                this._disconnectReason = 'left';
                this._sendRemoveClient(this._clientId);
            }
        });

        const dissolveSessionBtn = document.createElement('button');
        dissolveSessionBtn.className = 'add-device-button dissolve-session-button';
        const dissolveIcon = document.createElement('edirom-icon');
        dissolveIcon.setAttribute('name', 'destruction');
        dissolveIcon.setAttribute('size', 'fill');
        const dissolveLabel = document.createElement('span');
        dissolveLabel.textContent = this._t('session.dissolve');
        dissolveSessionBtn.appendChild(dissolveIcon);
        dissolveSessionBtn.appendChild(dissolveLabel);
        dissolveSessionBtn.addEventListener('click', () => {
            const shouldDissolve = window.confirm(this._t('session.dissolveConfirm'));
            if (shouldDissolve) {
                this._sendDissolveSession();
            }
        });

        const footer = document.createElement('div');
        footer.className = 'session-info-footer';
        footer.appendChild(leaveSessionBtn);
        footer.appendChild(dissolveSessionBtn);
        page.appendChild(footer);

        return page;
    }

    _buildInvitePage = () => {
        const page = document.createElement('div');
        page.className = 'page-invite';

        // Session ID
        const sessionIdContainer = document.createElement('div');
        sessionIdContainer.className = 'invite-type-container';
        let inviteTypeLabel = document.createElement('div');
        inviteTypeLabel.className = 'invite-type-label';
        inviteTypeLabel.textContent = this._t('invite.sessionId');
        sessionIdContainer.appendChild(inviteTypeLabel);
        const sessionIdEl = document.createElement('div');
        sessionIdEl.id = 'session-id';
        sessionIdEl.textContent = this._sessionId ?? '—';
        sessionIdContainer.appendChild(sessionIdEl);
        page.appendChild(sessionIdContainer);

        // QR code
        const qrContainer = document.createElement('div');
        qrContainer.className = 'invite-type-container';
        inviteTypeLabel = document.createElement('div');
        inviteTypeLabel.className = 'invite-type-label';
        inviteTypeLabel.textContent = this._t('invite.qrCode');
        qrContainer.appendChild(inviteTypeLabel);
        const qrPlaceholder = document.createElement('div');
        qrPlaceholder.id = 'qr-code-placeholder';
        this._renderQrCode(qrPlaceholder)
        qrContainer.appendChild(qrPlaceholder);
        page.appendChild(qrContainer);

        // Invite URL row
        const urlContainer = document.createElement('div');
        urlContainer.className = 'invite-type-container';
        inviteTypeLabel = document.createElement('div');
        inviteTypeLabel.className = 'invite-type-label';
        inviteTypeLabel.textContent = this._t('invite.url');
        urlContainer.appendChild(inviteTypeLabel);
        const urlRow = document.createElement('div');
        urlRow.className = 'url-row';

        const urlText = document.createElement('p');
        urlText.className = 'url-text';
        urlText.textContent = this._getFullInviteUrl() ?? '—';

        // Copy button in a relative wrapper for tooltip positioning
        const copyWrapper = document.createElement('div');
        copyWrapper.className = 'copy-btn-wrapper';

        const copyTooltip = document.createElement('span');
        copyTooltip.className = 'copy-tooltip';
        copyTooltip.textContent = this._t('invite.copied');

        const copyBtn = document.createElement('button');
        copyBtn.className = 'icon-button';
        this._setLabel(copyBtn, 'invite.copyUrl');
        const copyIcon = document.createElement('edirom-icon');
        copyIcon.setAttribute('name', 'content_copy');
        copyIcon.setAttribute('size', 'fill');
        copyBtn.appendChild(copyIcon);

        let tooltipTimer = null;
        copyBtn.addEventListener('click', () => {
            const currentUrl = urlText.textContent;
            navigator.clipboard?.writeText(currentUrl).then(() => {
                clearTimeout(tooltipTimer);
                copyTooltip.classList.add('visible');
                tooltipTimer = setTimeout(() => copyTooltip.classList.remove('visible'), 2000);
            }).catch(err => {
                console.warn('EdiromConnectedWorkspace: clipboard write failed.', err);
            });
        });

        copyWrapper.appendChild(copyTooltip);
        copyWrapper.appendChild(copyBtn);

        // Share button — hidden on devices/browsers that don't support the Web Share API
        const shareBtn = document.createElement('button');
        shareBtn.className = 'icon-button';
        this._setLabel(shareBtn, 'invite.share');
        const shareIcon = document.createElement('edirom-icon');
        shareIcon.setAttribute('name', 'share');
        shareIcon.setAttribute('size', 'fill');
        shareBtn.appendChild(shareIcon);
        shareBtn.addEventListener('click', () => {
            const currentUrl = urlText.textContent;
            navigator.share({ url: currentUrl }).catch(err => {
                if (err.name !== 'AbortError') {
                    console.warn('EdiromConnectedWorkspace: share failed.', err);
                }
            });
        });
        if (typeof navigator.share !== 'function') {
            shareBtn.style.display = 'none';
        }

        urlRow.appendChild(urlText);
        urlRow.appendChild(copyWrapper);
        urlRow.appendChild(shareBtn);
        urlContainer.appendChild(urlRow);
        page.appendChild(urlContainer);

        return page;
    }

    _buildJoinPage = () => {
        const page = document.createElement('div');
        page.className = 'page-join';

        // Session ID input row
        const inputRow = document.createElement('div');
        inputRow.className = 'join-input-row';

        const inputLabel = document.createElement('p');
        inputLabel.className = 'join-input-label';
        inputLabel.textContent = this._t('join.enterSessionId');

        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'join-input';
        input.minLength = 6;
        input.maxLength = 6;
        input.placeholder = '······';
        input.setAttribute('autocomplete', 'off');
        input.setAttribute('autocorrect', 'off');
        input.setAttribute('autocapitalize', 'characters');
        input.setAttribute('spellcheck', 'false');
        input.addEventListener('input', () => {
            if (input.value.trim().length === 6) {
                this._joinSession(input.value);
            }
        });

        inputRow.appendChild(inputLabel);
        inputRow.appendChild(input);
        page.appendChild(inputRow);

        return page;
    }

    _buildSendTargetPage = () => {
        const page = document.createElement('div');
        page.className = 'page-send-target';

        const h1 = document.createElement('h1');
        h1.textContent = this._t('share.title');
        page.appendChild(h1);

        const list = document.createElement('div');
        list.id = 'share-targets-list';
        list.className = 'share-targets';
        this._renderShareTargetsIntoList(list);
        page.appendChild(list);

        return page;
    }

    // -------------------------------------------------------------------------
    // Page Helpers
    // -------------------------------------------------------------------------

    /**
     * The device icon (with its type as tooltip) and the name of a member, as
     * both member lists show them. A reconnecting member gets a status note.
     * @returns {{iconCol: HTMLElement, nameCol: HTMLElement, nameSpan: HTMLElement}}
     */
    _buildMemberIdentity = (member) => {
        const iconCol = document.createElement('div');
        iconCol.className = 'member-icon';
        const deviceIcon = document.createElement('edirom-icon');
        const reportedType = member.metadata?.deviceType;
        const deviceType = Object.hasOwn(DEVICE_TYPES, reportedType) ? DEVICE_TYPES[reportedType] : DEVICE_TYPES.unknown;
        deviceIcon.setAttribute('name', deviceType.icon);
        iconCol.title = this._t(deviceType.labelKey);
        deviceIcon.setAttribute('size', 'fill');
        iconCol.appendChild(deviceIcon);

        const nameCol = document.createElement('div');
        nameCol.className = 'member-name';
        const nameSpan = document.createElement('span');
        nameSpan.textContent = member.metadata?.name ?? '—';
        nameCol.appendChild(nameSpan);
        if (member.status === protocol.MEMBER_STATUS.reconnecting) {
            const statusSpan = document.createElement('span');
            statusSpan.className = 'member-status';
            statusSpan.textContent = this._t('member.reconnecting');
            nameCol.appendChild(statusSpan);
        }
        return { iconCol, nameCol, nameSpan };
    }

    /** The other members as big buttons; choosing one sends the document there (see `shareDocument`). */
    _renderShareTargetsIntoList = (container) => {
        container.innerHTML = '';
        const targets = this._shareTargets();
        if (targets.length === 0) {
            const empty = document.createElement('p');
            empty.className = 'share-empty';
            empty.textContent = this._t('share.noTargets');
            container.appendChild(empty);
            return;
        }
        for (const member of targets) {
            const row = document.createElement('button');
            row.type = 'button';
            row.className = 'share-target-row';
            row.disabled = !this._isShareTargetAvailable(member);
            const { iconCol, nameCol } = this._buildMemberIdentity(member);
            row.appendChild(iconCol);
            row.appendChild(nameCol);
            row.addEventListener('click', () => {
                this._endPick(member);
                this._closePopover();
            });
            container.appendChild(row);
        }
    }

    _renderMembersIntoList = (container) => {
        container.innerHTML = '';
        if (!this._sessionData) return;
        const members = [...(this._sessionData.sessionMembers ?? [])];
        members.sort((a, b) => (a.id === this._clientId ? -1 : b.id === this._clientId ? 1 : 0));

        for (const member of members) {
            const isOwn = member.id === this._clientId;
            const isReconnecting = member.status === 'reconnecting';
            const row = document.createElement('div');
            row.className = isReconnecting ? 'member-row reconnecting' : 'member-row';

            // Col 1: device icon, col 2: client name
            const { iconCol, nameCol, nameSpan } = this._buildMemberIdentity(member);
            row.appendChild(iconCol);
            row.appendChild(nameCol);

            // Col 3: action buttons
            const actionsCol = document.createElement('div');
            actionsCol.className = 'member-actions';

            if (isOwn) {
                const editBtn = document.createElement('button');
                editBtn.className = 'icon-button';
                this._setLabel(editBtn, 'device.editName');
                const editIcon = document.createElement('edirom-icon');
                editIcon.setAttribute('name', 'edit');
                editIcon.setAttribute('size', 'fill');
                editBtn.appendChild(editIcon);
                editBtn.addEventListener('click', () => {
                    if (nameCol.querySelector('input')) return;
                    const input = document.createElement('input');
                    input.type = 'text';
                    input.className = 'member-name-input';
                    input.value = member.metadata?.name ?? '';
                    input.maxLength = 64;
                    const save = () => {
                        const newName = input.value.trim() || member.metadata?.name || '—';
                        this.deviceName = newName;
                        this.onDeviceNameChange();
                        this._sendUpdateClientName(newName);
                        if (member.metadata) member.metadata.name = newName;
                        nameSpan.textContent = newName;
                        if (input.parentNode === nameCol) nameCol.replaceChild(nameSpan, input);
                    };
                    input.addEventListener('blur', save);
                    input.addEventListener('keydown', (e) => {
                        if (e.key === 'Enter') { e.preventDefault(); input.blur(); }
                        if (e.key === 'Escape') {
                            e.stopPropagation(); // cancel editing only, keep popover open
                            if (input.parentNode === nameCol) nameCol.replaceChild(nameSpan, input);
                        }
                    });
                    nameCol.replaceChild(input, nameSpan);
                    input.focus();
                    input.select();
                });
                actionsCol.appendChild(editBtn);
            }

            // A member that is only reconnecting has no connection to remove; it either comes back or expires.
            const removeBtn = document.createElement('button');
            removeBtn.className = 'icon-button';
            removeBtn.hidden = isReconnecting;
            this._setLabel(removeBtn, 'member.remove');
            const removeIcon = document.createElement('edirom-icon');
            removeIcon.setAttribute('name', 'close');
            removeIcon.setAttribute('size', 'fill');
            removeBtn.appendChild(removeIcon);
            removeBtn.addEventListener('click', () => {
                const deviceName = member.metadata?.name || this._t('member.unknown');
                const shouldRemove = window.confirm(this._t('member.removeConfirm', { name: deviceName }));
                if (shouldRemove) {
                    this._sendRemoveClient(member.id);
                }
            });
            actionsCol.appendChild(removeBtn);

            row.appendChild(actionsCol);
            container.appendChild(row);
        }
    }

    _renderQrCode = (containerEl) => {
        if (!this._sessionId) return;
        const content = this._getFullInviteUrl() ?? this._sessionId.toString();
        if (typeof qrcode === 'function') {
            const qr = qrcode(0, 'M');
            qr.addData(content);
            qr.make();
            containerEl.innerHTML = qr.createImgTag(6);
        } else {
            containerEl.textContent = content;
        }
    }

    getDeviceType = () => {
        // Fix for iPadOS 13+ which lies about being a Mac
        const isIPad = /Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
        if (isIPad) return 'tablet';

        if (this.browser) return this.browser.getPlatformType();
        return 'desktop'; // fallback when bowser hasn't loaded yet
    }

    getOSName = () => {
        // Fix for iPadOS 13+ which lies about being a Mac
        const isIPad = /Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
        if (isIPad) return 'iPadOS';
        if (this.browser) return this.browser.getOSName();
        return ''; // fallback when bowser hasn't loaded yet
    }

    getVendor = () => {
        if (this.browser) return this.browser.getPlatform().vendor || '';
        return ''; // fallback when bowser hasn't loaded yet
    }

    generateDeviceName = () => {
        const deviceType = this.getDeviceType();
        const osName = this.getOSName();
        const vendor = this.getVendor();

        let deviceTypeLabel = '';
        if (deviceType === 'mobile') {
            deviceTypeLabel = 'Smartphone';
        } else if (deviceType === 'tablet') {
            deviceTypeLabel = 'Tablet';
        } else {
            deviceTypeLabel = 'Computer';
        }

        let deviceName = `${vendor} ${osName} ${deviceTypeLabel}`.trim();

        if (!deviceName) {
            deviceName = 'Unknown Device';
        }

        return deviceName;
    }

    initDeviceName = () => {
        console.log('EdiromConnectedWorkspace: initializing device name...');
        let deviceName = "";
        deviceName = localStorage.getItem('workspace-device-name');
        if (!deviceName) {
            deviceName = this.generateDeviceName();
        }
        this.deviceName = deviceName;
        console.log('EdiromConnectedWorkspace: initialized device name as', this.deviceName);
        this.onDeviceNameChange();
    }

    onDeviceNameChange = () => {
        // if (this._webSocket && this._webSocket.readyState === WebSocket.OPEN) {
        //     this._webSocket.send(JSON.stringify({
        //         message: 'updateDeviceName',
        //         deviceName: this.deviceName
        //     }));
        // }

        localStorage.setItem('workspace-device-name', this.deviceName);
    }
}

if (!customElements.get('edirom-connected-workspace')) {
    customElements.define('edirom-connected-workspace', EdiromConnectedWorkspace);
}

