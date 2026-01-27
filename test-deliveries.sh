#!/bin/bash

# Deliveries API Test Script
# This script tests all CRUD operations and delivery lifecycle management

BASE_URL="http://localhost:3000/api/deliveries"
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
DELIVERY_ID=""
LINE_ITEM_ID=""
SHOP_ORDER_ID=""

echo -e "${YELLOW}Starting Deliveries API Tests...${NC}"
echo -e "${YELLOW}Base URL: $BASE_URL${NC}\n"

# ============================================
# SETUP: Create a shop order for testing
# ============================================
print_header "SETUP: Create Shop Order for Testing"

SETUP_ORDER_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "http://localhost:3000/api/orders" \
  -H "$CONTENT_TYPE" \
  -d '{
    "shopCode": "TEST001",
    "shopName": "Test Shop for Delivery",
    "orderDate": "2026-01-24",
    "scheduledDeliveryDate": "2026-01-25",
    "henQuantity": 50,
    "plannedWeight": 75.0,
    "status": "Ordered"
  }')

SETUP_HTTP_CODE=$(echo "$SETUP_ORDER_RESPONSE" | tail -n1)
SETUP_RESPONSE_BODY=$(echo "$SETUP_ORDER_RESPONSE" | sed '$d')

if [ "$SETUP_HTTP_CODE" -eq 201 ]; then
    SHOP_ORDER_ID=$(echo "$SETUP_RESPONSE_BODY" | grep -oP '"orderID":"[0-9a-f-]+"' | grep -oP '[0-9a-f-]{36}' | head -1)
    echo -e "${GREEN}✓ Setup complete - Created Shop Order ID: $SHOP_ORDER_ID${NC}\n"
else
    echo -e "${RED}✗ Setup failed - Could not create shop order${NC}\n"
    exit 1
fi

# ============================================
# TEST 1: CREATE DELIVERY ROUTE (POST /)
# ============================================
print_header "TEST 1: Create Delivery Route"

CREATE_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL" \
  -H "$CONTENT_TYPE" \
  -d "{
    \"vehicleId\": 1,
    \"driverId\": 1,
    \"shopOrderIds\": [\"$SHOP_ORDER_ID\"]
  }")

HTTP_CODE=$(echo "$CREATE_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$CREATE_RESPONSE" | sed '$d')

echo "Response: $RESPONSE_BODY"
check_status 201 "$HTTP_CODE" "Create Delivery Route"

# Extract delivery ID from response
DELIVERY_ID=$(echo "$RESPONSE_BODY" | grep -oP '"id":"[0-9a-f-]+"' | grep -oP '[0-9a-f-]{36}' | head -1)
echo -e "${YELLOW}Created Delivery ID: $DELIVERY_ID${NC}\n"

# Verify delivery was created with correct status
if echo "$RESPONSE_BODY" | grep -q '"status":"Planned"'; then
    print_result 0 "Delivery status is Planned"
else
    print_result 1 "Delivery status is not Planned"
fi

# Verify vehicle and driver are set
if echo "$RESPONSE_BODY" | grep -q '"vehicleId":1'; then
    print_result 0 "Vehicle ID set correctly"
else
    print_result 1 "Vehicle ID not set correctly"
fi

if echo "$RESPONSE_BODY" | grep -q '"driverId":1'; then
    print_result 0 "Driver ID set correctly"
else
    print_result 1 "Driver ID not set correctly"
fi

# ============================================
# TEST 2: GET ALL DELIVERIES (GET /)
# ============================================
print_header "TEST 2: Get All Deliveries"

GET_ALL_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL")

HTTP_CODE=$(echo "$GET_ALL_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$GET_ALL_RESPONSE" | sed '$d')

echo "Response: $RESPONSE_BODY"
check_status 200 "$HTTP_CODE" "Get All Deliveries"

# Check if response contains data array
if echo "$RESPONSE_BODY" | grep -q '"data":\['; then
    print_result 0 "Response contains data array"
