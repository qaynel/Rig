# Recipe template

Recipes live in the repo's `task-recipes` skill. Each one is at most ~15 lines, follows the pattern
**write the test → see it fail → smallest change → fast check → commit**, and ends in checkable results.

```markdown
## R<N> · <Task, phrased as the agent would describe it>
1. Read <exact files> (and <doc → section>).
2. Write the failing test in `<tests/path/test_x.py>`: <what it asserts>. Run `<command>`; expect FAIL on <assertion>.
3. Change `<file A>` (<what>), then `<file B>` (<what>), then `<file C>` (<what>). <Constraint, e.g. "bound values; no string SQL">.
4. Keep `<fixture/parallel implementation>` equivalent; update `<port/interface>` if the public contract changes.
5. Update `<docs/reference/x.md>` and `<.env.example>` if <condition>.
6. Run `<focused tests>` (expect PASS), `<fast check>`, `<full suite>`.
7. Dispatch `<reviewer>` if <condition>.
Trap: <the non-obvious thing that went wrong last time, with evidence>.
```

## Example (generalised from WinOps R3: add a config switch)

```markdown
## R3 · Add a config switch or env var
1. Resolve it in `shared/runtime_settings.py`; read at startup; reject unknown values. Never add a second mode flag.
2. Write tests in `tests/shared/test_runtime_settings.py` for valid, invalid and missing values, production refusal of local endpoints, and auth staying on in production mode. Expect FAIL.
3. Implement; run the tests; expect PASS.
4. Document it in `docs/reference/configuration.md` and `.env.example` (placeholder values only).
5. Run `make check` and `make test`.
Trap: `tests/conftest.py` defaults tests to dev mode; monkeypatch the mode in production-refusal tests.
```
