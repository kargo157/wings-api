#!/bin/bash

# Configuration
BASE_URL="http://127.0.0.1:3000/api"
HEADER_CONTENT_TYPE="Content-Type: application/json"

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${GREEN}=== Testing Poultry Farms CRUD Operations ===${NC}"

# 1. Create Poultry Farm
echo -e "\n${GREEN}[1] Creating Poultry Farm...${NC}"
TIMESTAMP=$(date +%s)
CODE="PF-${TIMESTAMP}"
CREATE_PAYLOAD="{
  \"code\": \"${CODE}\",
  \"name\": \"Test Farm ${TIMESTAMP}\",
  \"location\": \"Rural District\",
  \"owner\": \"Farm Owner\",
  \"pointOfContactName\": \"Manager\",
  \"pointOfContactPhone\": \"9876543210\",
  \"phone\": \"1234567890\",
  \"status\": \"Active\"
}"

RESPONSE=$(curl -s -X POST "$BASE_URL/poultry-farms" -H "$HEADER_CONTENT_TYPE" -d "$CREATE_PAYLOAD")
echo "Response: $RESPONSE"

ID=$(echo $RESPONSE | jq -r '.data.id')

if [ "$ID" == "null" ] || [ -z "$ID" ]; then
  echo -e "${RED}Failed to create poultry farm. Exiting.${NC}"
  exit 1
else
  echo -e "${GREEN}Success! Poultry Farm created with ID: $ID${NC}"
fi

# 2. Get All Poultry Farms
echo -e "\n${GREEN}[2] Getting All Poultry Farms...${NC}"
curl -s -X GET "$BASE_URL/poultry-farms" | jq '.'

# 3. Get Poultry Farm by ID
echo -e "\n${GREEN}[3] Getting Poultry Farm by ID: $ID...${NC}"
curl -s -X GET "$BASE_URL/poultry-farms/$ID" | jq '.'

# 4. Update Poultry Farm
echo -e "\n${GREEN}[4] Updating Poultry Farm ($ID)...${NC}"
UPDATE_PAYLOAD='{
  "location": "New Location",
  "status": "Inactive"
}'
curl -s -X PUT "$BASE_URL/poultry-farms/$ID" -H "$HEADER_CONTENT_TYPE" -d "$UPDATE_PAYLOAD" | jq '.'

# 5. Delete Poultry Farm
echo -e "\n${GREEN}[5] Deleting Poultry Farm ($ID)...${NC}"
curl -s -X DELETE "$BASE_URL/poultry-farms/$ID" | jq '.'

# 6. Verify Deletion (If soft delete, it might still return 200/404 depending on implementation, likely 404 or 200 with deleted flag)
echo -e "\n${GREEN}[6] Verifying Deletion...${NC}"
curl -s -X GET "$BASE_URL/poultry-farms/$ID" | jq '.'

echo -e "\n${GREEN}=== Poultry Farms Test Complete ===${NC}"
