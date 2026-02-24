#!/bin/bash
set -e

DB_NAME="${1:?DB_NAME argument is required}"
DB_USER="${2:?DB_USER argument is required}"
DB_PASSWORD="${3:?DB_PASSWORD argument is required}"
DB_HOST="${4:-localhost}"
DB_PORT="${5:-5432}"

psql -h "$DB_HOST" -p "$DB_PORT" -d postgres \
  -c "CREATE DATABASE \"$DB_NAME\";" \
  -c "CREATE USER \"$DB_USER\" WITH ENCRYPTED PASSWORD '$DB_PASSWORD';" \
  -c "GRANT ALL PRIVILEGES ON DATABASE \"$DB_NAME\" TO \"$DB_USER\";"
