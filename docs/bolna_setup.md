# Bolna setup (about 10 minutes)

Model and voice names below are recommendations. Pick the closest option your dropdown offers.

## Agent
| Setting | Value |
|---|---|
| Name | Acko Motor Claims |
| Welcome message | Hello, this is the Acko motor claims assistant. I am an AI. If anyone is hurt, tell me right away. Otherwise, please tell me your policy number. |
| Prompt | Paste all of `prompts/system_prompt.txt` |
| Languages | English and Hindi (multilingual) |
| LLM | A small fast model with function calling from the Standard or Value list (for example GPT-5.4-mini or GPT-4.1-mini), temperature 0.1 to 0.2 |
| Transcriber | Deepgram nova-3 (multi), or Sarvam if Hindi is weak |
| Voice | An Indian voice that speaks both English and Hindi (Sarvam or ElevenLabs) |
| Keywords | ACKO, POL, CLM, policy, claim, surveyor, collision, bumper, windscreen, registration certificate, RC copy, FNOL, theft, flood, fire, Kavita, Suresh, Mohan |
| Interruptions | On |

## Three custom tools
Tools tab, then **Write manually**, one file at a time, from the `tools-local` folder (these contain the class key; never commit them):
`verify_policy.json`, `get_claim_status.json`, `file_claim.json`.

## Transfer Call (native tool)
- Add **Transfer Call**.
- Number: the destination from the exam team, in +91 format. Do not guess one.
- Description: `Use this to hand the caller to a human colleague: anyone injured or unsafe, a disputed claim or decision, two failed verifications, or the caller asks for a person.`
- Filler line: `Please stay on the line while I connect you to a colleague.`
- Test it on a real phone call. It may not work in Chat or a web call.

## Then
1. Save. In Chat, try: `POL-100102, 3 September 1987, where is my claim?`
2. Check Call History shows `verify_policy` then `get_claim_status`.
3. Send me the Agent ID and the web-call link. **Never send your Bolna API key.**

## Web call link (public)
Developers > Web widget > create a widget key. Allowed domains: `adityaharsh06.github.io` (and `localhost`). Set low limits. The `pk_` key is safe in a page; the `bn-` API key is not.
Bolna docs do not say Transfer Call works on web calls, so test transfer on a real phone.
