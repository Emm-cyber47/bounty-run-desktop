// Launch form state and the pure rules behind it. Values live in this
// in-memory object only: nothing here (proxy and headers included) is ever
// written to storage, cookies, the URL or logs.

// Tiers in ceiling order, as the engine reports them (introspect stages).
export const TIERS = Object.freeze(['passive', 'active', 'intrusive']);
// Tier marker shapes from the UI spec: passive / active / intrusive.
export const TIER_GLYPH = Object.freeze({ passive: '□', active: '◧', intrusive: '▨' });

// Mirrors engine.MinRateLimit / engine.MaxRateLimit (Go enforces them too).
export const RATE_MIN = 0.1;
export const RATE_MAX = 1000;

export const PRESET_LABELS = Object.freeze({ quick: 'Quick', standard: 'Standard', deep: 'Deep', custom: 'Custom' });
export const DEFAULT_PRESET = 'standard';

const DOMAIN = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/;

// Port of engine.NormalizeTarget: the domain, or null when it is not one.
export function normalizeTarget(input) {
  let t = String(input ?? '').trim().toLowerCase();
  const scheme = t.indexOf('://');
  if (scheme >= 0) t = t.slice(scheme + 3);
  t = t.split('/')[0].split(':')[0].replace(/\.+$/, '');
  return DOMAIN.test(t) ? t : null;
}

// True when every dotted part is a decimal octet 0-255 (no leading zeros,
// matching Python ipaddress). Used by classifyTarget for IPv4 and CIDR.
function isIPv4(s) {
  const parts = String(s).split('.');
  if (parts.length !== 4) return false;
  return parts.every((p) => /^(0|[1-9]\d{0,2})$/.test(p) && Number(p) <= 255);
}

// Port of the engine's classify_target: an ip, a cidr, a domain, or invalid.
// IPv4 only — an IPv6 address or CIDR is invalid (matches the engine). The
// returned value is the trimmed, lowercased target the engine receives.
export function classifyTarget(input) {
  const t = String(input ?? '').trim().toLowerCase();
  if (isIPv4(t)) return { kind: 'ip', value: t };
  const slash = t.indexOf('/');
  if (slash >= 0) {
    const addr = t.slice(0, slash);
    const prefix = t.slice(slash + 1);
    if (isIPv4(addr) && /^(0|[1-9]\d?|3[0-2]|[12]\d)$/.test(prefix) && Number(prefix) <= 32) {
      return { kind: 'cidr', value: t };
    }
    // a scheme-stripped URL like example.com/path still classifies by host
  }
  const domain = normalizeTarget(input);
  // Fail closed, as the engine does: a "domain" that is really an IPv4 means a
  // malformed CIDR (10.0.0.5/33) or ip:port — reject it rather than scan a host
  // the user did not mean.
  if (domain && !isIPv4(domain)) return { kind: 'domain', value: domain };
  return { kind: 'invalid', value: '' };
}

export function withinCeiling(tier, ceiling) {
  return TIERS.indexOf(tier) <= TIERS.indexOf(ceiling);
}

// Trimmed, non-empty lines of a textarea.
export function lines(text) {
  return String(text ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

// '' means no limit (0); otherwise a finite number in [RATE_MIN, RATE_MAX].
export function parseRate(text) {
  const s = String(text ?? '').trim();
  if (s === '') return { value: 0, error: '' };
  const n = /^\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
  if (!Number.isFinite(n) || n < RATE_MIN || n > RATE_MAX) {
    return { value: 0, error: `Rate limit must be between ${RATE_MIN} and ${RATE_MAX} requests per second.` };
  }
  return { value: n, error: '' };
}

// '' means engine default (0); otherwise a positive whole number.
export function parseCount(text, label) {
  const s = String(text ?? '').trim();
  if (s === '') return { value: 0, error: '' };
  const n = /^\d{1,7}$/.test(s) ? Number(s) : 0;
  return n > 0 ? { value: n, error: '' } : { value: 0, error: `${label} must be a positive whole number.` };
}

export function createForm() {
  const form = $state({
    target: '',
    preset: DEFAULT_PRESET,
    intensity: 'intrusive',
    enabled: [],
    advanced: false,
    proxy: '',
    headers: '',
    scopeAllow: '',
    scopeDeny: '',
    rateLimit: '',
    userAgent: '',
    client: '',
    engagement: '',
    preparedBy: '',
    timeout: '',
    threads: '',
    verifyTLS: false,
    noOAST: false,
    noEvidence: false,
    evidenceUnredacted: false,
    noSubsCache: false,
    ipintelOffline: false,
    allowPrivate: false,
    allowPublic: false,
  });
  return form;
}

// Input problems the form can see before asking the backend.
export function localErrors(form) {
  const errors = {};
  if (classifyTarget(form.target).kind === 'invalid') errors.target = 'Not a valid domain, IP, or CIDR.';
  const rate = parseRate(form.rateLimit).error;
  if (rate) errors.rateLimit = rate;
  const timeout = parseCount(form.timeout, 'Timeout').error;
  if (timeout) errors.timeout = timeout;
  const threads = parseCount(form.threads, 'Threads').error;
  if (threads) errors.threads = threads;
  if (form.enabled.length === 0) errors.stages = 'Select at least one stage.';
  return errors;
}

// The catalog.Request the backend previews and starts. Option keys are the
// engine.Options Go field names.
export function buildRequest(form) {
  return {
    options: {
      Target: form.target.trim(),
      Intensity: form.intensity,
      Proxy: form.proxy.trim(),
      Headers: lines(form.headers),
      ScopeAllow: lines(form.scopeAllow),
      ScopeDeny: lines(form.scopeDeny),
      RateLimit: parseRate(form.rateLimit).value,
      UserAgent: form.userAgent.trim(),
      Client: form.client.trim(),
      Engagement: form.engagement.trim(),
      PreparedBy: form.preparedBy.trim(),
      Timeout: parseCount(form.timeout).value,
      Threads: parseCount(form.threads).value,
      VerifyTLS: form.verifyTLS,
      NoOAST: form.noOAST,
      NoEvidence: form.noEvidence,
      EvidenceUnredacted: form.evidenceUnredacted,
      NoSubsCache: form.noSubsCache,
      IPIntelOffline: form.ipintelOffline,
      AllowPrivate: form.allowPrivate,
      AllowPublic: form.allowPublic,
    },
    stages: [...form.enabled],
  };
}

// The ids a preset enables, limited to what this engine offers.
export function presetSelection(presets, id, known) {
  const preset = presets.find((p) => p.id === id);
  return preset ? preset.stages.filter((s) => known.includes(s)) : null;
}

// Display-only shell quoting for the argv preview.
export function shellQuote(arg) {
  return /^[A-Za-z0-9_./,:=@%+-]+$/.test(arg) ? arg : `'${arg.replaceAll("'", `'\\''`)}'`;
}
