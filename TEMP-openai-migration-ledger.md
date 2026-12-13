# OpenAI API Migration Decision Ledger

## Scope and decision

Which provider, model and reasoning level should serve Matsuru? The requested target is OpenAI `gpt-6-luna`, low effort, with an existing server credential. Gemini generateContent cannot route this model. Use the Responses API directly via the existing Node fetch stack. Keep the school bot on its current provider. No added dependencies.

One approved stage covers the Matsuru chat and signed verification paths, preserving the LINE and Redis contracts. Deployment requires a dedicated production secret. No other stage planned.

[Model](https://developers.openai.com/api/docs/models/gpt-6-luna) · [Responses](https://developers.openai.com/api/reference/resources/responses/methods/create) · [Caching](https://developers.openai.com/api/docs/guides/prompt-caching)

| Guidance item | Applicable | Supported | Decision | Implemented | Evidence or rationale |
|---|---|---|---|---|---|
| Model selection, reasoning effort and verbosity | yes | yes | implemented | [x] | Requested model, low effort and low verbosity for short Japanese replies. Live synthetic request completed with low effort. No sampling overrides. |
| Instruction file naming | no | n/a | not applicable | [ ] | Inline application instructions, no agent instruction files used at runtime. |
| Responses for regular LINE text | yes | yes | implemented | [x] | One POST to /v1/responses for reply and memory. Keep safety routing, local commands, quotas and deduplication. |
| Responses for signed empty LINE events | yes | yes | implemented | [x] | Same generator with synthetic prompts, temporary Redis records and LINE reply validation only. |
| Streaming, WebSocket mode | no | yes | not applicable | [ ] | One complete validated LINE message per token. No ongoing connection or incremental UI. |
| Privacy, retention and residency | yes | yes | implemented | [x] | store=false. No LINE metadata, provenance, secrets or raw provider errors in prompts or logs. Existing Redis expiry and erasure. No change to regional settings, no ZDR claim. |
| Processing tier | yes | yes | already present | [x] | Default project tier. No priority upgrade, batch or flex. |
| Prompt cache key, breakpoints and diagnostics | yes | yes | implemented | [x] | Explicit default-duration breakpoint after invariant developer instructions only. Stable bot-level key, no user identifiers. Check usage on synthetic calls. |
| Extended cache retention | no | n/a | not applicable | [ ] | No legacy retention parameter or long-lived cache needed. |
| State and instruction persistence | yes | yes | implemented | [x] | Repeat developer instructions. Replay at most 12 conversation entries and filtered memory. No server-side chaining. |
| Encrypted reasoning, reasoning preservation, summaries, preambles, assistant phases | no | n/a | not applicable | [ ] | Independent calls without tool continuations. Only final user-facing text enters history. |
| Maximum output tokens | yes | yes | implemented | [x] | 1600 total for short text, structured updates and reasoning. Reject incomplete responses. Keep 1000-character reply limit and 18-second deadline. |
| Context compaction | no | n/a | not applicable | [ ] | Existing bounded Redis history and facts fit comfortably. |
| Structured Outputs | yes | yes | implemented | [x] | Strict JSON schema for reply, updates and remove. Validate evidence locally before storing. |
| Tools, choice, search, parallel calls, programmatic calling, model-aligned interfaces | no | n/a | not applicable | [ ] | Model has no external actions or tools. Application controls Redis and LINE. |

## Outcome

- `node tools/test-matsuru-chat.mjs` passed, including strict format, assistant history, role separation, signature, limits, deletion, missing key, HTTP 429, refusal and incomplete output.
- `node tools/test-matsuru-memory.mjs` and `--redis` passed, including expiry, deletion, races, and memory off/on.
- `node tools/test-stan-line.mjs` and `--browser` passed with mocked dependencies. `npm run validate:line-ai` passed in docs.
- `npm run validate:gacha-line-delivery` stops at the pre-existing missing PENDING_PACKAGE_STORAGE_KEY in docs/gacha/index.html. Verified the same mismatch at base 954ea77. No gacha files changed.
- Six final synthetic OpenAI calls with isolated test Redis and mock LINE passed the personality, topic change and recall checks. Three subsequent model calls in the ordinary path reused 2882 cached prefix tokens each. A corrected live date replaced the first date, and forgetting the plan kept the favorite and color. Removed synthetic records.
- Release check requires the server secret before promoting the commit, then signed LINE verification against production. The verifier validates reply payloads without sending a chat.
