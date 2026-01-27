#!/bin/bash

# Shop Orders API Test Script
# This script tests all CRUD operations for Shop Orders endpoints

BASE_URL="http://localhost:3000/api/orders"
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
ORDER_ID=""
SHOP_ID=""

echo -e "${YELLOW}Starting Shop Orders API Tests...${NC}"
echo -e "${YELLOW}Base URL: $BASE_URL${NC}\n"

# ============================================
# TEST 1: CREATE ORDER (POST /)
# ============================================
print_header "TEST 1: Create Shop Order"

CREATE_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL" \
  -H "$CONTENT_TYPE" \
  -d '{
    "shopCode": "SH001",
    "shopName": "Test Shop",
    "orderDate": "2026-01-24",
    "scheduledDeliveryDate": "2026-01-25",
    "henQuantity": 100,
    "plannedWeight": 150.5,
    "status": "Ordered",
    "orderDetails": [
      {
        "itemName": "Hen",
        "quantity": 100,
        "weight": 150.5
      }
    ]
  }')

HTTP_CODE=$(echo "$CREATE_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$CREATE_RESPONSE" | sed '$d')

echo "Response: $RESPONSE_BODY"
check_status 201 "$HTTP_CODE" "Create Order"

# Extract order ID from response (UUID format)
ORDER_ID=$(echo "$RESPONSE_BODY" | grep -oP '"orderID":"[0-9a-f-]+"' | grep -oP '[0-9a-f-]{36}' | head -1)
echo -e "${YELLOW}Created Order ID: $ORDER_ID${NC}\n"

# ============================================
# TEST 2: GET ALL ORDERS (GET /)
# ============================================
print_header "TEST 2: Get All Orders"

GET_ALL_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL")

HTTP_CODE=$(echo "$GET_ALL_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$GET_ALL_RESPONSE" | sed '$d')

echo "Response: $RESPONSE_BODY"
check_status 200 "$HTTP_CODE" "Get All Orders"

# Check if response contains data array
if echo "$RESPONSE_BODY" | grep -q '"data":\['; then
    print_result 0 "Response contains data array"
else
    print_result 1 "Response missing data array"
fi

# ============================================
# TEST 3: GET ORDER BY ID (GET /:id)
# ============================================
print_header "TEST 3: Get Order by ID"

if [ -n "$ORDER_ID" ]; then
    GET_BY_ID_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/$ORDER_ID")
    
    HTTP_CODE=$(echo "$GET_BY_ID_RESPONSE" | tail -n1)
    RESPONSE_BODY=$(echo "$GET_BY_ID_RESPONSE" | sed '$d')
    
    echo "Response: $RESPONSE_BODY"
    check_status 200 "$HTTP_CODE" "Get Order by ID"
    
    # Verify order ID matches
    if echo "$RESPONSE_BODY" | grep -q "\"orderID\":\"$ORDER_ID\""; then
        print_result 0 "Order ID matches in response"
    else
        print_result 1 "Order ID mismatch in response"
    fi
else
    print_result 1 "Get Order by ID - No ORDER_ID available"
fi

# ============================================
# TEST 4: UPDATE ORDER (PUT /:id)
# ============================================
print_header "TEST 4: Update Order"

if [ -n "$ORDER_ID" ]; then
    UPDATE_RESPONSE=$(curl -s -w "\n%{http_code}" -X PUT "$BASE_URL/$ORDER_ID" \
      -H "$CONTENT_TYPE" \
      -d '{
        "henQuantity": 120,
        "plannedWeight": 180.0,
        "status": "Out For Delivery"
      }')
    
    HTTP_CODE=$(echo "$UPDATE_RESPONSE" | tail -n1)
    RESPONSE_BODY=$(echo "$UPDATE_RESPONSE" | sed '$d')
    
    echo "Response: $RESPONSE_BODY"
    check_status 200 "$HTTP_CODE" "Update Order"
    
    # Verify updated values
    if echo "$RESPONSE_BODY" | grep -q '"henQuantity":120'; then
        print_result 0 "henQuantity updated correctly"
    else
        print_result 1 "henQuantity not updated"
    fi
    
    if echo "$RESPONSE_BODY" | grep -q '"status":"Out For Delivery"'; then
        print_result 0 "Status updated correctly"
    else
        print_result 1 "Status not updated"
    fi
else
    print_result 1 "Update Order - No ORDER_ID available"
fi

# ============================================
# TEST 5: ADD DELIVERY DATA (POST /:id/delivery)
# ============================================
print_header "TEST 5: Add Delivery Data"

if [ -n "$ORDER_ID" ]; then
    ADD_DELIVERY_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/$ORDER_ID/delivery" \
      -H "$CONTENT_TYPE" \
      -d '{
        "vehicleId": 1,
        "driverId": 1,
        "status": "Planned",
        "plannedDate": "2026-01-25"
      }')
    
    HTTP_CODE=$(echo "$ADD_DELIVERY_RESPONSE" | tail -n1)
    RESPONSE_BODY=$(echo "$ADD_DELIVERY_RESPONSE" | sed '$d')
    
    echo "Response: $RESPONSE_BODY"
    check_status 200 "$HTTP_CODE" "Add Delivery Data"
else
    print_result 1 "Add Delivery Data - No ORDER_ID available"
fi

# ============================================
# TEST 6: GET DELIVERY DATA (GET /:id/delivery)
# ============================================
print_header "TEST 6: Get Delivery Data"

