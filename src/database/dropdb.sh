#!/bin/bash
set -e

DB_NAME="${1:?DB_NAME argument is required}"
DB_USER="${2:?DB_USER argument is required}"
DB_HOST="${3:-localhost}"
DB_PORT="${4:-5432}"

psql -h "$DB_HOST" -p "$DB_PORT" -d postgres \
  -c "DROP DATABASE IF EXISTS \"$DB_NAME\";" \
  -c "DROP USER IF EXISTS \"$DB_USER\";"
