#!/bin/bash

# Deliveries API CRUD Test Script
# Focused test for verifying all CRUD operations work correctly

BASE_URL="http://localhost:3000/api/deliveries"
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
DELIVERY_ID=""
SHOP_ORDER_ID=""
LINE_ITEM_ID=""

echo -e "${YELLOW}Starting Deliveries API CRUD Tests...${NC}"
echo -e "${YELLOW}Base URL: $BASE_URL${NC}\n"

# ============================================
# SETUP: Create shop orders for testing
# ============================================
print_header "SETUP: Create Shop Orders for Testing"

# Create first shop order
ORDER1_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$ORDERS_URL" \
  -H "$CONTENT_TYPE" \
  -d '{
    "shopCode": "CRUD001",
    "shopName": "CRUD Test Shop 1",
    "orderDate": "2026-01-24",
    "scheduledDeliveryDate": "2026-01-25",
    "henQuantity": 50,
    "plannedWeight": 75.0,
    "status": "Ordered"
  }')

ORDER1_HTTP_CODE=$(echo "$ORDER1_RESPONSE" | tail -n1)
if [ "$ORDER1_HTTP_CODE" -eq 201 ]; then
    SHOP_ORDER_ID=$(echo "$ORDER1_RESPONSE" | sed '$d' | grep -oP '"orderID":"[0-9a-f-]+"' | grep -oP '[0-9a-f-]{36}' | head -1)
    echo -e "${GREEN}✓ Created Shop Order 1: $SHOP_ORDER_ID${NC}"
else
    echo -e "${RED}✗ Failed to create shop order${NC}"
    exit 1
fi

# ============================================
# TEST 1: CREATE DELIVERY (POST /)
# ============================================
print_header "TEST 1: CREATE Delivery"

CREATE_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL" \
  -H "$CONTENT_TYPE" \
  -d "{
    \"vehicleId\": 1,
    \"driverId\": 1,
    \"shopOrderIds\": [\"$SHOP_ORDER_ID\"]
  }")

HTTP_CODE=$(echo "$CREATE_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$CREATE_RESPONSE" | sed '$d')

check_status 201 "$HTTP_CODE" "Create Delivery"

# Extract delivery ID
DELIVERY_ID=$(echo "$RESPONSE_BODY" | grep -oP '"id":"[0-9a-f-]+"' | grep -oP '[0-9a-f-]{36}' | head -1)
echo -e "${YELLOW}Created Delivery ID: $DELIVERY_ID${NC}"

# Verify response structure
if echo "$RESPONSE_BODY" | grep -q '"success":true'; then
    print_result 0 "Response has success flag"
else
    print_result 1 "Response missing success flag"
fi

if echo "$RESPONSE_BODY" | grep -q '"data":{'; then
    print_result 0 "Response has data object"
else
    print_result 1 "Response missing data object"
fi

if echo "$RESPONSE_BODY" | grep -q '"status":"Planned"'; then
    print_result 0 "Delivery created with Planned status"
else
    print_result 1 "Delivery not created with Planned status"
fi

if echo "$RESPONSE_BODY" | grep -q '"vehicleId":1'; then
    print_result 0 "Vehicle ID set correctly"
else
    print_result 1 "Vehicle ID not set"
fi

if echo "$RESPONSE_BODY" | grep -q '"driverId":1'; then
    print_result 0 "Driver ID set correctly"
else
    print_result 1 "Driver ID not set"
fi

if echo "$RESPONSE_BODY" | grep -q '"lineItems":\['; then
    print_result 0 "Line items created"
else
    print_result 1 "Line items not created"
fi

# ============================================
# TEST 2: READ ALL DELIVERIES (GET /)
# ============================================
print_header "TEST 2: READ All Deliveries"

GET_ALL_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL")

HTTP_CODE=$(echo "$GET_ALL_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$GET_ALL_RESPONSE" | sed '$d')

check_status 200 "$HTTP_CODE" "Get All Deliveries"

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

# Verify our created delivery is in the list
if [ -n "$DELIVERY_ID" ] && echo "$RESPONSE_BODY" | grep -q "\"id\":\"$DELIVERY_ID\""; then
    print_result 0 "Created delivery found in list"
else
    print_result 1 "Created delivery not found in list"
fi

