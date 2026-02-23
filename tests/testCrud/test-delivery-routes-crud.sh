#!/bin/bash

# Configuration
BASE_URL="http://127.0.0.1:3000/api"
HEADER_CONTENT_TYPE="Content-Type: application/json"

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${GREEN}=== Testing Delivery Routes Operations ===${NC}"

# Helper function for JSON extraction using node
extract_json() {
    local data=$1
    local filter=$2
    echo "$data" | node -e "
        const fs = require('fs');
        const data = JSON.parse(fs.readFileSync(0, 'utf8'));
        const filter = process.argv[1];
        try {
            const result = eval('data' + (filter.startsWith('[') ? '' : '.') + filter);
            if (result === undefined || result === null) {
                console.log('null');
            } else if (typeof result === 'object') {
                console.log(JSON.stringify(result));
            } else {
                console.log(result);
            }
        } catch (e) {
            console.log('null');
        }
    " "$filter"
}

# --- Setup Dependencies ---
echo -e "\n${GREEN}[Setup] Creating prerequisite data...${NC}"
TIMESTAMP=$(date +%s)

# 1. Create Poultry Farm
PF_CODE="PF-ROUTE-${TIMESTAMP}"
PF_PAYLOAD="{\"code\": \"${PF_CODE}\", \"name\": \"Farm-Route-${TIMESTAMP}\", \"status\": \"Active\"}"
PF_RESP=$(curl -s -X POST "$BASE_URL/poultry-farms" -H "$HEADER_CONTENT_TYPE" -d "$PF_PAYLOAD")
PF_ID=$(extract_json "$PF_RESP" "data.id")

if [ "$PF_ID" == "null" ] || [ -z "$PF_ID" ]; then
    echo -e "${RED}Failed to create setup Poultry Farm. Exiting.${NC}"
    exit 1
fi
echo "Created Poultry Farm ID: $PF_ID"

# 2. Create Poultry Order (The Route)
PO_PAYLOAD="{
  \"poultryFarmId\": ${PF_ID},
  \"birds\": 1000,
  \"totalWeight\": 2500.00,
  \"tentativePrice\": 85.00,
  \"billingPrice\": 90.00
}"
PO_RESP=$(curl -s -X POST "$BASE_URL/poultry-orders" -H "$HEADER_CONTENT_TYPE" -d "$PO_PAYLOAD")
PO_ID=$(extract_json "$PO_RESP" "data.id")
PO_CODE=$(extract_json "$PO_RESP" "data.poultryOrderCode")

if [ "$PO_ID" == "null" ] || [ -z "$PO_ID" ]; then
    echo -e "${RED}Failed to create Poultry Order. Exiting.${NC}"
    exit 1
fi
echo "Created Poultry Order ID: $PO_ID, Code: $PO_CODE"

# 3. Create Shop
SHOP_CODE="SH-ROUTE-${TIMESTAMP}"
SHOP_PAYLOAD="{\"code\": \"${SHOP_CODE}\", \"name\": \"Shop-Route-${TIMESTAMP}\"}"
SHOP_RESP=$(curl -s -X POST "$BASE_URL/shops" -H "$HEADER_CONTENT_TYPE" -d "$SHOP_PAYLOAD")
SHOP_ID=$(extract_json "$SHOP_RESP" "data.id")

if [ "$SHOP_ID" == "null" ] || [ -z "$SHOP_ID" ]; then
    echo -e "${RED}Failed to create Shop. Exiting.${NC}"
    exit 1
fi
echo "Created Shop ID: $SHOP_ID"

# 4. Create 2 Shop Orders
ORDER1_PAYLOAD="{\"shopName\": \"Shop-Route-${TIMESTAMP}\", \"shopCode\": \"${SHOP_CODE}\"}"
ORDER1_RESP=$(curl -s -X POST "$BASE_URL/orders" -H "$HEADER_CONTENT_TYPE" -d "$ORDER1_PAYLOAD")
ORDER1_ID=$(extract_json "$ORDER1_RESP" "data.orderID")

ORDER2_PAYLOAD="{\"shopName\": \"Shop-Route-${TIMESTAMP}\", \"shopCode\": \"${SHOP_CODE}\"}"
ORDER2_RESP=$(curl -s -X POST "$BASE_URL/orders" -H "$HEADER_CONTENT_TYPE" -d "$ORDER2_PAYLOAD")
ORDER2_ID=$(extract_json "$ORDER2_RESP" "data.orderID")

if [ "$ORDER1_ID" == "null" ] || [ "$ORDER2_ID" == "null" ]; then
    echo -e "${RED}Failed to create Shop Orders. Exiting.${NC}"
    exit 1
fi
echo "Created Shop Orders: $ORDER1_ID, $ORDER2_ID"

# --- Main Delivery Route Tests ---

