#!/bin/bash

# Delivery Line Items API CRUD Test Script
# Tests all CRUD operations for Delivery Line Items endpoints

BASE_URL="http://localhost:3000/api/delivery-line-items"
DELIVERIES_URL="http://localhost:3000/api/deliveries"
ORDERS_URL="http://localhost:3000/api/orders"
CONTENT_TYPE="Content-Type: application/json"

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Test counter
TOTAL_TESTS=0
PASSED_TESTS=0
FAILED_TESTS=0

# Function to print test header
print_header() {
    echo -e "\n${BLUE}========================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}========================================${NC}\n"
}

# Function to print test result
print_result() {
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
    if [ $1 -eq 0 ]; then
        echo -e "${GREEN}✓ PASS${NC}: $2"
        PASSED_TESTS=$((PASSED_TESTS + 1))
    else
        echo -e "${RED}✗ FAIL${NC}: $2"
        FAILED_TESTS=$((FAILED_TESTS + 1))
    fi
}

# Function to check HTTP status code
check_status() {
    local expected=$1
    local actual=$2
    local test_name=$3
    
    if [ "$actual" -eq "$expected" ]; then
        print_result 0 "$test_name (Status: $actual)"
        return 0
    else
        print_result 1 "$test_name (Expected: $expected, Got: $actual)"
        return 1
    fi
}

# Variables to store created IDs
LINE_ITEM_ID=""
DELIVERY_ID=""
SHOP_ORDER_ID=""

echo -e "${YELLOW}Starting Delivery Line Items API CRUD Tests...${NC}"
echo -e "${YELLOW}Base URL: $BASE_URL${NC}\n"

# ============================================
# SETUP: Create delivery with line items
# ============================================
print_header "SETUP: Create Delivery with Line Items"

# Create shop order
SETUP_ORDER_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$ORDERS_URL" \
  -H "$CONTENT_TYPE" \
  -d '{
    "shopCode": "LINEITEM001",
    "shopName": "Line Item Test Shop",
    "orderDate": "2026-01-24",
    "scheduledDeliveryDate": "2026-01-25",
    "henQuantity": 50,
    "plannedWeight": 75.0,
    "status": "Ordered"
  }')

SETUP_HTTP_CODE=$(echo "$SETUP_ORDER_RESPONSE" | tail -n1)
if [ "$SETUP_HTTP_CODE" -eq 201 ]; then
    SHOP_ORDER_ID=$(echo "$SETUP_ORDER_RESPONSE" | sed '$d' | grep -oP '"orderID":"[0-9a-f-]+"' | grep -oP '[0-9a-f-]{36}' | head -1)
    echo -e "${GREEN}✓ Created Shop Order: $SHOP_ORDER_ID${NC}"
else
    echo -e "${RED}✗ Failed to create shop order${NC}"
    exit 1
fi

# Create delivery (which auto-creates line items)
SETUP_DELIVERY_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$DELIVERIES_URL" \
  -H "$CONTENT_TYPE" \
  -d "{
    \"vehicleId\": 1,
    \"driverId\": 1,
    \"shopOrderIds\": [\"$SHOP_ORDER_ID\"]
  }")

SETUP_DELIVERY_HTTP_CODE=$(echo "$SETUP_DELIVERY_RESPONSE" | tail -n1)
if [ "$SETUP_DELIVERY_HTTP_CODE" -eq 201 ]; then
    DELIVERY_ID=$(echo "$SETUP_DELIVERY_RESPONSE" | sed '$d' | grep -oP '"id":"[0-9a-f-]+"' | grep -oP '[0-9a-f-]{36}' | head -1)
    echo -e "${GREEN}✓ Created Delivery: $DELIVERY_ID${NC}\n"
else
    echo -e "${RED}✗ Failed to create delivery${NC}"
    exit 1
fi

# ============================================
# TEST 1: GET ALL LINE ITEMS (GET /)
# ============================================
print_header "TEST 1: READ All Delivery Line Items"

GET_ALL_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL")

HTTP_CODE=$(echo "$GET_ALL_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$GET_ALL_RESPONSE" | sed '$d')

check_status 200 "$HTTP_CODE" "Get All Line Items"

if echo "$RESPONSE_BODY" | grep -q '"success":true'; then
    print_result 0 "Response has success flag"
else
    print_result 1 "Response missing success flag"
fi

if echo "$RESPONSE_BODY" | grep -q '"count":'; then
    print_result 0 "Response has count field"
