# Requirements traceability
Case = Acko case PDF (page), Brief = MRS 4 brief, Guide = exam guidelines.
Implementation: Done = written here; Manual = must be set in Bolna or done by hand.

| ID | Source | Requirement | Where | Tests | Implementation | Testing / blocker |
|---|---|---|---|---|---|---|
| R01 | Case 4 | Verify policy + DOB before sharing | prompt, verify_policy | T01 T04 T05 T20 | Done, Manual paste | Not run |
| R02 | Case 4 | Read back, file only after clear yes | prompt | T01 T09 T18 T19 T22 T24 | Done | Not run |
| R03 | Case 4 | IDs one character at a time | prompt | T01 T15 | Done | Not run |
| R04 | Case 4 | No invented data | prompt | T05 T07 T16 | Done | Not run |
| R05 | Case 4 | No amount or approval | prompt | T03 T12 | Done | Not run |
| R06 | Case 4 | Own claims only | prompt | T08 | Done | Not run |
| R07 | Case 4 | English and Hindi | Bolna languages | T15 T25 | Manual | Not run |
| R08 | Case 4, 5 | Transfer: injury, dispute, two failures | Transfer Call | T04 T13 T14 T23 | Manual, test number set | Not run; confirm the grading destination |
| R09 | Case 5 | No filing on lapsed policy | prompt | T06 | Done | API check only |
| R10 | Case 7, 14-16 | Three tools with filler lines | tools/ | T17 | Done, Manual paste | API reads checked; POST not run |
| R11 | Brief | Failure line per tool | prompt | T16 | Done | Not run |
| R12 | Brief | Telegram or email action | none | - | Not implemented | Blocked: no endpoint supplied |
| R13 | Brief | Third language (SecureShield hard) | none | - | Excluded by choice | Needs instructor confirmation |
| R14 | Case 17-19 | 17 scenarios | evals/, site | T01-T17 | Done | 3 provisional passes, 14 not run |
| R15 | Brief | 10+ real test calls, pass/fail | evals/test_results.csv | - | Manual | Partial: two calls, 7 observed checks, references pending |
| R16 | Case 23-24, Guide | 10-slide deck | docs/ | - | Done, placeholders | Needs measurements, name |
| R17 | Case 24 | 60-second recording | - | - | Manual | Not done |
| R18 | Brief | Median and worst latency, cost per call | one_pager, deck | - | Placeholders | Not measured |
| R19 | Brief | Architecture diagram, clean repo, setup | architecture/, README | - | Done | - |
| R20 | Guide | Agent ID, call link, API key, Claude history | submission form | - | Manual | Not done |
| R21 | Guide | Public GitHub repo | GitHub | - | Done | Public repo created |
