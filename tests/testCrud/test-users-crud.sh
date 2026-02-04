#!/bin/bash

# Configuration
BASE_URL="http://127.0.0.1:3000/api"
HEADER_CONTENT_TYPE="Content-Type: application/json"

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${GREEN}=== Testing Users CRUD Operations ===${NC}"

# 1. Create User
echo -e "\n${GREEN}[1] Creating User...${NC}"
TIMESTAMP=$(date +%s)
CREATE_PAYLOAD="{
  \"username\": \"user_${TIMESTAMP}\",
  \"firstName\": \"Test\",
  \"lastName\": \"User\",
  \"email\": \"user_${TIMESTAMP}@example.com\",
  \"phone\": \"9876543210\",
  \"role\": \"driver\",
  \"status\": \"Active\"
}"

RESPONSE=$(curl -s -X POST "$BASE_URL/users" -H "$HEADER_CONTENT_TYPE" -d "$CREATE_PAYLOAD")
echo "Response: $RESPONSE"

ID=$(echo $RESPONSE | jq -r '.data.id')

if [ "$ID" == "null" ] || [ -z "$ID" ]; then
  echo -e "${RED}Failed to create user. Exiting.${NC}"
  exit 1
else
  echo -e "${GREEN}Success! User created with ID: $ID${NC}"
fi

# 2. Get All Users
echo -e "\n${GREEN}[2] Getting All Users...${NC}"
curl -s -X GET "$BASE_URL/users" | jq '.'

# 3. Get User by ID
echo -e "\n${GREEN}[3] Getting User by ID: $ID...${NC}"
curl -s -X GET "$BASE_URL/users/$ID" | jq '.'

# 4. Update User
echo -e "\n${GREEN}[4] Updating User ($ID)...${NC}"
UPDATE_PAYLOAD='{
  "firstName": "UpdatedFirstName",
  "lastName": "UpdatedLastName"
}'
curl -s -X PUT "$BASE_URL/users/$ID" -H "$HEADER_CONTENT_TYPE" -d "$UPDATE_PAYLOAD" | jq '.'

# 5. Delete User
echo -e "\n${GREEN}[5] Deleting User ($ID)...${NC}"
curl -s -X DELETE "$BASE_URL/users/$ID" | jq '.'

# 6. Verify Deletion
echo -e "\n${GREEN}[6] Verifying Deletion (Should be 404)...${NC}"
curl -s -X GET "$BASE_URL/users/$ID" | jq '.'

echo -e "\n${GREEN}=== Users Test Complete ===${NC}"
