#!/bin/bash
echo "=== PK Business OS Health Check ==="
echo -n "PostgreSQL: "; docker exec pk-postgres pg_isready -U pk -d pk > /dev/null 2>&1 && echo "OK" || echo "FAIL"
echo -n "MinIO: "; curl -sf http://localhost:9000/minio/health/live > /dev/null 2>&1 && echo "OK" || echo "FAIL"
echo -n "Core API: "; curl -sf http://localhost:4000/api/v1/health > /dev/null 2>&1 && echo "OK" || echo "FAIL"
echo "=== Done ==="