if [ -n "$ORDER_ID" ]; then
    GET_DELIVERY_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/$ORDER_ID/delivery")
    
    HTTP_CODE=$(echo "$GET_DELIVERY_RESPONSE" | tail -n1)
    RESPONSE_BODY=$(echo "$GET_DELIVERY_RESPONSE" | sed '$d')
    
    echo "Response: $RESPONSE_BODY"
    check_status 200 "$HTTP_CODE" "Get Delivery Data"
    
    # Check if delivery data exists
    if echo "$RESPONSE_BODY" | grep -q '"data":{' || echo "$RESPONSE_BODY" | grep -q '"data":null'; then
        print_result 0 "Delivery data response valid"
    else
        print_result 1 "Invalid delivery data response"
    fi
else
    print_result 1 "Get Delivery Data - No ORDER_ID available"
fi

# ============================================
# TEST 7: CONFIRM DELIVERY (POST /:id/confirm-delivery)
# ============================================
print_header "TEST 7: Confirm Delivery"

if [ -n "$ORDER_ID" ]; then
    CONFIRM_DELIVERY_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/$ORDER_ID/confirm-delivery" \
      -H "$CONTENT_TYPE" \
      -d '{
        "deliveredWeight": 140.0,
        "deliveredQuantity": 95,
        "handledByUserId": 1
      }')
    
    HTTP_CODE=$(echo "$CONFIRM_DELIVERY_RESPONSE" | tail -n1)
    RESPONSE_BODY=$(echo "$CONFIRM_DELIVERY_RESPONSE" | sed '$d')
    
    echo "Response: $RESPONSE_BODY"
    check_status 200 "$HTTP_CODE" "Confirm Delivery"
    
    # Verify delivery was confirmed
    if echo "$RESPONSE_BODY" | grep -q '"status":"Delivered"'; then
        print_result 0 "Order status updated to Delivered"
    else
        print_result 1 "Order status not updated to Delivered"
    fi
    
    if echo "$RESPONSE_BODY" | grep -q '"deliveredWeight":"140'; then
        print_result 0 "Delivered weight recorded correctly"
    else
        print_result 1 "Delivered weight not recorded"
    fi
else
    print_result 1 "Confirm Delivery - No ORDER_ID available"
fi

# ============================================
# TEST 8: GET AGGREGATION REPORT (GET /report/aggregation)
# ============================================
print_header "TEST 8: Get Aggregation Report"

AGGREGATION_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/report/aggregation")

HTTP_CODE=$(echo "$AGGREGATION_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$AGGREGATION_RESPONSE" | sed '$d')

echo "Response: $RESPONSE_BODY"
check_status 200 "$HTTP_CODE" "Get Aggregation Report"

# Check if response contains expected fields
if echo "$RESPONSE_BODY" | grep -q '"demandSummary"'; then
    print_result 0 "Response contains demandSummary"
else
    print_result 1 "Response missing demandSummary"
fi

if echo "$RESPONSE_BODY" | grep -q '"supplyComparison"'; then
    print_result 0 "Response contains supplyComparison"
else
    print_result 1 "Response missing supplyComparison"
fi

# ============================================
# TEST 9: GET NON-EXISTENT ORDER (GET /:id)
# ============================================
print_header "TEST 9: Get Non-Existent Order (Error Handling)"

# Use a valid UUID format that doesn't exist
GET_INVALID_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/00000000-0000-0000-0000-000000000000")

HTTP_CODE=$(echo "$GET_INVALID_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$GET_INVALID_RESPONSE" | sed '$d')

echo "Response: $RESPONSE_BODY"
check_status 404 "$HTTP_CODE" "Get Non-Existent Order returns 404"

# ============================================
# TEST 10: CREATE ORDER WITH MISSING FIELDS
# ============================================
print_header "TEST 10: Create Order with Missing Required Fields"

INVALID_CREATE_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL" \
  -H "$CONTENT_TYPE" \
  -d '{
    "shopCode": "SH002"
  }')

HTTP_CODE=$(echo "$INVALID_CREATE_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$INVALID_CREATE_RESPONSE" | sed '$d')

echo "Response: $RESPONSE_BODY"
check_status 400 "$HTTP_CODE" "Create Order with missing fields returns 400"

# ============================================
# TEST 11: DELETE ORDER (DELETE /:id)
# ============================================
print_header "TEST 11: Delete Order"

if [ -n "$ORDER_ID" ]; then
    DELETE_RESPONSE=$(curl -s -w "\n%{http_code}" -X DELETE "$BASE_URL/$ORDER_ID")
    
    HTTP_CODE=$(echo "$DELETE_RESPONSE" | tail -n1)
    RESPONSE_BODY=$(echo "$DELETE_RESPONSE" | sed '$d')
    
    echo "Response: $RESPONSE_BODY"
    check_status 200 "$HTTP_CODE" "Delete Order"
    
    # Verify order was deleted by trying to get it
    sleep 1
    VERIFY_DELETE_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/$ORDER_ID")
    VERIFY_HTTP_CODE=$(echo "$VERIFY_DELETE_RESPONSE" | tail -n1)
    
    if [ "$VERIFY_HTTP_CODE" -eq 404 ]; then
        print_result 0 "Order successfully deleted (verified with GET)"
    else
        print_result 1 "Order still exists after deletion"
    fi
else
    print_result 1 "Delete Order - No ORDER_ID available"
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
