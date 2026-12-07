#!/usr/bin/env bash
set -euo pipefail

export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CONTAINER="${MYSQL_CONTAINER:-csi5137-atdm-mysql8032}"
RUN_ID="${REPRO_ID:-$(date +%Y%m%d%H%M%S)_$$}"
DB="codd111421_${RUN_ID}"
OUT="$ROOT/results/coddtest_111421.latest.txt"
mkdir -p "$ROOT/results"

mysql_exec() {
  docker exec "$CONTAINER" mysql -h127.0.0.1 -uroot -proot "$@"
}

version="$(mysql_exec -Nse 'SELECT VERSION();' 2>/dev/null)"
mysql_exec -e "CREATE DATABASE $DB;" >/dev/null

set +e
error="$(mysql_exec "$DB" -e 'CREATE TABLE t0(c1 NUMERIC CHECK (true));' 2>&1)"
mysql_rc=$?
set -e

{
  echo "=== CODDTest / MySQL #111421 ==="
  echo "version=$version"
  echo "Expected bug: CREATE TABLE with CHECK(true) is rejected."
  echo "$error"
  echo "mysql_exit_status=$mysql_rc"

  if [ "$mysql_rc" -ne 0 ] \
     && printf '%s' "$error" | grep -Fq 'ERROR 3813' \
     && printf '%s' "$error" | grep -Fq 'references other column'; then
    echo "PASS: MySQL #111421 reproduced."
  else
    echo "FAIL: expected CHECK(true) rejection with ERROR 3813."
    exit 1
  fi
} | tee "$OUT"
