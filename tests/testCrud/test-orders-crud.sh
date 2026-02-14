#!/bin/bash

# Configuration
BASE_URL="http://127.0.0.1:3000/api"
HEADER_CONTENT_TYPE="Content-Type: application/json"

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${GREEN}=== Testing Orders CRUD Operations ===${NC}"

# --- Setup Dependencies ---
echo -e "\n${GREEN}[Setup] Creating prerequisite data (Shop & HenType)...${NC}"
TIMESTAMP=$(date +%s)

# Create HenType
HT_CODE="HT-ORD-${TIMESTAMP}"
HT_PAYLOAD="{\"code\": \"${HT_CODE}\", \"name\": \"Broiler-${TIMESTAMP}\", \"description\": \"Test Hen\"}"
HT_ID=$(curl -s -X POST "$BASE_URL/hen-types" -H "$HEADER_CONTENT_TYPE" -d "$HT_PAYLOAD" | jq -r '.data.code') 
# Note: assuming henType in order refers to code or name. Using Code is typical.

# Create Shop
SHOP_CODE="SH-ORD-${TIMESTAMP}"
SHOP_PAYLOAD="{\"code\": \"${SHOP_CODE}\", \"name\": \"Shop-${TIMESTAMP}\", \"status\": \"Active\"}"
SHOP_ID=$(curl -s -X POST "$BASE_URL/shops" -H "$HEADER_CONTENT_TYPE" -d "$SHOP_PAYLOAD" | jq -r '.data.code')

echo "Created Dependencies - Shop: $SHOP_CODE, HenType: $HT_CODE"

# --- Main Order Tests ---

# 1. Create Order
echo -e "\n${GREEN}[1] Creating Order...${NC}"
CREATE_PAYLOAD="{
  \"shopName\": \"Shop-${TIMESTAMP}\",
  \"shopCode\": \"${SHOP_CODE}\",
  \"orderDate\": \"$(date -u +"%Y-%m-%dT%H:%M:%SZ")\",
  \"scheduledDeliveryDate\": \"$(date -v+1d -u +"%Y-%m-%dT%H:%M:%SZ" 2>/dev/null || date -u -d "+1 day" +"%Y-%m-%dT%H:%M:%SZ")\", 
  \"orderDetails\": [
    {
      \"henType\": \"${HT_CODE}\",
      \"birdCount\": 50,
      \"weightKg\": 100.5
    }
  ]
}"
# Note: date command varies by OS (BSD/Mac vs GNU/Linux). Tried to accommodate both or standard ISO.

RESPONSE=$(curl -s -X POST "$BASE_URL/orders" -H "$HEADER_CONTENT_TYPE" -d "$CREATE_PAYLOAD")
echo "Response: $RESPONSE"

# Extract ID - Schema says orderID is UUID
ID=$(echo $RESPONSE | jq -r '.data.orderID')

if [ "$ID" == "null" ] || [ -z "$ID" ]; then
  # Fallback for ID field name check 
  ID=$(echo $RESPONSE | jq -r '.data.id') 
fi

if [ "$ID" == "null" ] || [ -z "$ID" ]; then
  echo -e "${RED}Failed to create order. Exiting.${NC}"
  exit 1
else
  echo -e "${GREEN}Success! Order created with ID: $ID${NC}"
fi

# 2. Get All Orders
echo -e "\n${GREEN}[2] Getting All Orders...${NC}"
curl -s -X GET "$BASE_URL/orders" | jq '.'

# 3. Get Order by ID
echo -e "\n${GREEN}[3] Getting Order by ID: $ID...${NC}"
curl -s -X GET "$BASE_URL/orders/$ID" | jq '.'

# 4. Update Order
echo -e "\n${GREEN}[4] Updating Order ($ID)...${NC}"
UPDATE_PAYLOAD='{
  "scheduledDeliveryDate": "'"$(date -v+2d -u +"%Y-%m-%dT%H:%M:%SZ" 2>/dev/null || date -u -d "+2 day" +"%Y-%m-%dT%H:%M:%SZ")"'"
}'
curl -s -X PUT "$BASE_URL/orders/$ID" -H "$HEADER_CONTENT_TYPE" -d "$UPDATE_PAYLOAD" | jq '.'

# 5. Delete Order
echo -e "\n${GREEN}[5] Deleting Order ($ID)...${NC}"
curl -s -X DELETE "$BASE_URL/orders/$ID" | jq '.'

# 6. Verify Deletion
echo -e "\n${GREEN}[6] Verifying Deletion...${NC}"
curl -s -X GET "$BASE_URL/orders/$ID" | jq '.'

echo -e "\n${GREEN}=== Orders Test Complete ===${NC}"
