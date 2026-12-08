# SECURITY.md — Fullstack Universe

1. **No Arbitrary Code Execution**: `node:vm` is not a security boundary. `/api/v1/lab/execute` is disabled (`403 Forbidden`); `/api/v1/lab/evaluate` evaluates predefined safe exercises only.
2. **No Open Outbound Proxy**: `/api/v1/playground/execute` restricts destinations to approved internal sandbox routes (`403 Forbidden` otherwise).
3. **Authentication & RBAC**: Salted `scryptSync` password hashing, HMAC-SHA256 JWTs with `timingSafeEqual`, SHA-256 hashed refresh tokens with rotation & family revocation, explicit RBAC (`401`/`403`).
4. **Atomic Persistence**: `node:sqlite` with `PRAGMA foreign_keys = ON`, `BEGIN IMMEDIATE` transactions, `Idempotency-Key` replay, and `WHERE seats_left >= 1` / `WHERE stock >= ?` guards.
5. **Synthetic Data Only**: All workshop, student, order, payment, and integration fixtures use synthetic non-personal data.
