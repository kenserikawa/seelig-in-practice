---
name: zenkit-audit
description: >-
  Review web applications for security vulnerabilities, XSS prevention, CSP and
  security headers, CORS, safe external links, auth/form hygiene, and dependency
  risks. Use when auditing or hardening web code.
---

# zenkit-audit

Identify and eliminate common web security risks before shipping.

## Security Checklist

1. **XSS & Injection**: Never inject unsanitized HTML (`innerHTML`, `dangerouslySetInnerHTML`, `document.write`); escape or sanitize untrusted data and validate URLs (`http:`/`https:` only, block `javascript:`).
2. **Security Headers & CORS**: Enforce `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Strict-Transport-Security` (HTTPS). Never combine `Access-Control-Allow-Origin: *` with credentials.
3. **External Links & Embeds**: Use `rel="noopener noreferrer"` on `target="_blank"` links and sandbox untrusted `<iframe>` embeds.
4. **Client, Auth & Form Hygiene**: Never expose API secrets/private keys in client bundles; always enforce validation and authorization on the server; use proper `type` and `autocomplete` on inputs, `HttpOnly`/`Secure`/`SameSite` on session cookies, and CSRF protection on state-changing requests.
5. **Dependencies**: Audit packages for known vulnerabilities (`npm audit` / `pnpm audit`) and remove unused dependencies.

## Workflow

1. Run [quick-audit.sh](./scripts/quick-audit.sh) on the project root (or `src/`) and run your package manager's dependency audit.
2. Inspect missing security headers, CORS policies, and server-side validation gaps.
3. Report findings by severity (Critical / High / Medium / Low) with exact file/line and minimal fix.