# ============================================
# TEST 3: READ DELIVERY BY ID (GET /:id)
# ============================================
print_header "TEST 3: READ Delivery by ID"

if [ -n "$DELIVERY_ID" ]; then
    GET_BY_ID_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/$DELIVERY_ID")
    
    HTTP_CODE=$(echo "$GET_BY_ID_RESPONSE" | tail -n1)
    RESPONSE_BODY=$(echo "$GET_BY_ID_RESPONSE" | sed '$d')
    
    check_status 200 "$HTTP_CODE" "Get Delivery by ID"
    
    if echo "$RESPONSE_BODY" | grep -q "\"id\":\"$DELIVERY_ID\""; then
        print_result 0 "Delivery ID matches"
    else
        print_result 1 "Delivery ID mismatch"
    fi
    
    if echo "$RESPONSE_BODY" | grep -q '"lineItems":\['; then
        print_result 0 "Line items included"
    else
        print_result 1 "Line items not included"
    fi
    
    if echo "$RESPONSE_BODY" | grep -q '"vehicle":{'; then
        print_result 0 "Vehicle details included"
    else
        print_result 1 "Vehicle details not included"
    fi
    
    if echo "$RESPONSE_BODY" | grep -q '"driver":{'; then
        print_result 0 "Driver details included"
    else
        print_result 1 "Driver details not included"
    fi
    
    if echo "$RESPONSE_BODY" | grep -q '"summary":{'; then
        print_result 0 "Summary included"
    else
        print_result 1 "Summary not included"
    fi
else
    print_result 1 "Get Delivery by ID - No DELIVERY_ID available"
fi

# ============================================
# TEST 4: UPDATE DELIVERY (PUT /:id)
# ============================================
print_header "TEST 4: UPDATE Delivery"

if [ -n "$DELIVERY_ID" ]; then
    UPDATE_RESPONSE=$(curl -s -w "\n%{http_code}" -X PUT "$BASE_URL/$DELIVERY_ID" \
      -H "$CONTENT_TYPE" \
      -d '{
        "vehicleId": 2,
        "driverId": 2
      }')
    
    HTTP_CODE=$(echo "$UPDATE_RESPONSE" | tail -n1)
    RESPONSE_BODY=$(echo "$UPDATE_RESPONSE" | sed '$d')
    
    check_status 200 "$HTTP_CODE" "Update Delivery"
    
    if echo "$RESPONSE_BODY" | grep -q '"vehicleId":2'; then
        print_result 0 "Vehicle ID updated"
    else
        print_result 1 "Vehicle ID not updated"
    fi
    
    if echo "$RESPONSE_BODY" | grep -q '"driverId":2'; then
        print_result 0 "Driver ID updated"
    else
        print_result 1 "Driver ID not updated"
    fi
    
    if echo "$RESPONSE_BODY" | grep -q '"status":"Planned"'; then
        print_result 0 "Status remains Planned"
    else
        print_result 1 "Status changed unexpectedly"
    fi
else
    print_result 1 "Update Delivery - No DELIVERY_ID available"
fi

# ============================================
# TEST 5: START DELIVERY (Lifecycle Test)
# ============================================
print_header "TEST 5: Start Delivery (Lifecycle)"

if [ -n "$DELIVERY_ID" ]; then
    START_RESPONSE=$(curl -s -w "\n%{http_code}" -X PUT "$BASE_URL/$DELIVERY_ID/start" \
      -H "$CONTENT_TYPE")
    
    HTTP_CODE=$(echo "$START_RESPONSE" | tail -n1)
    RESPONSE_BODY=$(echo "$START_RESPONSE" | sed '$d')
    
    check_status 200 "$HTTP_CODE" "Start Delivery"
    
    if echo "$RESPONSE_BODY" | grep -q '"status":"Out For Delivery"'; then
        print_result 0 "Status changed to Out For Delivery"
    else
        print_result 1 "Status not changed correctly"
    fi
    
    if echo "$RESPONSE_BODY" | grep -q '"startedAt":"'; then
        print_result 0 "StartedAt timestamp set"
    else
        print_result 1 "StartedAt timestamp not set"
    fi
else
    print_result 1 "Start Delivery - No DELIVERY_ID available"
fi

# ============================================
# TEST 6: COMPLETE DELIVERY STOP
# ============================================
print_header "TEST 6: Complete Delivery Stop"

