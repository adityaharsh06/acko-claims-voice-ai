# Read-only sandbox API checks (23 Dec 2026)
These test the API only, not the voice agent. No claim was filed.

| Request | HTTP | Seen |
|---|---|---|
| Kavita, correct date of birth | 200 | verified true, active, open claim CLM-5002 |
| Kavita, wrong date of birth | 200 | verified false |
| Lapsed test policy | 200 | verified true, lapsed |
| Unknown test policy | 404 | POLICY_NOT_FOUND |
| claim CLM-5002 | 200 | surveyor_assigned, RC copy pending |
| claim 5003 | 200 | settled, another holder |
| claim CLM-9999 | 404 | CLAIM_NOT_FOUND |
| wrong class key | 401 | UNAUTHORIZED |

Response times were 0.18 to 0.42 s from the build laptop.