else
    print_result 1 "Response missing count field"
fi

if echo "$RESPONSE_BODY" | grep -q '"data":\['; then
    print_result 0 "Response has data array"
else
    print_result 1 "Response missing data array"
fi

# Extract a line item ID for later tests
LINE_ITEM_ID=$(echo "$RESPONSE_BODY" | grep -oP '"id":\d+' | grep -oP '\d+' | head -1)
echo -e "${YELLOW}Found Line Item ID: $LINE_ITEM_ID${NC}\n"

# ============================================
# TEST 2: GET LINE ITEM BY ID (GET /:id)
# ============================================
print_header "TEST 2: READ Line Item by ID"

if [ -n "$LINE_ITEM_ID" ]; then
    GET_BY_ID_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/$LINE_ITEM_ID")
    
    HTTP_CODE=$(echo "$GET_BY_ID_RESPONSE" | tail -n1)
    RESPONSE_BODY=$(echo "$GET_BY_ID_RESPONSE" | sed '$d')
    
    check_status 200 "$HTTP_CODE" "Get Line Item by ID"
    
    if echo "$RESPONSE_BODY" | grep -q "\"id\":$LINE_ITEM_ID"; then
        print_result 0 "Line Item ID matches"
    else
        print_result 1 "Line Item ID mismatch"
    fi
    
    if echo "$RESPONSE_BODY" | grep -q '"deliveryId":"'; then
        print_result 0 "Delivery ID present"
    else
        print_result 1 "Delivery ID missing"
    fi
    
    if echo "$RESPONSE_BODY" | grep -q '"shopOrderId":"'; then
        print_result 0 "Shop Order ID present"
    else
        print_result 1 "Shop Order ID missing"
    fi
    
    if echo "$RESPONSE_BODY" | grep -q '"stopSequence":'; then
        print_result 0 "Stop sequence present"
    else
        print_result 1 "Stop sequence missing"
    fi
    
    if echo "$RESPONSE_BODY" | grep -q '"plannedHenCount":'; then
        print_result 0 "Planned hen count present"
    else
        print_result 1 "Planned hen count missing"
    fi
    
    if echo "$RESPONSE_BODY" | grep -q '"plannedWeight":"'; then
        print_result 0 "Planned weight present"
    else
        print_result 1 "Planned weight missing"
    fi
    
    if echo "$RESPONSE_BODY" | grep -q '"status":"'; then
        print_result 0 "Status present"
    else
        print_result 1 "Status missing"
    fi
else
    print_result 1 "Get Line Item by ID - No LINE_ITEM_ID available"
fi

# ============================================
# TEST 3: CREATE LINE ITEM (POST /)
# ============================================
print_header "TEST 3: CREATE Line Item"

# Create another shop order for the new line item
ORDER2_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$ORDERS_URL" \
  -H "$CONTENT_TYPE" \
  -d '{
    "shopCode": "LINEITEM002",
    "shopName": "Line Item Test Shop 2",
    "orderDate": "2026-01-24",
    "scheduledDeliveryDate": "2026-01-25",
    "henQuantity": 30,
    "plannedWeight": 45.0,
    "status": "Ordered"
  }')

SHOP_ORDER_ID2=$(echo "$ORDER2_RESPONSE" | sed '$d' | grep -oP '"orderID":"[0-9a-f-]+"' | grep -oP '[0-9a-f-]{36}' | head -1)