else
    print_result 1 "Response missing data array"
fi

# Check if response contains count
if echo "$RESPONSE_BODY" | grep -q '"count":'; then
    print_result 0 "Response contains count field"
else
    print_result 1 "Response missing count field"
fi

# ============================================
# TEST 3: GET DELIVERY BY ID (GET /:id)
# ============================================
print_header "TEST 3: Get Delivery by ID"

if [ -n "$DELIVERY_ID" ]; then
    GET_BY_ID_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/$DELIVERY_ID")
    
    HTTP_CODE=$(echo "$GET_BY_ID_RESPONSE" | tail -n1)
    RESPONSE_BODY=$(echo "$GET_BY_ID_RESPONSE" | sed '$d')
    
    echo "Response: $RESPONSE_BODY"
    check_status 200 "$HTTP_CODE" "Get Delivery by ID"
    
    # Verify delivery ID matches
    if echo "$RESPONSE_BODY" | grep -q "\"id\":\"$DELIVERY_ID\""; then
        print_result 0 "Delivery ID matches in response"
    else
        print_result 1 "Delivery ID mismatch in response"
    fi
    
    # Extract line item ID for later tests
    LINE_ITEM_ID=$(echo "$RESPONSE_BODY" | grep -oP '"lineItems":\[\{"[^"]*":"[^"]*","[^"]*":"[^"]*","id":\d+' | grep -oP '\d+' | head -1)
    echo -e "${YELLOW}Found Line Item ID: $LINE_ITEM_ID${NC}\n"
else
    print_result 1 "Get Delivery by ID - No DELIVERY_ID available"
fi

# ============================================
# TEST 4: GET DELIVERY SUMMARY (GET /:id/summary)
# ============================================
print_header "TEST 4: Get Delivery Summary"

if [ -n "$DELIVERY_ID" ]; then
    SUMMARY_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/$DELIVERY_ID/summary")
    
    HTTP_CODE=$(echo "$SUMMARY_RESPONSE" | tail -n1)
    RESPONSE_BODY=$(echo "$SUMMARY_RESPONSE" | sed '$d')
    
    echo "Response: $RESPONSE_BODY"
    check_status 200 "$HTTP_CODE" "Get Delivery Summary"
    
    # Check for summary fields
    if echo "$RESPONSE_BODY" | grep -q '"summary"'; then
        print_result 0 "Response contains summary"
    else
        print_result 1 "Response missing summary"
    fi
else
    print_result 1 "Get Delivery Summary - No DELIVERY_ID available"
fi

# ============================================
# TEST 5: START DELIVERY (PUT /:id/start)
# ============================================
print_header "TEST 5: Start Delivery"

if [ -n "$DELIVERY_ID" ]; then
    START_RESPONSE=$(curl -s -w "\n%{http_code}" -X PUT "$BASE_URL/$DELIVERY_ID/start" \
      -H "$CONTENT_TYPE")
    
    HTTP_CODE=$(echo "$START_RESPONSE" | tail -n1)
    RESPONSE_BODY=$(echo "$START_RESPONSE" | sed '$d')
    
    echo "Response: $RESPONSE_BODY"
    check_status 200 "$HTTP_CODE" "Start Delivery"
    
    # Verify status changed to Out For Delivery
    if echo "$RESPONSE_BODY" | grep -q '"status":"Out For Delivery"'; then
        print_result 0 "Status changed to Out For Delivery"
    else
        print_result 1 "Status not changed to Out For Delivery"
    fi
    
    # Verify startedAt timestamp is set
    if echo "$RESPONSE_BODY" | grep -q '"startedAt":"'; then
        print_result 0 "StartedAt timestamp set"
    else
        print_result 1 "StartedAt timestamp not set"
    fi
else
    print_result 1 "Start Delivery - No DELIVERY_ID available"
fi

# ============================================
# TEST 6: COMPLETE DELIVERY STOP (PUT /:id/complete-stop/:lineItemId)
# ============================================
print_header "TEST 6: Complete Delivery Stop"