if [ -n "$DELIVERY_ID" ]; then
    # First, get the line item ID
    GET_DELIVERY=$(curl -s -X GET "$BASE_URL/$DELIVERY_ID")
    LINE_ITEM_ID=$(echo "$GET_DELIVERY" | grep -oP '"lineItems":\[\{[^}]*"id":\d+' | grep -oP '\d+' | head -1)
    
    if [ -n "$LINE_ITEM_ID" ]; then
        echo -e "${YELLOW}Line Item ID: $LINE_ITEM_ID${NC}"
        
        COMPLETE_STOP_RESPONSE=$(curl -s -w "\n%{http_code}" -X PUT "$BASE_URL/$DELIVERY_ID/complete-stop/$LINE_ITEM_ID" \
          -H "$CONTENT_TYPE" \
          -d '{
            "actualHenCount": 48,
            "actualWeight": 72.0
          }')
        
        HTTP_CODE=$(echo "$COMPLETE_STOP_RESPONSE" | tail -n1)
        RESPONSE_BODY=$(echo "$COMPLETE_STOP_RESPONSE" | sed '$d')
        
        check_status 200 "$HTTP_CODE" "Complete Delivery Stop"
        
        if echo "$RESPONSE_BODY" | grep -q '"actualHenCount":48'; then
            print_result 0 "Actual hen count recorded"
        else
            print_result 1 "Actual hen count not recorded"
        fi
        
        if echo "$RESPONSE_BODY" | grep -q '"actualWeight":"72'; then
            print_result 0 "Actual weight recorded"
        else
            print_result 1 "Actual weight not recorded"
        fi
        
        if echo "$RESPONSE_BODY" | grep -q '"status":"Delivered"'; then
            print_result 0 "Line item status updated to Delivered"
        else
            print_result 1 "Line item status not updated"
        fi
    else
        print_result 1 "Complete Delivery Stop - Could not extract LINE_ITEM_ID"
    fi
else
    print_result 1 "Complete Delivery Stop - No DELIVERY_ID available"
fi

# ============================================
# TEST 7: COMPLETE DELIVERY
# ============================================
print_header "TEST 7: Complete Delivery"

if [ -n "$DELIVERY_ID" ]; then
    COMPLETE_RESPONSE=$(curl -s -w "\n%{http_code}" -X PUT "$BASE_URL/$DELIVERY_ID/complete" \
      -H "$CONTENT_TYPE")
    
    HTTP_CODE=$(echo "$COMPLETE_RESPONSE" | tail -n1)
    RESPONSE_BODY=$(echo "$COMPLETE_RESPONSE" | sed '$d')
    
    check_status 200 "$HTTP_CODE" "Complete Delivery"
    
    if echo "$RESPONSE_BODY" | grep -q '"status":"Completed"'; then
        print_result 0 "Status changed to Completed"
    else
        print_result 1 "Status not changed to Completed"
    fi
    
    if echo "$RESPONSE_BODY" | grep -q '"completedAt":"'; then
        print_result 0 "CompletedAt timestamp set"
    else
        print_result 1 "CompletedAt timestamp not set"
    fi
else
    print_result 1 "Complete Delivery - No DELIVERY_ID available"
fi

# ============================================
# TEST 8: RECORD PAYMENT
# ============================================
print_header "TEST 8: Record Payment"

if [ -n "$DELIVERY_ID" ]; then
    PAYMENT_RESPONSE=$(curl -s -w "\n%{http_code}" -X PUT "$BASE_URL/$DELIVERY_ID/record-payment" \
      -H "$CONTENT_TYPE" \
      -d '{
        "amountReceived": 5000.00,
        "paymentMethod": "Cash"
      }')
    
    HTTP_CODE=$(echo "$PAYMENT_RESPONSE" | tail -n1)
    RESPONSE_BODY=$(echo "$PAYMENT_RESPONSE" | sed '$d')
    
    check_status 200 "$HTTP_CODE" "Record Payment"
    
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
else
    print_result 1 "Record Payment - No DELIVERY_ID available"
fi

# ============================================
# TEST 9: GET DELIVERY SUMMARY
# ============================================
print_header "TEST 9: Get Delivery Summary"