if [ -n "$DELIVERY_ID" ] && [ -n "$SHOP_ORDER_ID2" ]; then
    CREATE_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL" \
      -H "$CONTENT_TYPE" \
      -d "{
        \"deliveryId\": \"$DELIVERY_ID\",
        \"shopOrderId\": \"$SHOP_ORDER_ID2\",
        \"stopSequence\": 2,
        \"plannedHenCount\": 30,
        \"plannedWeight\": 45.0,
        \"status\": \"Pending\"
      }")
    
    HTTP_CODE=$(echo "$CREATE_RESPONSE" | tail -n1)
    RESPONSE_BODY=$(echo "$CREATE_RESPONSE" | sed '$d')
    
    check_status 201 "$HTTP_CODE" "Create Line Item"
    
    if echo "$RESPONSE_BODY" | grep -q '"success":true'; then
        print_result 0 "Response has success flag"
    else
        print_result 1 "Response missing success flag"
    fi
    
    if echo "$RESPONSE_BODY" | grep -q "\"deliveryId\":\"$DELIVERY_ID\""; then
        print_result 0 "Delivery ID set correctly"
    else
        print_result 1 "Delivery ID not set correctly"
    fi
    
    if echo "$RESPONSE_BODY" | grep -q "\"shopOrderId\":\"$SHOP_ORDER_ID2\""; then
        print_result 0 "Shop Order ID set correctly"
    else
        print_result 1 "Shop Order ID not set correctly"
    fi
    
    if echo "$RESPONSE_BODY" | grep -q '"stopSequence":2'; then
        print_result 0 "Stop sequence set correctly"
    else
        print_result 1 "Stop sequence not set correctly"
    fi
    
    if echo "$RESPONSE_BODY" | grep -q '"plannedHenCount":30'; then
        print_result 0 "Planned hen count set correctly"
    else
        print_result 1 "Planned hen count not set correctly"
    fi
    
    if echo "$RESPONSE_BODY" | grep -q '"plannedWeight":"45'; then
        print_result 0 "Planned weight set correctly"
    else
        print_result 1 "Planned weight not set correctly"
    fi
    
    if echo "$RESPONSE_BODY" | grep -q '"status":"Pending"'; then
        print_result 0 "Status set to Pending"
    else
        print_result 1 "Status not set to Pending"
    fi
    
    # Extract the new line item ID
    NEW_LINE_ITEM_ID=$(echo "$RESPONSE_BODY" | grep -oP '"id":\d+' | grep -oP '\d+' | head -1)
    echo -e "${YELLOW}Created Line Item ID: $NEW_LINE_ITEM_ID${NC}\n"
else
    print_result 1 "Create Line Item - Missing DELIVERY_ID or SHOP_ORDER_ID2"
fi

# ============================================
# TEST 4: UPDATE LINE ITEM (PUT /:id)
# ============================================
print_header "TEST 4: UPDATE Line Item"

if [ -n "$LINE_ITEM_ID" ]; then
    UPDATE_RESPONSE=$(curl -s -w "\n%{http_code}" -X PUT "$BASE_URL/$LINE_ITEM_ID" \
      -H "$CONTENT_TYPE" \
      -d '{
        "actualHenCount": 48,
        "actualWeight": 72.0,
        "status": "Delivered"
      }')
    
    HTTP_CODE=$(echo "$UPDATE_RESPONSE" | tail -n1)
    RESPONSE_BODY=$(echo "$UPDATE_RESPONSE" | sed '$d')
    
    check_status 200 "$HTTP_CODE" "Update Line Item"
    
    if echo "$RESPONSE_BODY" | grep -q '"actualHenCount":48'; then
        print_result 0 "Actual hen count updated"
    else
        print_result 1 "Actual hen count not updated"
    fi
    
    if echo "$RESPONSE_BODY" | grep -q '"actualWeight":"72'; then
        print_result 0 "Actual weight updated"
    else
        print_result 1 "Actual weight not updated"
    fi
    
    if echo "$RESPONSE_BODY" | grep -q '"status":"Delivered"'; then
        print_result 0 "Status updated to Delivered"
    else
        print_result 1 "Status not updated"
    fi
    
    # Verify virtual fields are calculated
    if echo "$RESPONSE_BODY" | grep -q '"weightVariance":"'; then
        print_result 0 "Weight variance calculated"
    else
        print_result 1 "Weight variance not calculated"
    fi
    
    if echo "$RESPONSE_BODY" | grep -q '"weightVariancePercent":"'; then
        print_result 0 "Weight variance percent calculated"
    else
        print_result 1 "Weight variance percent not calculated"
    fi
else
    print_result 1 "Update Line Item - No LINE_ITEM_ID available"
fi

# ============================================
# TEST 5: UPDATE STOP SEQUENCE
# ============================================
print_header "TEST 5: UPDATE Stop Sequence"

if [ -n "$NEW_LINE_ITEM_ID" ]; then
    UPDATE_SEQ_RESPONSE=$(curl -s -w "\n%{http_code}" -X PUT "$BASE_URL/$NEW_LINE_ITEM_ID" \
      -H "$CONTENT_TYPE" \
      -d '{
        "stopSequence": 3
      }')
    
    HTTP_CODE=$(echo "$UPDATE_SEQ_RESPONSE" | tail -n1)
    RESPONSE_BODY=$(echo "$UPDATE_SEQ_RESPONSE" | sed '$d')
    
    check_status 200 "$HTTP_CODE" "Update Stop Sequence"
    
    if echo "$RESPONSE_BODY" | grep -q '"stopSequence":3'; then
        print_result 0 "Stop sequence updated"
    else
        print_result 1 "Stop sequence not updated"
    fi
