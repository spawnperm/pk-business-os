#!/bin/bash
# PostgreSQL Backup Script
# Usage: docker exec pk-postgres backup.sh
# Scheduled via cron on host: 0 3 * * * docker exec pk-postgres backup.sh

set -euo pipefail

BACKUP_DIR="/var/lib/postgresql/backups"
RETENTION_DAYS=7
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
DB_NAME="${PG_DB:-pk}"

mkdir -p "$BACKUP_DIR"

pg_dump -U "$PG_USER" -d "$DB_NAME" --format=custom \
  --file="$BACKUP_DIR/${DB_NAME}_${TIMESTAMP}.dump"

echo "Backup created: ${BACKUP_DIR}/${DB_NAME}_${TIMESTAMP}.dump"

# Compress
gzip "$BACKUP_DIR/${DB_NAME}_${TIMESTAMP}.dump"
echo "Compressed: ${BACKUP_DIR}/${DB_NAME}_${TIMESTAMP}.dump.gz"

# Cleanup old backups
find "$BACKUP_DIR" -name "${DB_NAME}_*.dump.gz" -mtime +$RETENTION_DAYS -delete
echo "Cleaned up backups older than $RETENTION_DAYS days"

# Keep only last 30 backups
ls -t "$BACKUP_DIR"/"${DB_NAME}_*.dump.gz" | tail -n +31 | xargs -r rm
echo "Kept last 30 backups"
