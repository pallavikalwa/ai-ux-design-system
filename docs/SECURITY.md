# QuickAI — Security, Privacy & API Controls
- **Secret Management:** API keys stored server-side only (Cloudflare Worker / env secrets). Never expose keys in Vite frontend bundles or Git.
- **API Budget Control:** Rate limiting alone **cannot** guarantee `₹0` spending. Verify provider billing controls (hard cap / free-tier lock) **and** enforce a global daily request quota before enabling public Live AI.
- **Abuse Prevention:** Initial per-client limit of `5` AI requests/minute + input length caps.
- **Upload Validation:** Max `5MB` before processing; allow only `JPEG`, `PNG`, `WebP`; validate MIME/magic bytes server-side.
- **Retention & Privacy:** Raw audio and photos processed temporarily only—never stored in IndexedDB or logs. Disclose external AI processing clearly.

## Enforcement
Decode images and bound dimensions/pixel count; reject invalid or oversized inputs. Restrict origins, validate request schema, enforce server-side quotas atomically across clients, bound output tokens and timeouts. Treat user text, images and model output as untrusted; never execute model instructions or render unsanitized HTML. Keep logs free of personal data and raw prompts/media. Explain browser speech and provider processing/retention before use; do not promise third-party deletion. If zero-cost controls cannot be verified, disable public live requests and use labeled offline demo until owner approves alternatives. Provide local data reset. Demo OTP/payment must not request real credentials.
