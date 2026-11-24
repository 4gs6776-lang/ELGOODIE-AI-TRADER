# functions/

SQL functions (including any `SECURITY DEFINER` helpers). SECURITY DEFINER
functions are reviewed carefully: they must validate `current_user` / session
identity explicitly, never trust implicit context, and run with the minimum
required privileges. See `docs/SECURITY.md`.

Phase 1: **empty**.
