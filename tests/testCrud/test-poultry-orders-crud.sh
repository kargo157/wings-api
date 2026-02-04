#!/bin/bash

# Configuration
BASE_URL="http://127.0.0.1:3000/api"
HEADER_CONTENT_TYPE="Content-Type: application/json"

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${GREEN}=== Testing Poultry Orders CRUD Operations ===${NC}"

# --- Setup Dependencies ---
echo -e "\n${GREEN}[Setup] Creating prerequisite data (Poultry Farm)...${NC}"
TIMESTAMP=$(date +%s)

# Create Poultry Farm
PF_CODE="PF-PORD-${TIMESTAMP}"
PF_PAYLOAD="{\"code\": \"${PF_CODE}\", \"name\": \"Farm-${TIMESTAMP}\", \"status\": \"Active\"}"
PF_RESP=$(curl -s -X POST "$BASE_URL/poultry-farms" -H "$HEADER_CONTENT_TYPE" -d "$PF_PAYLOAD")
PF_ID=$(echo $PF_RESP | jq -r '.data.id')

if [ "$PF_ID" == "null" ] || [ -z "$PF_ID" ]; then
    echo -e "${RED}Failed to create setup Poultry Farm. Exiting.${NC}"
    echo "Response: $PF_RESP"
    exit 1
fi
echo "Created Dependency - Poultry Farm ID: $PF_ID"

# --- Main Poultry Order Tests ---

# 1. Create Poultry Order
echo -e "\n${GREEN}[1] Creating Poultry Order...${NC}"
CREATE_PAYLOAD="{
  \"poultryFarmId\": ${PF_ID},
  \"birds\": 500,
  \"totalWeight\": 1250.50,
  \"tentativePrice\": 85.00,
  \"billingPrice\": 90.00,
  \"date\": \"$(date -u +"%Y-%m-%dT%H:%M:%SZ")\"
}"

RESPONSE=$(curl -s -X POST "$BASE_URL/poultry-orders" -H "$HEADER_CONTENT_TYPE" -d "$CREATE_PAYLOAD")
echo "Response: $RESPONSE"

ID=$(echo $RESPONSE | jq -r '.data.id')

if [ "$ID" == "null" ] || [ -z "$ID" ]; then
  echo -e "${RED}Failed to create poultry order. Exiting.${NC}"
  exit 1
else
  echo -e "${GREEN}Success! Poultry Order created with ID: $ID${NC}"
fi

# 2. Get All Poultry Orders
echo -e "\n${GREEN}[2] Getting All Poultry Orders...${NC}"
curl -s -X GET "$BASE_URL/poultry-orders" | jq '.'

# 3. Get Poultry Order by ID
echo -e "\n${GREEN}[3] Getting Poultry Order by ID: $ID...${NC}"
curl -s -X GET "$BASE_URL/poultry-orders/$ID" | jq '.'

# 4. Update Poultry Order
echo -e "\n${GREEN}[4] Updating Poultry Order ($ID)...${NC}"
UPDATE_PAYLOAD='{
  "birds": 490,
  "totalWeight": 1240.00
}'
curl -s -X PUT "$BASE_URL/poultry-orders/$ID" -H "$HEADER_CONTENT_TYPE" -d "$UPDATE_PAYLOAD" | jq '.'

# 5. Delete Poultry Order
echo -e "\n${GREEN}[5] Deleting Poultry Order ($ID)...${NC}"
curl -s -X DELETE "$BASE_URL/poultry-orders/$ID" | jq '.'

# 6. Verify Deletion
echo -e "\n${GREEN}[6] Verifying Deletion...${NC}"
curl -s -X GET "$BASE_URL/poultry-orders/$ID" | jq '.'

echo -e "\n${GREEN}=== Poultry Orders Test Complete ===${NC}"
