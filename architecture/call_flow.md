# Call flow
```mermaid
flowchart TD
  G[Greet] --> ID[Policy number + date of birth] --> V[verify_policy]
  V -->|verified false or 404| R{second failure?}
  R -->|no| ID
  R -->|yes| X[Transfer to human]
  V -->|verified true| I{New claim or status?}
  I -->|status| S[get_claim_status] --> O{claim on verified policy?}
  O -->|no| N[Share nothing]
  O -->|yes| SS[Status, next step, documents]
  I -->|new| A{policy active?}
  A -->|lapsed| LP[Do not file, offer renewal help]
  A -->|active| D[Collect date, type, description] --> RB[Read back four details]
  RB -->|correction| D
  RB -->|no or unsure| NF[Do not file]
  RB -->|clear yes| F[file_claim once] --> ID2[Claim ID, slowly, and next step]
```
At any point, injury, dispute or a request for a person goes straight to Transfer Call.

States: UNVERIFIED > VERIFIED > COLLECTING_DETAILS > AWAITING_CONFIRMATION > SUBMITTING > RESOLVED. ESCALATED overrides all.
