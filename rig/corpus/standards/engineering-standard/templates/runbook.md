# Runbook: <what this does, in a few words> (<migration / change id>)

> For a human operator with <access needed>. Agents do not run this.

## What this does
- <bullet 1: the behaviour change>
- <bullet 2: the data change>
- <bullet 3: anything removed or purged>

## Pre-flight checklist
- [ ] Current schema version is `<NNNN>` (`alembic current` or equivalent).
- [ ] <Service> can reach <database / dependency>.
- [ ] Pre-production has been verified with this runbook (for a production run).
- [ ] The data owner (<role>) is available to review dry-run output.

---

## Step 1: <deploy the code>
<Exact action, e.g. "Merge PR <link> to <branch>. Wait for the service to redeploy.">

**Expected:** <what you should see>.

## Step 2: <verify current state>
```bash
<exact command>
```
**Expected output:**
```
<exact expected output>
```
**Send the full output to <role>.**

## Step 3: <apply the change>
```bash
<exact command>
```
**Expected output:**
```
<…>
```

## Step 4: <verify the change applied>
```bash
<exact verification command>
```
**Expected output:** <…>

## Step 5: <destructive step — dry run first>
```bash
<script> --dry-run
```
**Send the full dry-run output to <role>. Wait for their written OK before proceeding.**

## Step 6: <destructive step — execute>
After <role> confirms:
```bash
<script>
```
**Expected output:** `<e.g. Deleted N entries from <table>.>`
**Send the full output to <role>.**

## Step 7: <restart / finalise>
<…>

---

## Rollback
- <Is the migration additive? Can it stay in place if the code is reverted?>
- <How to revert the code deploy.>
- <What data, if any, cannot be restored, and from where it could be.>

## What NOT to do
- Do NOT run `<destructive script>` without `--dry-run` first.
- Do NOT skip sending the dry-run output to <role>.
- Do NOT run on production until pre-production is verified.
- Do NOT <any other trap specific to this change>.

## Evidence to record
Command output, timestamps, sanitised resource names. Never credentials, tokens or full DSNs.
