# ACKO Motor Claims Voice AI Assistant - one page
Aditya Harsh, Section A, Roll 004, Mesa School of Business. 23 December 2026. Academic training demonstration with mock data; not an official ACKO product.

**Problem.** Anxious callers need verification, claim status and filing quickly; status queries repeat and manual checks add admin work.

**Solution.** A Bolna voice agent (English and Hindi) that verifies policy number and date of birth, reads claim status, files a claim only after read-back and a clear yes, and invokes transfer for injury, dispute, two failed checks or on request.

**Stack.** Speech to text: Deepgram Nova-3 (English; Hindi setting not verified). LLM: OpenAI GPT-4.1 mini. Voice: ElevenLabs Turbo v2.5. Tools: verify_policy, get_claim_status, file_claim, native Transfer Call. Web widget on GitHub Pages.

**Results.** 11 documented conversation tests: 9 passed the primary scenario or guardrail (some with observations), 2 failed on human transfer. C07 also had a transfer failure. Not a production reliability score; not every official scenario was run.

**Known blocker.** Human transfer fails on web calls: "unsupported transfer provider freeswitch". A phone attempt also failed; its cause is not confirmed. Fix: supported telephony and a support number, then retest.

**Latency.** End-to-end conversational latency: not independently measured in this evaluation.

**Cost.** Configured rate $0.06/min. C11 (70.48 s) is about $0.07 estimated, not an invoice.

**Business case (assumptions, not ACKO data).** 20,000 calls a month, human Rs 75, AI Rs 22 (4 min), 55% contained, Rs 50,000 overhead, Rs 6 lakh setup: saving Rs 3.35 lakh a month, payback 1.8 months. Conservative case loses Rs 1.65 lakh a month. Break-even containment 32.7%.

**Risks.** Disclosure (verification and ownership check); wrong filing (read-back and clear yes); failed escalation (observed; launch blocker); speech recognition errors (POL heard as BOL, misheard dates).

**Pilot.** Week 1 validate, week 2 wider tests and fix handoff, week 3 controlled pilot, week 4 go/no-go.

**Outstanding.** Telegram notification not implemented (no endpoint supplied). Third language not implemented.