if [ -n "$DELIVERY_ID" ] && [ -n "$LINE_ITEM_ID" ]; then
    COMPLETE_STOP_RESPONSE=$(curl -s -w "\n%{http_code}" -X PUT "$BASE_URL/$DELIVERY_ID/complete-stop/$LINE_ITEM_ID" \
      -H "$CONTENT_TYPE" \
      -d '{
        "actualHenCount": 48,
        "actualWeight": 72.5
      }')
    
    HTTP_CODE=$(echo "$COMPLETE_STOP_RESPONSE" | tail -n1)
    RESPONSE_BODY=$(echo "$COMPLETE_STOP_RESPONSE" | sed '$d')
    
    echo "Response: $RESPONSE_BODY"
    check_status 200 "$HTTP_CODE" "Complete Delivery Stop"
    
    # Verify actual values were recorded
    if echo "$RESPONSE_BODY" | grep -q '"actualHenCount":48'; then
        print_result 0 "Actual hen count recorded"
    else
        print_result 1 "Actual hen count not recorded"
    fi
    
    if echo "$RESPONSE_BODY" | grep -q '"actualWeight":"72.5'; then
        print_result 0 "Actual weight recorded"
    else
        print_result 1 "Actual weight not recorded"
    fi
else
    print_result 1 "Complete Delivery Stop - Missing DELIVERY_ID or LINE_ITEM_ID"
fi

# ============================================
# TEST 7: COMPLETE DELIVERY (PUT /:id/complete)
# ============================================
print_header "TEST 7: Complete Delivery"

if [ -n "$DELIVERY_ID" ]; then
    COMPLETE_RESPONSE=$(curl -s -w "\n%{http_code}" -X PUT "$BASE_URL/$DELIVERY_ID/complete" \
      -H "$CONTENT_TYPE")
    
    HTTP_CODE=$(echo "$COMPLETE_RESPONSE" | tail -n1)
    RESPONSE_BODY=$(echo "$COMPLETE_RESPONSE" | sed '$d')
    
    echo "Response: $RESPONSE_BODY"
    check_status 200 "$HTTP_CODE" "Complete Delivery"
    
    # Verify status changed to Completed
    if echo "$RESPONSE_BODY" | grep -q '"status":"Completed"'; then
        print_result 0 "Status changed to Completed"
    else
        print_result 1 "Status not changed to Completed"
    fi
    
    # Verify completedAt timestamp is set
    if echo "$RESPONSE_BODY" | grep -q '"completedAt":"'; then
        print_result 0 "CompletedAt timestamp set"
    else
        print_result 1 "CompletedAt timestamp not set"
    fi
else
    print_result 1 "Complete Delivery - No DELIVERY_ID available"
fi

# ============================================
# TEST 8: RECORD PAYMENT (PUT /:id/record-payment)
# ============================================
print_header "TEST 8: Record Delivery Payment"

if [ -n "$DELIVERY_ID" ]; then
    PAYMENT_RESPONSE=$(curl -s -w "\n%{http_code}" -X PUT "$BASE_URL/$DELIVERY_ID/record-payment" \
      -H "$CONTENT_TYPE" \
      -d '{
        "amountReceived": 5000.00,
        "paymentMethod": "Cash"
      }')
    
    HTTP_CODE=$(echo "$PAYMENT_RESPONSE" | tail -n1)
    RESPONSE_BODY=$(echo "$PAYMENT_RESPONSE" | sed '$d')
    
    echo "Response: $RESPONSE_BODY"
    check_status 200 "$HTTP_CODE" "Record Payment"
    
    # Verify payment details were recorded
    if echo "$RESPONSE_BODY" | grep -q '"amountReceived":"5000'; then
        print_result 0 "Amount received recorded"
    else
        print_result 1 "Amount received not recorded"
    fi
    
    if echo "$RESPONSE_BODY" | grep -q '"paymentMethod":"Cash"'; then
        print_result 0 "Payment method recorded"
    else
        print_result 1 "Payment method not recorded"
    fi
    
    if echo "$RESPONSE_BODY" | grep -q '"paymentDate":"'; then
        print_result 0 "Payment date recorded"
    else
        print_result 1 "Payment date not recorded"
    fi
