# Acko motor claims voice AI: one page
*Mesa case study, mock data, not an ACKO product.*

**Problem.** A caller who has just had an accident waits for a person to verify them, take the facts and give a claim number.
**Solution.** An inbound English and Hindi agent: verifies policy number and date of birth, files a claim after a read-back and clear yes, or reads status, and hands injuries, disputes and failed checks to a person.
**Architecture.** Caller > Bolna (speech to text, LLM, voice) > Mesa Sandbox API; Transfer Call for humans. Static demo site, no database.
**Providers.** Pending: record what is actually selected in Bolna.
**Tests.** 25 scenarios (17 official, 8 regression). Run: 0. Pass rate: Pending Measurement. API-only read checks passed (see evals/api_smoke_checks.md).
**Latency per turn.** Median: Pending Measurement. Worst: Pending Measurement.
**Cost per call.** Estimate ₹21-22 (4 minutes at $0.06). Actual: Pending Measurement.
**Business case.** Base estimate saves ₹3.35 lakh a month with 1.8-month payback; the conservative case loses money below 62.5% containment.
**Stack choice.** Bolna bundles telephony and models, so one vendor to run for a pilot. At 10,000 calls a day: confirm rate limits, add fallbacks, server-side authorisation, idempotent writes, monitoring.
**If a provider fails.** No fallback is configured yet; the agent should apologise and offer a human.
**Against invented answers.** Only tool data is spoken; failures get a fixed line.
**Limits.** Prompt-enforced rules; sandbox does not save new claims; no Telegram endpoint supplied; transfer not yet tested.
**Pilot.** Four weeks, limited traffic with human fallback; go only with zero privacy or unconfirmed-write failures.
