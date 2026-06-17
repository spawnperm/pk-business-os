#!/bin/bash
CORE="http://localhost:4000/api/v1"
echo "=== Seeding Literary House Tenant ==="

curl -s -X POST "$CORE/admin/tenants" \
  -H "Content-Type: application/json" \
  -d '{"key":"lit_house","name":"Литературный дом","schema":"lit_house_data","domain":"litdom.ru"}'
echo ""
echo "=== Literary House tenant created ==="
