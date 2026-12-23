# System architecture
```mermaid
flowchart LR
  C[Caller: browser or phone] --> B[Bolna voice agent]
  B --> S[Speech to text] --> L[LLM + system prompt] --> T[Text to speech] --> C
  L -->|custom tools| M[(Mesa Sandbox API)]
  L -->|Transfer Call| H[Human colleague]
  W[Static demo and evaluation site] -->|web widget, public key| B
```
- Bolna runs the conversation and tool calls. The Mesa API holds policies and claims.
- The site is static: no backend, no database, no claim logic, no private keys.
- Limit: rules are enforced by the prompt. Production needs server-side authorisation and idempotent writes.
