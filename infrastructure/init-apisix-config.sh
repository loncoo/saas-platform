#!/bin/bash

# Configuration
ADMIN_API="http://localhost:9091"
API_KEY="edd1c9f034335f136f87ad84b625c8f1" # Default API key

echo "Configuring APISIX..."

# 1. Create Backend Upstream
echo "Creating Backend Upstream..."
curl -i -X PUT "$ADMIN_API/apisix/admin/upstreams/1" \
  -H "X-API-KEY: $API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "roundrobin",
    "nodes": {
      "backend:3001": 1
    }
  }'

# 2. Create Frontend Upstream
echo -e "\nCreating Frontend Upstream..."
curl -i -X PUT "$ADMIN_API/apisix/admin/upstreams/2" \
  -H "X-API-KEY: $API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "roundrobin",
    "nodes": {
      "frontend:3000": 1
    }
  }'

# 3. Create Backend Route (/api/*)
echo -e "\nCreating Backend Route..."
curl -i -X PUT "$ADMIN_API/apisix/admin/routes/1" \
  -H "X-API-KEY: $API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "uri": "/api/*",
    "name": "backend-api-route",
    "upstream_id": "1",
    "plugins": {
      "proxy-rewrite": {
        "regex_uri": ["^/api/(.*)", "/$1"]
      },
      "cors": {
        "allow_origins": "*",
        "allow_methods": "GET,POST,PUT,DELETE,PATCH,OPTIONS",
        "allow_headers": "*"
      }
    }
  }'

# 4. Create Frontend Route (/*)
echo -e "\nCreating Frontend Route..."
curl -i -X PUT "$ADMIN_API/apisix/admin/routes/2" \
  -H "X-API-KEY: $API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "uri": "/*",
    "name": "frontend-route",
    "upstream_id": "2",
    "priority": 0
  }'

echo -e "\nAPISIX Configuration Completed!"
echo "Backend API is accessible at: http://localhost:9080/api/..."
echo "Frontend is accessible at: http://localhost:9080/"