else
    print_result 1 "Record Payment - No DELIVERY_ID available"
fi

# ============================================
# TEST 9: GET DELIVERY SUMMARY REPORT (GET /report/summary)
# ============================================
print_header "TEST 9: Get Delivery Summary Report"

REPORT_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/report/summary")

HTTP_CODE=$(echo "$REPORT_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$REPORT_RESPONSE" | sed '$d')

echo "Response: $RESPONSE_BODY"
check_status 200 "$HTTP_CODE" "Get Delivery Summary Report"

# Check for report fields
if echo "$RESPONSE_BODY" | grep -q '"summary"'; then
    print_result 0 "Report contains summary"
else
    print_result 1 "Report missing summary"
fi

# ============================================
# TEST 10: CREATE DELIVERY WITH MISSING FIELDS
# ============================================
print_header "TEST 10: Create Delivery with Missing Required Fields"

INVALID_CREATE_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL" \
  -H "$CONTENT_TYPE" \
  -d '{
    "vehicleId": 1
  }')

HTTP_CODE=$(echo "$INVALID_CREATE_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$INVALID_CREATE_RESPONSE" | sed '$d')

echo "Response: $RESPONSE_BODY"
check_status 400 "$HTTP_CODE" "Create Delivery with missing fields returns 400"

# ============================================
# TEST 11: GET NON-EXISTENT DELIVERY
# ============================================
print_header "TEST 11: Get Non-Existent Delivery (Error Handling)"

GET_INVALID_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/00000000-0000-0000-0000-000000000000")

HTTP_CODE=$(echo "$GET_INVALID_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$GET_INVALID_RESPONSE" | sed '$d')

echo "Response: $RESPONSE_BODY"
check_status 404 "$HTTP_CODE" "Get Non-Existent Delivery returns 404"

# ============================================
# TEST 12: CREATE ANOTHER DELIVERY FOR UPDATE/DELETE TESTS
# ============================================
print_header "TEST 12: Create Another Delivery for Update/Delete Tests"

# First create another shop order
SETUP_ORDER2_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "http://localhost:3000/api/orders" \
  -H "$CONTENT_TYPE" \
  -d '{
    "shopCode": "TEST002",
    "shopName": "Test Shop 2",
    "orderDate": "2026-01-24",
    "scheduledDeliveryDate": "2026-01-26",
    "henQuantity": 30,
    "plannedWeight": 45.0,
    "status": "Ordered"
  }')

SHOP_ORDER_ID2=$(echo "$SETUP_ORDER2_RESPONSE" | sed '$d' | grep -oP '"orderID":"[0-9a-f-]+"' | grep -oP '[0-9a-f-]{36}' | head -1)

# Create delivery
CREATE2_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL" \
  -H "$CONTENT_TYPE" \
  -d "{
    \"vehicleId\": 2,
    \"driverId\": 1,
    \"shopOrderIds\": [\"$SHOP_ORDER_ID2\"]
  }")

HTTP_CODE=$(echo "$CREATE2_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$CREATE2_RESPONSE" | sed '$d')

check_status 201 "$HTTP_CODE" "Create Second Delivery"

DELIVERY_ID2=$(echo "$RESPONSE_BODY" | grep -oP '"id":"[0-9a-f-]+"' | grep -oP '[0-9a-f-]{36}' | head -1)
echo -e "${YELLOW}Created Second Delivery ID: $DELIVERY_ID2${NC}\n"

# ============================================
# TEST 13: UPDATE DELIVERY (PUT /:id)
# ============================================
print_header "TEST 13: Update Delivery (Planned Status Only)"

