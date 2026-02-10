#!/bin/bash

# Configuration
BASE_URL="http://127.0.0.1:3000/api"
HEADER_CONTENT_TYPE="Content-Type: application/json"

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${GREEN}=== Testing Deliveries CRUD Operations ===${NC}"

# Create Shop and Order first for dependency
TIMESTAMP=$(date +%s)
SHOP_CODE="SH-DEL-${TIMESTAMP}"
SHOP_PAYLOAD="{\"code\": \"${SHOP_CODE}\", \"name\": \"Shop-${TIMESTAMP}\", \"status\": \"Active\"}"
SHOP_ID=$(curl -s -X POST "$BASE_URL/shops" -H "$HEADER_CONTENT_TYPE" -d "$SHOP_PAYLOAD" | jq -r '.data.code')

ORDER_PAYLOAD="{
  \"shopName\": \"Shop-${TIMESTAMP}\",
  \"shopCode\": \"${SHOP_CODE}\",
  \"orderDate\": \"$(date -u +"%Y-%m-%dT%H:%M:%SZ")\",
  \"scheduledDeliveryDate\": \"$(date -u +"%Y-%m-%dT%H:%M:%SZ")\",
  \"orderDetails\": []
}"
ORDER_RES=$(curl -s -X POST "$BASE_URL/orders" -H "$HEADER_CONTENT_TYPE" -d "$ORDER_PAYLOAD")

# Handle potential empty response or error from order creation
if [ -z "$ORDER_RES" ]; then
    echo -e "${RED}Failed to create order. Response empty.${NC}"
    exit 1
fi

ORDER_ID=$(echo $ORDER_RES | jq -r '.data.orderID')
echo "Created dependence Order ID: $ORDER_ID"

if [ "$ORDER_ID" == "null" ] || [ -z "$ORDER_ID" ]; then
    echo -e "${RED}Failed to extract Order ID from response: $ORDER_RES${NC}"
    exit 1
fi

# 1. Create Delivery
echo -e "\n${GREEN}[1] Creating Delivery...${NC}"
CREATE_PAYLOAD="{
  \"henDeliveries\": [
    {
      \"henType\": \"broiler\",
      \"quantity\": 100,
      \"totalWeightKg\": 250.5
    },
    {
      \"henType\": \"layer\",
      \"quantity\": 50,
      \"totalWeightKg\": 120
    }
  ],
  \"amountReceived\": 15000,
  \"paymentMethod\": \"Cash\",
  \"deliveryDate\": \"2025-12-25T10:00:00Z\",
  \"status\": \"Completed\",
  \"orderId\": \"$ORDER_ID\"
}"

RESPONSE=$(curl -s -X POST "$BASE_URL/deliveries" -H "$HEADER_CONTENT_TYPE" -d "$CREATE_PAYLOAD")
echo "Response: $RESPONSE"

ID=$(echo $RESPONSE | jq -r '.data.id')

if [ "$ID" == "null" ] || [ -z "$ID" ]; then
  echo -e "${RED}Failed to create delivery. Exiting.${NC}"
  # Check if error is related to orderId to be helpful
  echo $RESPONSE | jq '.message'
  exit 1
else
  echo -e "${GREEN}Success! Delivery created with ID: $ID${NC}"
fi

# 2. Get All Deliveries
echo -e "\n${GREEN}[2] Getting All Deliveries...${NC}"
curl -s -X GET "$BASE_URL/deliveries" | jq '.'

# 3. Get Delivery by ID
echo -e "\n${GREEN}[3] Getting Delivery by ID: $ID...${NC}"
curl -s -X GET "$BASE_URL/deliveries/$ID" | jq '.'

# 4. Update Delivery
echo -e "\n${GREEN}[4] Updating Delivery ($ID)...${NC}"
UPDATE_PAYLOAD='{
  "amountReceived": 16000,
  "paymentMethod": "UPI",
  "status": "Completed"
}'
curl -s -X PUT "$BASE_URL/deliveries/$ID" -H "$HEADER_CONTENT_TYPE" -d "$UPDATE_PAYLOAD" | jq '.'

# 5. Delete Delivery
echo -e "\n${GREEN}[5] Deleting Delivery ($ID)...${NC}"
curl -s -X DELETE "$BASE_URL/deliveries/$ID" | jq '.'

# 6. Verify Deletion
echo -e "\n${GREEN}[6] Verifying Deletion (Should be 404)...${NC}"
curl -s -X GET "$BASE_URL/deliveries/$ID" | jq '.'

echo -e "\n${GREEN}=== Deliveries Test Complete ===${NC}"