# 1. Get Available Orders
echo -e "\n${GREEN}[1] Getting Available Orders...${NC}"
AVAILABLE_RESP=$(curl -s -X GET "$BASE_URL/delivery-routes/available-orders")
# Check if our orders are in available list
MATCH_COUNT=$(echo "$AVAILABLE_RESP" | node -e "
    const data = JSON.parse(require('fs').readFileSync(0, 'utf8'));
    const matches = data.data.filter(o => o.orderId === '$ORDER1_ID' || o.orderId === '$ORDER2_ID');
    console.log(matches.length);
")

if [ "$MATCH_COUNT" -ge 2 ]; then
    echo -e "${GREEN}Success! Both orders found in available-orders list.${NC}"
else
    echo -e "${RED}Failure! Orders not found in available-orders list. Match Count: $MATCH_COUNT${NC}"
fi

# 2. Assign Orders to Route
echo -e "\n${GREEN}[2] Assigning Orders to Route $PO_CODE...${NC}"
ASSIGN_PAYLOAD="{
  \"poultryOrderCode\": \"$PO_CODE\",
  \"orderIds\": [\"$ORDER1_ID\", \"$ORDER2_ID\"]
}"
ASSIGN_RESP=$(curl -s -X POST "$BASE_URL/delivery-routes" -H "$HEADER_CONTENT_TYPE" -d "$ASSIGN_PAYLOAD")
if echo "$ASSIGN_RESP" | grep -q '"success":true'; then
    echo -e "${GREEN}Success! Orders assigned.${NC}"
else
    echo -e "${RED}Failed to assign orders. Response: $ASSIGN_RESP${NC}"
    exit 1
fi

# 3. Get All Delivery Routes
echo -e "\n${GREEN}[3] Getting All Delivery Routes...${NC}"
ROUTES_RESP=$(curl -s -X GET "$BASE_URL/delivery-routes")
ASSIGNED_COUNT=$(echo "$ROUTES_RESP" | node -e "
    const data = JSON.parse(require('fs').readFileSync(0, 'utf8'));
    const route = data.data.find(r => r.poultryOrderCode === '$PO_CODE');
    console.log(route ? route.orderCount : 'null');
")

if [ "$ASSIGNED_COUNT" == "2" ]; then
    echo -e "${GREEN}Success! Route shows 2 assigned orders.${NC}"
else
    echo -e "${RED}Failure! Route show $ASSIGNED_COUNT assigned orders, expected 2.${NC}"
fi

# 4. Get Route by ID
echo -e "\n${GREEN}[4] Getting Route by ID: $PO_ID...${NC}"
ROUTE_DETAIL=$(curl -s -X GET "$BASE_URL/delivery-routes/$PO_ID")
DETAIL_COUNT=$(extract_json "$ROUTE_DETAIL" "data.assignedOrders.length")
if [ "$DETAIL_COUNT" == "2" ]; then
    echo -e "${GREEN}Success! Route detail shows 2 assigned orders.${NC}"
else
    echo -e "${RED}Failure! Route detail shows $DETAIL_COUNT assigned orders.${NC}"
fi

# 5. Remove Order from Route
echo -e "\n${GREEN}[5] Removing Order $ORDER1_ID from Route...${NC}"
REMOVE_RESP=$(curl -s -X DELETE "$BASE_URL/delivery-routes/order/$ORDER1_ID")
if echo "$REMOVE_RESP" | grep -q '"success":true'; then
    echo -e "${GREEN}Success! Order removed.${NC}"
else
    echo -e "${RED}Failed to remove order.${NC}"
    exit 1
fi

# 6. Verify Removal
echo -e "\n${GREEN}[6] Verifying Removal...${NC}"
VERIFY_DETAIL=$(curl -s -X GET "$BASE_URL/delivery-routes/$PO_ID")
FINAL_COUNT=$(extract_json "$VERIFY_DETAIL" "data.assignedOrders.length")
if [ "$FINAL_COUNT" == "1" ]; then
    echo -e "${GREEN}Success! Route now has 1 assigned order.${NC}"
else
    echo -e "${RED}Failure! Route has $FINAL_COUNT assigned orders, expected 1.${NC}"
fi

# Check if removed order is back in available-orders
echo -e "\n${GREEN}[7] Verifying removed order is back in Available list...${NC}"
FINAL_AVAILABLE=$(curl -s -X GET "$BASE_URL/delivery-routes/available-orders")
IS_BACK=$(echo "$FINAL_AVAILABLE" | node -e "
    const data = JSON.parse(require('fs').readFileSync(0, 'utf8'));
    const matches = data.data.filter(o => o.orderId === '$ORDER1_ID');
    console.log(matches.length);
")

if [ "$IS_BACK" == "1" ]; then
    echo -e "${GREEN}Success! Order $ORDER1_ID is back in available-orders.${NC}"
else
    echo -e "${RED}Failure! Order $ORDER1_ID not found in available-orders.${NC}"
fi

echo -e "\n${GREEN}=== Delivery Routes Test Complete ===${NC}"