if [ -n "$DELIVERY_ID2" ]; then
    UPDATE_RESPONSE=$(curl -s -w "\n%{http_code}" -X PUT "$BASE_URL/$DELIVERY_ID2" \
      -H "$CONTENT_TYPE" \
      -d '{
        "vehicleId": 1,
        "driverId": 2
      }')
    
    HTTP_CODE=$(echo "$UPDATE_RESPONSE" | tail -n1)
    RESPONSE_BODY=$(echo "$UPDATE_RESPONSE" | sed '$d')
    
    echo "Response: $RESPONSE_BODY"
    check_status 200 "$HTTP_CODE" "Update Delivery"
    
    # Verify updates
    if echo "$RESPONSE_BODY" | grep -q '"vehicleId":1'; then
        print_result 0 "Vehicle ID updated"
    else
        print_result 1 "Vehicle ID not updated"
    fi
    
    if echo "$RESPONSE_BODY" | grep -q '"driverId":2'; then
        print_result 0 "Driver ID updated"
    else
        print_result 1 "Driver ID not updated"
    fi
else
    print_result 1 "Update Delivery - No DELIVERY_ID2 available"
fi

# ============================================
# TEST 14: DELETE DELIVERY (DELETE /:id)
# ============================================
print_header "TEST 14: Delete Delivery (Planned Status Only)"

if [ -n "$DELIVERY_ID2" ]; then
    DELETE_RESPONSE=$(curl -s -w "\n%{http_code}" -X DELETE "$BASE_URL/$DELIVERY_ID2")
    
    HTTP_CODE=$(echo "$DELETE_RESPONSE" | tail -n1)
    RESPONSE_BODY=$(echo "$DELETE_RESPONSE" | sed '$d')
    
    echo "Response: $RESPONSE_BODY"
    check_status 200 "$HTTP_CODE" "Delete Delivery"
    
    # Verify success message
    if echo "$RESPONSE_BODY" | grep -q "deleted successfully"; then
        print_result 0 "Delete success message correct"
    else
        print_result 1 "Delete success message incorrect"
    fi
    
    # Verify delivery was deleted
    sleep 1
    VERIFY_DELETE_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/$DELIVERY_ID2")
    VERIFY_HTTP_CODE=$(echo "$VERIFY_DELETE_RESPONSE" | tail -n1)
    
    if [ "$VERIFY_HTTP_CODE" -eq 404 ]; then
        print_result 0 "Delivery successfully deleted (verified with GET)"
    else
        print_result 1 "Delivery still exists after deletion"
    fi
else
    print_result 1 "Delete Delivery - No DELIVERY_ID2 available"
fi

# ============================================
# TEST 15: INVALID STATE TRANSITION
# ============================================
print_header "TEST 15: Invalid State Transition (Start Completed Delivery)"

if [ -n "$DELIVERY_ID" ]; then
    INVALID_TRANSITION_RESPONSE=$(curl -s -w "\n%{http_code}" -X PUT "$BASE_URL/$DELIVERY_ID/start" \
      -H "$CONTENT_TYPE")
    
    HTTP_CODE=$(echo "$INVALID_TRANSITION_RESPONSE" | tail -n1)
    RESPONSE_BODY=$(echo "$INVALID_TRANSITION_RESPONSE" | sed '$d')
    
    echo "Response: $RESPONSE_BODY"
    check_status 400 "$HTTP_CODE" "Invalid state transition returns 400"
else
    print_result 1 "Invalid State Transition - No DELIVERY_ID available"
fi

# ============================================
# TEST SUMMARY
# ============================================
print_header "TEST SUMMARY"

echo -e "Total Tests: ${BLUE}$TOTAL_TESTS${NC}"
echo -e "Passed: ${GREEN}$PASSED_TESTS${NC}"
echo -e "Failed: ${RED}$FAILED_TESTS${NC}"

if [ $FAILED_TESTS -eq 0 ]; then
    echo -e "\n${GREEN}All tests passed! ✓${NC}\n"
    exit 0
else
    echo -e "\n${RED}Some tests failed. Please review the output above.${NC}\n"
    exit 1
fi
