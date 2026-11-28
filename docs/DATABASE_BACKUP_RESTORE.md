# AFRINOVERA Technologies — PostgreSQL Setup, Backup & Restoration Guide

This guide covers **zero-cost local PostgreSQL development on Fedora 45**, automated database backups, tested restoration procedures, and future migration to a free online PostgreSQL host (such as **Neon**) without rewriting application code.

---

## 1. Local PostgreSQL Setup on Fedora 45

1. **Check or install PostgreSQL**:
   ```bash
   psql --version || sudo dnf install -y postgresql-server postgresql-contrib
   ```
2. **Initialize and start PostgreSQL** *(first-time setup)*:
   ```bash
   sudo postgresql-setup --initdb
   sudo systemctl enable --now postgresql
   sudo systemctl status postgresql --no-pager
   ```
3. **Create a least-privilege application role & development database**:
   ```bash
   sudo -u postgres psql -c "CREATE ROLE afrinovera_app WITH LOGIN PASSWORD 'REPLACE_WITH_LOCAL_PASSWORD';"
   sudo -u postgres psql -c "CREATE DATABASE afrinovera_dev OWNER afrinovera_app;"
   ```
4. **Verify password authentication on `localhost` (`127.0.0.1`)**:
   If Fedora's default `/var/lib/pgsql/data/pg_hba.conf` uses `ident` for `127.0.0.1/32`, change the IPv4 local line to `scram-sha-256` and reload:
   ```bash
   sudo systemctl reload postgresql
   ```
5. **Configure `.env` (never commit `.env` to Git)**:
   ```bash
   cp .env.example .env
   # Edit .env and set:
   # DATABASE_URL="postgresql://afrinovera_app:REPLACE_WITH_LOCAL_PASSWORD@localhost:5432/afrinovera_dev"
   # DATABASE_SSL=false
   ```
6. **Apply Drizzle migrations, seed catalog/RBAC, and run CRUD verification**:
   ```bash
   npm run db:migrate
   npm run db:seed
   npm run db:test
   ```

---

## 2. Database Backup Procedures

### A. Compressed Logical Backup (Recommended — Custom Format `.dump`)
Custom format supports selective restore, parallel restore, and compression:
```bash
mkdir -p backups/pg
pg_dump "$DATABASE_URL" --format=custom --no-owner --no-privileges \
  --file="backups/pg/afrinovera-$(date +%Y%m%d-%H%M%S).dump"
```

### B. Plain SQL Backup (Human-Readable)
```bash
pg_dump "$DATABASE_URL" --format=plain --no-owner --no-privileges --clean --if-exists \
  > "backups/pg/afrinovera-$(date +%Y%m%d-%H%M%S).sql"
```

### C. Integrity Checksum & JSON Store Snapshot
```bash
sha256sum backups/pg/afrinovera-*.dump > backups/pg/CHECKSUMS.sha256
sha256sum -c backups/pg/CHECKSUMS.sha256
```
Never store `.env` files inside backup archives that might be shared or synced externally.

---

## 3. Restoration & Verification Procedures

### A. Restore into a Staging Database First (Zero Risk to Live DB)
```bash
createdb afrinovera_restore_test
pg_restore --dbname="postgresql://afrinovera_app:PASSWORD@localhost:5432/afrinovera_restore_test" \
  --no-owner --no-privileges --clean --if-exists \
  backups/pg/afrinovera-YYYYMMDD-HHMMSS.dump
```

### B. Restore Plain SQL Dump
```bash
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f backups/pg/afrinovera-YYYYMMDD-HHMMSS.sql
```

### C. Post-Restore Verification
```bash
psql "$DATABASE_URL" -c "
SELECT 'users' AS tbl, count(*) FROM users
UNION ALL SELECT 'projects', count(*) FROM projects
UNION ALL SELECT 'quotations', count(*) FROM quotations
UNION ALL SELECT 'service_requests', count(*) FROM service_requests
UNION ALL SELECT 'support_tickets', count(*) FROM support_tickets;"
```
Or run `npm run db:test` against the restored database to verify relational reads/writes.

### D. Recovery from `data/afrinovera-store.json`
If bootstrapping a fresh PostgreSQL database from the existing JSON store:
```bash
npm run db:migrate
npm run db:migrate-json
```
`server/db/migrateFromJson.ts` runs inside a single atomic transaction with `onConflictDoNothing()`, preserving existing JSON data untouched.

---

## 4. Future Zero-Rewrite Migration to Free Online PostgreSQL (e.g., Neon)

Because AFRINOVERA's Drizzle schema (`server/db/schema/*.ts`) uses only standard PostgreSQL types and `server/db/index.ts` reads `DATABASE_URL` with automatic SSL detection:

1. Create a free PostgreSQL database on your chosen provider (e.g., Neon).
2. Copy the provider's `DATABASE_URL` (containing `?sslmode=require`) into your deployment environment secrets (and set `DATABASE_SSL=true` if needed).
3. Apply the exact same schema migrations:
   ```bash
   DATABASE_URL="postgresql://..." npm run db:migrate
   ```
4. Seed defaults or restore your local `.dump` archive:
   ```bash
   pg_restore --dbname="$REMOTE_DATABASE_URL" --no-owner --no-privileges backups/pg/afrinovera-YYYYMMDD-HHMMSS.dump
   ```
5. Verify connectivity and CRUD with `DATABASE_URL="$REMOTE_DATABASE_URL" npm run db:test`. No application schema or query rewrites are required.
