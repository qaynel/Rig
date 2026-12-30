# 07 · Configuration and secrets

Configuration decides whether the system is safe. Most production incidents in agent-built systems trace
back to a configuration that silently did something other than intended: a dev flag left on, a default
secret accepted, a fixture reader reachable in production.

---

## 1. One explicit environment switch

### 1.1 The rule
Exactly one setting decides the operating mode, and it is **required**:

```
ENVIRONMENT = dev | staging | prod          (or a boolean like DEV_OPS = true | false)
```

- It has **no default**. A missing value stops startup with a clear message.
- **Unknown values are rejected** at startup (`ENVIRONMENT=production` when the allowed value is `prod` is
  an error, not "probably prod").
- **Every mode-dependent behaviour derives from it**: auth on/off, which data source, which endpoints are
  allowed, whether default secrets are accepted.
- **Never add a second mode flag.** Scattered flags (`USE_FIXTURES`, `SKIP_AUTH`, `LOCAL_DB`) combine into
  states nobody tested. WinOps consolidated to a single required `DEV_OPS` switch: `true` = loopback
  Postgres + local cloud-API mock, auth off; `false` = real cloud, auth on.

### 1.2 Resolution lives in one module
A single settings module (e.g. `shared/runtime_settings.py`, `config.py` with `pydantic-settings`)
resolves and validates every setting. Other code asks it; nothing else reads `os.environ` directly.

### 1.3 Read once, validate deterministically
- Request-independent settings are read and validated at startup, not per request.
- Validation is deterministic: same input, same result, no network calls.

## 2. Fail-closed configuration

| Situation | Required behaviour |
|---|---|
| Required setting missing | Refuse to start; name the setting |
| Production configured with a local/loopback endpoint | Refuse to start |
| Production with the default/dev service secret | Refuse to start |
| Fixture or sample data source selected in a deployed environment | Refuse to start |
| Auth disabled in a deployed environment | Impossible by construction: auth derives from the mode switch |
| A local-only endpoint override (e.g. `CE_ENDPOINT_URL`) | Accepted only if loopback, only in dev |

Test each row: valid, invalid and missing values; production refusal of local endpoints; auth stays on in
production mode (WinOps recipe R3). Test configuration defaults to dev mode explicitly (e.g. a `conftest.py`
that sets the mode), and tests that assert on configuration `monkeypatch` every variable they depend on
(`10 §3`).

## 3. Secrets

### 3.1 Where secrets live
| Environment | Store |
|---|---|
| Production / staging | Cloud secret manager or a protected CI/CD environment (e.g. GitHub Environment secrets) |
| Local development | OS keychain (macOS Keychain via `security find-generic-password -s <name> -w`), read at the moment a command starts |
| Never | A committed file, a plaintext file in the repo, command history, logs, evidence artifacts, the frontend bundle |

Winnie reads the model API key from the Keychain when a `make` target starts; it is never written to a
file.

### 3.2 Rules
- **Never commit** real account IDs, ARNs, bucket names, domains, emails, credentials, external IDs,
  tokens or DSNs (`12 §8`).
- **Commit `.example` files** with placeholder values (`.env.example`, `samconfig.toml` with placeholders),
  and say in the file that they are placeholders.
- **Production refuses default secrets.** Service-to-service secrets have a minimum length (e.g. 32+
  random characters) and the service refuses the documented dev value outside dev.
- **Separate secrets by purpose.** One secret per trust relationship (origin proof, chat routing, service
  token). Test that they are distinct (WinOps: `test_secret_separation.py`).
- **Dedicated keys per environment** for paid APIs, each with its own provider-side spend limit (`13 §3`).
- **Secrets are never logged or shown.** Logs exclude authorization headers, tokens and request bodies.
- **Generate secrets in an approved place** (secrets manager, CloudShell) and store them directly in the
  protected store. Do not paste them through chat, files or terminals that record history.

### 3.3 Public identifiers are not secrets, but are still configuration
Browser-side identifiers (e.g. Firebase web API key, project ID, auth domain) are public. They still:
- come from the target environment at publish time, not baked into a shared artifact (`16 §3`);
- must never be confused with real secrets (never put an allow-list, DSN or origin secret into the
  frontend build).

## 4. Documenting configuration

Every setting is documented in **one** configuration reference (e.g. `docs/reference/configuration.md`)
with:

| Column | Example |
|---|---|
| Name | `WINNIE_RUN_CAP_USD` |
| Service | `winnie-api` |
| Default | `1.50` (or "required, no default") |
| Meaning | Maximum spend per question |
| Secret? | no |
| Allowed values / constraints | positive decimal |

Also:
- `.env.example` lists every variable with a placeholder.
- The recipe that introduces a variable mentions it.
- The IaC template (or equivalent) is authoritative for deployment parameter names; the doc links to it.
- A new env var is a scope item (`04 §1.1`): code, validation, tests, `.env.example`, configuration
  reference, recipe, and deployment inputs.

## 5. Local development configuration

- Local services bind to `127.0.0.1` only.
- Local mocks of cloud APIs (e.g. a loopback Cost Explorer mock) are used to exercise collectors offline,
  and their endpoint overrides are refused outside dev.
- Local targets that might touch real cloud resources say so loudly in their help text (WinOps:
  `make ce-pull` with `DEV_OPS=false` calls the real billing API with your credentials, so do it only on
  purpose).
- Supporting containers for one service never start, stop or recreate another service's containers
  (Winnie's targets run with `--no-deps`).
