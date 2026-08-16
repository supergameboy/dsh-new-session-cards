/**
 * New-session configuration wizard, node half. The empty apply exists so the
 * plugin appears in the host cordis.yml / Loader; the browser half ships the
 * wizard through exports["./client"], discovered from the package.json
 * dsh.client declaration.
 */

/** Host plugin body — no host-side behavior for this client-only plugin. */
export function apply(): void {}
