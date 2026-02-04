#!/bin/bash

# Configuration
BASE_URL="http://127.0.0.1:3000/api"
HEADER_CONTENT_TYPE="Content-Type: application/json"

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${GREEN}=== Testing Shops CRUD Operations ===${NC}"

# 1. Create Shop
echo -e "\n${GREEN}[1] Creating Shop...${NC}"
TIMESTAMP=$(date +%s)
CODE="SH-${TIMESTAMP}"
CREATE_PAYLOAD="{
  \"code\": \"${CODE}\",
  \"name\": \"Test Shop ${TIMESTAMP}\",
  \"owner\": \"Shop Owner\",
  \"phoneNumber\": \"9876543210\",
  \"location\": \"Market Street\",
  \"status\": \"Active\",
  \"discountPrice\": 10.5
}"

RESPONSE=$(curl -s -X POST "$BASE_URL/shops" -H "$HEADER_CONTENT_TYPE" -d "$CREATE_PAYLOAD")
echo "Response: $RESPONSE"

ID=$(echo $RESPONSE | jq -r '.data.id')

if [ "$ID" == "null" ] || [ -z "$ID" ]; then
  echo -e "${RED}Failed to create shop. Exiting.${NC}"
  exit 1
else
  echo -e "${GREEN}Success! Shop created with ID: $ID${NC}"
fi

# 2. Get All Shops
echo -e "\n${GREEN}[2] Getting All Shops...${NC}"
curl -s -X GET "$BASE_URL/shops" | jq '.'

# 3. Get Shop by ID
echo -e "\n${GREEN}[3] Getting Shop by ID: $ID...${NC}"
curl -s -X GET "$BASE_URL/shops/$ID" | jq '.'

# 4. Update Shop
echo -e "\n${GREEN}[4] Updating Shop ($ID)...${NC}"
UPDATE_PAYLOAD='{
  "location": "New Market Street",
  "discountPrice": 12.0
}'
curl -s -X PUT "$BASE_URL/shops/$ID" -H "$HEADER_CONTENT_TYPE" -d "$UPDATE_PAYLOAD" | jq '.'

# 5. Delete Shop
echo -e "\n${GREEN}[5] Deleting Shop ($ID)...${NC}"
curl -s -X DELETE "$BASE_URL/shops/$ID" | jq '.'

# 6. Verify Deletion
echo -e "\n${GREEN}[6] Verifying Deletion...${NC}"
curl -s -X GET "$BASE_URL/shops/$ID" | jq '.'

echo -e "\n${GREEN}=== Shops Test Complete ===${NC}"