if [ -n "$DELIVERY_ID" ]; then
    SUMMARY_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/$DELIVERY_ID/summary")
    
    HTTP_CODE=$(echo "$SUMMARY_RESPONSE" | tail -n1)
    RESPONSE_BODY=$(echo "$SUMMARY_RESPONSE" | sed '$d')
    
    check_status 200 "$HTTP_CODE" "Get Delivery Summary"
    
    if echo "$RESPONSE_BODY" | grep -q '"summary":{'; then
        print_result 0 "Summary object present"
    else
        print_result 1 "Summary object missing"
    fi
else
    print_result 1 "Get Delivery Summary - No DELIVERY_ID available"
fi

# ============================================
# TEST 10: ERROR HANDLING - Non-existent Delivery
# ============================================
print_header "TEST 10: Error Handling - Non-existent Delivery"

GET_INVALID_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/00000000-0000-0000-0000-000000000000")

HTTP_CODE=$(echo "$GET_INVALID_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$GET_INVALID_RESPONSE" | sed '$d')

check_status 404 "$HTTP_CODE" "Get Non-existent Delivery returns 404"

if echo "$RESPONSE_BODY" | grep -q "Delivery not found"; then
    print_result 0 "Error message is correct"
else
    print_result 1 "Error message incorrect"
fi

# ============================================
# TEST 11: ERROR HANDLING - Missing Required Fields
# ============================================
print_header "TEST 11: Error Handling - Missing Required Fields"

INVALID_CREATE_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL" \
  -H "$CONTENT_TYPE" \
  -d '{
    "vehicleId": 1
  }')

HTTP_CODE=$(echo "$INVALID_CREATE_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$INVALID_CREATE_RESPONSE" | sed '$d')

check_status 400 "$HTTP_CODE" "Create with missing fields returns 400"

# ============================================
# TEST 12: DELETE DELIVERY (Cannot delete completed)
# ============================================
print_header "TEST 12: DELETE Delivery (Create new one first)"

# Create a new delivery for deletion test
ORDER2_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$ORDERS_URL" \
  -H "$CONTENT_TYPE" \
  -d '{
    "shopCode": "CRUD002",
    "shopName": "CRUD Test Shop 2",
    "orderDate": "2026-01-24",
    "scheduledDeliveryDate": "2026-01-25",
    "henQuantity": 30,
    "plannedWeight": 45.0,
    "status": "Ordered"
  }')

SHOP_ORDER_ID2=$(echo "$ORDER2_RESPONSE" | sed '$d' | grep -oP '"orderID":"[0-9a-f-]+"' | grep -oP '[0-9a-f-]{36}' | head -1)

CREATE2_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL" \
  -H "$CONTENT_TYPE" \
  -d "{
    \"vehicleId\": 1,
    \"driverId\": 1,
    \"shopOrderIds\": [\"$SHOP_ORDER_ID2\"]
  }")

DELIVERY_ID2=$(echo "$CREATE2_RESPONSE" | sed '$d' | grep -oP '"id":"[0-9a-f-]+"' | grep -oP '[0-9a-f-]{36}' | head -1)

if [ -n "$DELIVERY_ID2" ]; then
    echo -e "${YELLOW}Created Delivery for deletion: $DELIVERY_ID2${NC}"
    
    DELETE_RESPONSE=$(curl -s -w "\n%{http_code}" -X DELETE "$BASE_URL/$DELIVERY_ID2")
    
    HTTP_CODE=$(echo "$DELETE_RESPONSE" | tail -n1)
    RESPONSE_BODY=$(echo "$DELETE_RESPONSE" | sed '$d')
    
    check_status 200 "$HTTP_CODE" "Delete Delivery"
    
    if echo "$RESPONSE_BODY" | grep -q "deleted successfully"; then
        print_result 0 "Delete success message correct"
    else
        print_result 1 "Delete success message incorrect"
    fi
    
    # Verify deletion
    sleep 1
    VERIFY_DELETE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/$DELIVERY_ID2")
    VERIFY_HTTP_CODE=$(echo "$VERIFY_DELETE" | tail -n1)
    
    if [ "$VERIFY_HTTP_CODE" -eq 404 ]; then
        print_result 0 "Delivery successfully deleted (verified)"
    else
        print_result 1 "Delivery still exists after deletion"
    fi
else
    print_result 1 "Delete Delivery - Could not create delivery for deletion"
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
