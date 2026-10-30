/** Trusted provisioning integration. Credentials remain in memory and are never put in URLs or browser storage. */
export interface SessionAccess { sessionId: string; accessToken: string; stopSigningKey?: CryptoKey }
let current: Readonly<SessionAccess> | undefined;
const listeners = new Set<() => void>();
export function installSessionAccess(access: SessionAccess | undefined): void {
  if (access && (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(access.sessionId) || !access.accessToken || /\s/.test(access.accessToken))) throw new Error('Invalid session access context.');
  if (access?.stopSigningKey && (!(access.stopSigningKey instanceof CryptoKey) || access.stopSigningKey.algorithm.name !== 'Ed25519' || access.stopSigningKey.type !== 'private' || access.stopSigningKey.extractable || !access.stopSigningKey.usages.includes('sign'))) throw new Error('Invalid message-signing context.');
  current = access ? Object.freeze({ sessionId: access.sessionId, accessToken: access.accessToken, stopSigningKey: access.stopSigningKey }) : undefined;
  for (const listener of listeners) listener();
}
export const getSessionAccess = () => current;
export function subscribeSessionAccess(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; }

/** Host adapter event is untrusted input; the backend still verifies the bearer signature and session scope. */
export function connectSessionAccessAdapter(): () => void {
  const receive = (event: Event) => {
    if (!(event instanceof CustomEvent)) return;
    const detail: unknown = event.detail;
    if (detail === null) { installSessionAccess(undefined); return; }
    if (typeof detail !== 'object' || !('sessionId' in detail) || !('accessToken' in detail)
      || typeof detail.sessionId !== 'string' || typeof detail.accessToken !== 'string') return;
    try { installSessionAccess({ sessionId: detail.sessionId, accessToken: detail.accessToken, stopSigningKey: 'stopSigningKey' in detail && detail.stopSigningKey instanceof CryptoKey ? detail.stopSigningKey : undefined }); } catch { /* Ignore malformed adapter input; never log credential values. */ }
  };
  const receiveLocal = (event: MessageEvent<unknown>) => {
    if (current || event.origin !== window.location.origin || event.source !== window.opener) return;
    const message = event.data;
    if (!message || typeof message !== 'object' || !('type' in message) || message.type !== '100ms-local-access' || !('access' in message)) return;
    const access = message.access;
    if (!access || typeof access !== 'object' || !('sessionId' in access) || !('accessToken' in access) || typeof access.sessionId !== 'string' || typeof access.accessToken !== 'string') return;
    try { installSessionAccess({sessionId:access.sessionId,accessToken:access.accessToken,stopSigningKey:'stopSigningKey' in access && access.stopSigningKey instanceof CryptoKey?access.stopSigningKey:undefined}); window.opener = null; } catch { /* Reject malformed local invitation without logging it. */ }
  };
  window.addEventListener('message', receiveLocal);
  window.addEventListener('100ms:session-access', receive);
  return () => { window.removeEventListener('message', receiveLocal); window.removeEventListener('100ms:session-access', receive); installSessionAccess(undefined); };
}
