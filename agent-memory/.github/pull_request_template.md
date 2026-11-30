## What this changes

<!-- New entry, correction, re-verification, or deprecation. One entry per PR where possible. -->

- Entry id(s):
- Type: runbook / pattern / fix

## Evidence

<!-- What happened that taught us this? Link the incident, PR, session, or log line.
     Memory without evidence is a rumour; agents will act on it. -->

## Checklist

- [ ] `python3 scripts/memory.py check` passes (INDEX.md regenerated with `memory.py index`)
- [ ] Summary is under 160 chars and starts with the symptom or trigger
- [ ] Steps were run and worked; `last_verified` is the date they did
- [ ] No secrets, customer data, or internal hostnames
- [ ] If this replaces an entry: the old one is `status: deprecated` with `superseded_by`
