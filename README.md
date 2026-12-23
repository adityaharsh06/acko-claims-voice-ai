# Acko Motor Claims Voice AI
Mesa School academic case study. Mock API and data. Not affiliated with or endorsed by ACKO.

Demo site: https://adityaharsh06.github.io/acko-claims-voice-ai/

 and product
An inbound voice agent (English, Hindi) that verifies a policyholder, files a motor claim or reads its status, and transfers to a human for injury, dispute or failed checks.

## Layout
| Path | Contents |
|---|---|
| prompts/ | System prompt |
| tools/ | Tool JSON, class key redacted |
| docs/bolna_setup.md | Bolna configuration |
| web/ | Static demo and evaluation site |
| evals/ | 25 scenarios, results log, API checks |
| architecture/ | [System](architecture/system_architecture.md), [call flow](architecture/call_flow.md) |
| docs/ | One-pager, business case, deck, traceability, checklist |

## Setup
1. Configure Bolna using docs/bolna_setup.md. Put your class key in place of `<MESA_CLASS_KEY>`.
2. In web/config.js add the Agent ID and the public widget key (`pk_`). Never a `bn-` key.
3. Preview: `npx serve web`. Deploy: publish the web/ folder.

## Guardrails
Verify before sharing; own claims only; read-back and clear yes before one filing; no amounts; no blind retry. These are prompt rules, so production needs server-side enforcement.

## Testing
Record real chat and call results in the site, then export the CSV over evals/test_results.csv. A frontend check or a prompt rule is not a pass.

## Current results and limits
Read-only API checks passed. Voice agent: T01, T02 and T12 provisionally passed from two calls (call references pending); 22 scenarios not run. No Telegram endpoint was supplied. Human transfer is configured for testing but untested. The sandbox does not save new claims.
