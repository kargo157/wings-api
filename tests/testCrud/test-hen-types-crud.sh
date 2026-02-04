#!/bin/bash

# Configuration
BASE_URL="http://127.0.0.1:3000/api"
HEADER_CONTENT_TYPE="Content-Type: application/json"

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${GREEN}=== Testing Hen Types CRUD Operations ===${NC}"

# 1. Create Hen Type
echo -e "\n${GREEN}[1] Creating Hen Type...${NC}"
TIMESTAMP=$(date +%s)
CODE="HT-${TIMESTAMP}"
CREATE_PAYLOAD="{
  \"code\": \"${CODE}\",
  \"name\": \"Test Hen ${TIMESTAMP}\",
  \"description\": \"A test hen variety\"
}"

RESPONSE=$(curl -s -X POST "$BASE_URL/hen-types" -H "$HEADER_CONTENT_TYPE" -d "$CREATE_PAYLOAD")
echo "Response: $RESPONSE"

ID=$(echo $RESPONSE | jq -r '.data.id')

if [ "$ID" == "null" ] || [ -z "$ID" ]; then
  echo -e "${RED}Failed to create hen type. Exiting.${NC}"
  exit 1
else
  echo -e "${GREEN}Success! Hen Type created with ID: $ID${NC}"
fi

# 2. Get All Hen Types
echo -e "\n${GREEN}[2] Getting All Hen Types...${NC}"
curl -s -X GET "$BASE_URL/hen-types" | jq '.'

# 3. Get Hen Type by ID
echo -e "\n${GREEN}[3] Getting Hen Type by ID: $ID...${NC}"
curl -s -X GET "$BASE_URL/hen-types/$ID" | jq '.'

# 4. Update Hen Type
echo -e "\n${GREEN}[4] Updating Hen Type ($ID)...${NC}"
UPDATE_PAYLOAD='{
  "description": "Updated description for test hen"
}'
curl -s -X PUT "$BASE_URL/hen-types/$ID" -H "$HEADER_CONTENT_TYPE" -d "$UPDATE_PAYLOAD" | jq '.'

# 5. Delete Hen Type
echo -e "\n${GREEN}[5] Deleting Hen Type ($ID)...${NC}"
curl -s -X DELETE "$BASE_URL/hen-types/$ID" | jq '.'

# 6. Verify Deletion
echo -e "\n${GREEN}[6] Verifying Deletion...${NC}"
curl -s -X GET "$BASE_URL/hen-types/$ID" | jq '.'

echo -e "\n${GREEN}=== Hen Types Test Complete ===${NC}"
