#!/bin/bash

# Configuration
BASE_URL="http://127.0.0.1:3000/api"
HEADER_CONTENT_TYPE="Content-Type: application/json"

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${GREEN}=== Testing Vehicles CRUD Operations ===${NC}"

# 1. Create Vehicle
echo -e "\n${GREEN}[1] Creating Vehicle...${NC}"
TIMESTAMP=$(date +%s)
REG_NUM="TN-01-AB-${TIMESTAMP: -4}"
CREATE_PAYLOAD="{
  \"registrationNumber\": \"${REG_NUM}\",
  \"vehicleType\": \"truck\",
  \"henCapacity\": 1000,
  \"status\": \"Active\",
  \"make\": \"Tata\",
  \"model\": \"Ace\",
  \"year\": 2023
}"

RESPONSE=$(curl -s -X POST "$BASE_URL/vehicles" -H "$HEADER_CONTENT_TYPE" -d "$CREATE_PAYLOAD")
echo "Response: $RESPONSE"

ID=$(echo $RESPONSE | jq -r '.data.id')

if [ "$ID" == "null" ] || [ -z "$ID" ]; then
  echo -e "${RED}Failed to create vehicle. Exiting.${NC}"
  exit 1
else
  echo -e "${GREEN}Success! Vehicle created with ID: $ID${NC}"
fi

# 2. Get All Vehicles
echo -e "\n${GREEN}[2] Getting All Vehicles...${NC}"
curl -s -X GET "$BASE_URL/vehicles" | jq '.'

# 3. Get Vehicle by ID
echo -e "\n${GREEN}[3] Getting Vehicle by ID: $ID...${NC}"
curl -s -X GET "$BASE_URL/vehicles/$ID" | jq '.'

# 4. Update Vehicle
echo -e "\n${GREEN}[4] Updating Vehicle ($ID)...${NC}"
UPDATE_PAYLOAD='{
  "henCapacity": 1200,
  "status": "Maintenance"
}'
curl -s -X PUT "$BASE_URL/vehicles/$ID" -H "$HEADER_CONTENT_TYPE" -d "$UPDATE_PAYLOAD" | jq '.'

# 5. Delete Vehicle
echo -e "\n${GREEN}[5] Deleting Vehicle ($ID)...${NC}"
curl -s -X DELETE "$BASE_URL/vehicles/$ID" | jq '.'

# 6. Verify Deletion
echo -e "\n${GREEN}[6] Verifying Deletion (Should be 404)...${NC}"
curl -s -X GET "$BASE_URL/vehicles/$ID" | jq '.'

echo -e "\n${GREEN}=== Vehicles Test Complete ===${NC}"
