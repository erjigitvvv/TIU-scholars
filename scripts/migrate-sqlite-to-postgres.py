#!/usr/bin/env python3
"""
TIU Scholars — SQLite (prisma/dev.db) -> Docker PostgreSQL data migration script.

Usage:
  1. Start Docker PostgreSQL:
       docker compose up -d
  2. Push PostgreSQL schema via Prisma:
       npx prisma db push --schema=prisma/schema.postgres.prisma
  3. Run this migration script:
       python scripts/migrate-sqlite-to-postgres.py
"""

import os
import sqlite3
import sys
from datetime import datetime, timezone
from pathlib import Path

try:
    from dotenv import load_dotenv
    load_dotenv(Path(__file__).resolve().parent.parent / ".env")
except ImportError:
    pass

try:
    import psycopg2
    from psycopg2 import sql
except ImportError:
    print("ERROR: psycopg2 is not installed. Run: pip install psycopg2-binary")
    sys.exit(1)

ROOT = Path(__file__).resolve().parent.parent
SQLITE_PATH = ROOT / "prisma" / "dev.db"
PG_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://tiu_admin:tiu_secret_2026@localhost:5432/tiu_scholars",
).split("?")[0]

SKIP_TABLES = {"sqlite_sequence", "_prisma_migrations"}


def convert_value(val, pg_type):
    if val is None:
        return None
    if pg_type == "boolean":
        return bool(val)
    if pg_type.startswith("timestamp"):
        if isinstance(val, (int, float)):
            # Prisma SQLite stores DateTime as epoch milliseconds
            return datetime.fromtimestamp(val / 1000.0, tz=timezone.utc).replace(tzinfo=None)
        if isinstance(val, str):
            return val
    return val


def main():
    if not SQLITE_PATH.exists():
        print(f"ERROR: SQLite file not found: {SQLITE_PATH}")
        sys.exit(1)

    print(f"Source SQLite : {SQLITE_PATH}")
    print(f"Target Postgres: {PG_URL}")

    sq = sqlite3.connect(str(SQLITE_PATH))
    sq.row_factory = sqlite3.Row
    pg = psycopg2.connect(PG_URL)
    pg.autocommit = False

    try:
        sq_cur = sq.cursor()
        pg_cur = pg.cursor()

        # Discover target PostgreSQL tables & column data types
        pg_cur.execute(
            """
            SELECT table_name, column_name, data_type
            FROM information_schema.columns
            WHERE table_schema = 'public'
            ORDER BY table_name, ordinal_position
            """
        )
        pg_schema = {}
        for tbl, col, dtype in pg_cur.fetchall():
            pg_schema.setdefault(tbl, {})[col] = dtype

        if not pg_schema:
            print("ERROR: No tables found in PostgreSQL public schema.")
            print("Run first: npx prisma db push --schema=prisma/schema.postgres.prisma")
            sys.exit(1)

        sq_cur.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")
        sqlite_tables = [r[0] for r in sq_cur.fetchall() if r[0] not in SKIP_TABLES]

        # Temporarily bypass FK order constraints during bulk copy
        pg_cur.execute("SET session_replication_role = 'replica';")

        total_rows = 0
        for tbl in sqlite_tables:
            if tbl not in pg_schema:
                continue

            sq_cur.execute(f'SELECT * FROM "{tbl}"')
            rows = sq_cur.fetchall()
            if not rows:
                continue

            pg_cols = pg_schema[tbl]
            common_cols = [c for c in rows[0].keys() if c in pg_cols]
            if not common_cols:
                continue

            insert_stmt = sql.SQL(
                "INSERT INTO {table} ({cols}) VALUES ({placeholders}) ON CONFLICT DO NOTHING"
            ).format(
                table=sql.Identifier(tbl),
                cols=sql.SQL(", ").join(sql.Identifier(c) for c in common_cols),
                placeholders=sql.SQL(", ").join(sql.Placeholder() for _ in common_cols),
            )

            batch = [
                tuple(convert_value(row[c], pg_cols[c]) for c in common_cols)
                for row in rows
            ]
            pg_cur.executemany(insert_stmt, batch)
            total_rows += len(batch)
            print(f"  [OK] {tbl}: {len(batch)} rows migrated")

        pg_cur.execute("SET session_replication_role = 'origin';")
        pg.commit()
        print(f"\nMigration complete! Total rows migrated: {total_rows}")
    except Exception as exc:
        pg.rollback()
        print(f"ERROR during migration: {exc}")
        sys.exit(1)
    finally:
        sq.close()
        pg.close()


if __name__ == "__main__":
    main()