else
    print_result 1 "Update Stop Sequence - No NEW_LINE_ITEM_ID available"
fi

# ============================================
# TEST 6: ERROR HANDLING - Non-existent Line Item
# ============================================
print_header "TEST 6: Error Handling - Non-existent Line Item"

GET_INVALID_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/999999")

HTTP_CODE=$(echo "$GET_INVALID_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$GET_INVALID_RESPONSE" | sed '$d')

check_status 404 "$HTTP_CODE" "Get Non-existent Line Item returns 404"

if echo "$RESPONSE_BODY" | grep -q "Delivery line item not found"; then
    print_result 0 "Error message is correct"
else
    print_result 1 "Error message incorrect"
fi

# ============================================
# TEST 7: ERROR HANDLING - Missing Required Fields
# ============================================
print_header "TEST 7: Error Handling - Missing Required Fields"

INVALID_CREATE_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL" \
  -H "$CONTENT_TYPE" \
  -d '{
    "deliveryId": "test"
  }')

HTTP_CODE=$(echo "$INVALID_CREATE_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$INVALID_CREATE_RESPONSE" | sed '$d')

check_status 400 "$HTTP_CODE" "Create with missing fields returns 400"

# ============================================
# TEST 8: DELETE LINE ITEM (DELETE /:id)
# ============================================
print_header "TEST 8: DELETE Line Item"

if [ -n "$NEW_LINE_ITEM_ID" ]; then
    DELETE_RESPONSE=$(curl -s -w "\n%{http_code}" -X DELETE "$BASE_URL/$NEW_LINE_ITEM_ID")
    
    HTTP_CODE=$(echo "$DELETE_RESPONSE" | tail -n1)
    RESPONSE_BODY=$(echo "$DELETE_RESPONSE" | sed '$d')
    
    check_status 200 "$HTTP_CODE" "Delete Line Item"
    
    if echo "$RESPONSE_BODY" | grep -q "deleted successfully"; then
        print_result 0 "Delete success message correct"
    else
        print_result 1 "Delete success message incorrect"
    fi
    
    # Verify deletion
    sleep 1
    VERIFY_DELETE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/$NEW_LINE_ITEM_ID")
    VERIFY_HTTP_CODE=$(echo "$VERIFY_DELETE" | tail -n1)
    
    if [ "$VERIFY_HTTP_CODE" -eq 404 ]; then
        print_result 0 "Line Item successfully deleted (verified)"
    else
        print_result 1 "Line Item still exists after deletion"
    fi
else
    print_result 1 "Delete Line Item - No NEW_LINE_ITEM_ID available"
fi

# ============================================
# TEST 9: VERIFY DATA INTEGRITY
# ============================================
print_header "TEST 9: Verify Data Integrity"

if [ -n "$LINE_ITEM_ID" ]; then
    INTEGRITY_RESPONSE=$(curl -s -X GET "$BASE_URL/$LINE_ITEM_ID")
    
    # Check that updated values persist
    if echo "$INTEGRITY_RESPONSE" | grep -q '"actualHenCount":48'; then
        print_result 0 "Updated data persists correctly"
    else
        print_result 1 "Updated data not persisted"
    fi
    
    # Check virtual fields
    if echo "$INTEGRITY_RESPONSE" | grep -q '"weightVariance":"'; then
        print_result 0 "Virtual fields calculated on retrieval"
    else
        print_result 1 "Virtual fields not calculated"
    fi
else
    print_result 1 "Verify Data Integrity - No LINE_ITEM_ID available"
fi

# ============================================
# TEST SUMMARY
# ============================================
print_header "TEST SUMMARY"

echo -e "Total Tests: ${BLUE}$TOTAL_TESTS${NC}"
echo -e "Passed: ${GREEN}$PASSED_TESTS${NC}"
echo -e "Failed: ${RED}$FAILED_TESTS${NC}"

PASS_RATE=$((PASSED_TESTS * 100 / TOTAL_TESTS))
echo -e "Pass Rate: ${BLUE}${PASS_RATE}%${NC}"

if [ $FAILED_TESTS -eq 0 ]; then
    echo -e "\n${GREEN}All tests passed! ✓${NC}\n"
    exit 0
else
    echo -e "\n${YELLOW}${PASSED_TESTS}/${TOTAL_TESTS} tests passed${NC}\n"
    exit 1
fi
