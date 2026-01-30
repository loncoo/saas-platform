#!/bin/bash

# SaaS Platform Development Environment Startup Script

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}Starting SaaS Platform Development Environment...${NC}"

# Get the absolute path to the script directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
INFRA_DIR="$SCRIPT_DIR/infrastructure"

# 1. Start Docker Containers
echo -e "\n${YELLOW}[1/3] Starting Docker services...${NC}"
cd "$INFRA_DIR"
docker-compose up -d

if [ $? -ne 0 ]; then
    echo "Error: Failed to start docker services."
    exit 1
fi

# 2. Wait for Services
echo -e "\n${YELLOW}[2/3] Waiting for services to be ready...${NC}"

# Function to check if a port is open
wait_for_port() {
    local host=$1
    local port=$2
    local service=$3
    local max_retries=30
    local retries=0

    echo -n "Waiting for $service ($host:$port)... "
    while ! nc -z $host $port >/dev/null 2>&1; do
        sleep 1
        retries=$((retries+1))
        if [ $retries -ge $max_retries ]; then
            echo "Timeout!"
            return 1
        fi
    done
    echo "Ready!"
}

# Wait for essential services
wait_for_port localhost 5432 "Postgres"
wait_for_port localhost 6379 "Redis"
wait_for_port localhost 9091 "APISIX Admin API"
wait_for_port localhost 9000 "APISIX Dashboard"
# wait_for_port localhost 8080 "Keycloak" # Keycloak takes longer, maybe optional for quick start


# 3. Configure APISIX
echo -e "\n${YELLOW}[3/3] Configuring APISIX Routes...${NC}"
# Give APISIX a moment to fully initialize internal structures
sleep 5
./init-apisix-config.sh

if [ $? -ne 0 ]; then
    echo "Warning: APISIX configuration might have failed."
else
    echo "APISIX Configured Successfully."
fi

echo -e "\n${GREEN}==================================================${NC}"
echo -e "${GREEN}  Development Environment is Ready!  ${NC}"
echo -e "${GREEN}==================================================${NC}"
echo -e "Frontend Access : http://localhost:9080/"
echo -e "Backend API     : http://localhost:9080/api/"
echo -e "APISIX Dashboard: http://localhost:9000/ (admin/admin)"
echo -e "Direct Frontend : http://localhost:3003/"
echo -e "Direct Backend  : http://localhost:3001/"
echo -e "${GREEN}==================================================${NC}"
