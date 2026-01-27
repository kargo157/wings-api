#!/bin/bash

# Poultry Orders API CRUD Test Script
# Tests CRUD operations and lifecycle management

BASE_URL="http://localhost:3000/api/poultry-orders"
FARMS_URL="http://localhost:3000/api/poultry-farms"
CONTENT_TYPE="Content-Type: application/json"

GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

TOTAL_TESTS=0
PASSED_TESTS=0
FAILED_TESTS=0

print_header() {
    echo -e "\n${BLUE}========================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}========================================${NC}\n"
}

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

check_status() {
    if [ "$2" -eq "$1" ]; then
        print_result 0 "$3 (Status: $2)"
    else
        print_result 1 "$3 (Expected: $1, Got: $2)"
    fi
}

ORDER_ID=""
FARM_ID=""

echo -e "${YELLOW}Starting Poultry Orders API CRUD Tests...${NC}\n"

# SETUP: Get or create a farm
print_header "SETUP: Get Poultry Farm"

FARMS_RESPONSE=$(curl -s -X GET "$FARMS_URL")
FARM_ID=$(echo "$FARMS_RESPONSE" | grep -oP '"id":\d+' | grep -oP '\d+' | head -1)

if [ -z "$FARM_ID" ]; then
    echo -e "${YELLOW}No farms found, creating one...${NC}"
    CREATE_FARM=$(curl -s -X POST "$FARMS_URL" \
      -H "$CONTENT_TYPE" \
      -d '{
        "code": "TESTFARM001",
        "name": "Test Farm",
        "status": "Active"
      }')
    FARM_ID=$(echo "$CREATE_FARM" | grep -oP '"id":\d+' | grep -oP '\d+' | head -1)
fi

echo -e "${GREEN}✓ Using Farm ID: $FARM_ID${NC}\n"

# TEST 1: CREATE POULTRY ORDER
print_header "TEST 1: CREATE Poultry Order"

CREATE_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL" \
  -H "$CONTENT_TYPE" \
  -d "{
    \"poultryFarmId\": $FARM_ID,
    \"poultryFarmName\": \"Test Farm\",
    \"vehicleId\": 1,
    \"birds\": 1000,
    \"totalWeight\": 1500.0,
    \"tentativePrice\": 100.0,
    \"billingPrice\": 100.0,
    \"status\": \"Created\"
  }")

HTTP_CODE=$(echo "$CREATE_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$CREATE_RESPONSE" | sed '$d')

check_status 201 "$HTTP_CODE" "Create Poultry Order"

ORDER_ID=$(echo "$RESPONSE_BODY" | grep -oP '"id":\d+' | grep -oP '\d+' | head -1)
echo -e "${YELLOW}Created Order ID: $ORDER_ID${NC}\n"

if echo "$RESPONSE_BODY" | grep -q '"success":true'; then
    print_result 0 "Response has success flag"
else
    print_result 1 "Response missing success flag"
fi

# TEST 2: GET ALL ORDERS
print_header "TEST 2: READ All Poultry Orders"

GET_ALL_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL")
HTTP_CODE=$(echo "$GET_ALL_RESPONSE" | tail -n1)

check_status 200 "$HTTP_CODE" "Get All Poultry Orders"

# TEST 3: GET ORDER BY ID
print_header "TEST 3: READ Poultry Order by ID"

if [ -n "$ORDER_ID" ]; then
    GET_BY_ID_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/$ORDER_ID")
    HTTP_CODE=$(echo "$GET_BY_ID_RESPONSE" | tail -n1)
    RESPONSE_BODY=$(echo "$GET_BY_ID_RESPONSE" | sed '$d')
    
    check_status 200 "$HTTP_CODE" "Get Poultry Order by ID"
    
    if echo "$RESPONSE_BODY" | grep -q "\"id\":$ORDER_ID"; then
        print_result 0 "Order ID matches"
    else
        print_result 1 "Order ID mismatch"
    fi
fi

# TEST 4: UPDATE ORDER
print_header "TEST 4: UPDATE Poultry Order"

if [ -n "$ORDER_ID" ]; then
    UPDATE_RESPONSE=$(curl -s -w "\n%{http_code}" -X PUT "$BASE_URL/$ORDER_ID" \
      -H "$CONTENT_TYPE" \
      -d '{
        "birds": 1100,
        "totalWeight": 1650.0
      }')
    
    HTTP_CODE=$(echo "$UPDATE_RESPONSE" | tail -n1)
    RESPONSE_BODY=$(echo "$UPDATE_RESPONSE" | sed '$d')
    
    check_status 200 "$HTTP_CODE" "Update Poultry Order"
    
    if echo "$RESPONSE_BODY" | grep -q '"birds":1100'; then
        print_result 0 "Birds count updated"
    else
        print_result 1 "Birds count not updated"
    fi
fi

# TEST 5: SCHEDULE PICKUP
print_header "TEST 5: Schedule Pickup"

if [ -n "$ORDER_ID" ]; then
    SCHEDULE_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/$ORDER_ID/schedule-pickup" \
      -H "$CONTENT_TYPE" \
      -d '{
        "pickupDate": "2026-01-25T10:00:00Z",
        "vehicleId": 1
      }')
    
    HTTP_CODE=$(echo "$SCHEDULE_RESPONSE" | tail -n1)
    RESPONSE_BODY=$(echo "$SCHEDULE_RESPONSE" | sed '$d')
    
    check_status 200 "$HTTP_CODE" "Schedule Pickup"
    
    if echo "$RESPONSE_BODY" | grep -q '"status":"Scheduled"'; then
        print_result 0 "Status changed to Scheduled"
    else
        print_result 1 "Status not changed to Scheduled"
    fi
fi

# TEST 6: START COLLECTION
print_header "TEST 6: Start Collection"

if [ -n "$ORDER_ID" ]; then
    START_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/$ORDER_ID/start-collection" \
      -H "$CONTENT_TYPE")
    
    HTTP_CODE=$(echo "$START_RESPONSE" | tail -n1)
    RESPONSE_BODY=$(echo "$START_RESPONSE" | sed '$d')
    
    check_status 200 "$HTTP_CODE" "Start Collection"
    
    if echo "$RESPONSE_BODY" | grep -q '"status":"In Transit"'; then
        print_result 0 "Status changed to In Transit"
    else
        print_result 1 "Status not changed to In Transit"
    fi
fi

# TEST 7: COMPLETE COLLECTION
print_header "TEST 7: Complete Collection"

if [ -n "$ORDER_ID" ]; then
    COMPLETE_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/$ORDER_ID/complete-collection" \
      -H "$CONTENT_TYPE" \
      -d '{
        "deliveredWeight": 1600.0
      }')
    
    HTTP_CODE=$(echo "$COMPLETE_RESPONSE" | tail -n1)
    RESPONSE_BODY=$(echo "$COMPLETE_RESPONSE" | sed '$d')
    
    check_status 200 "$HTTP_CODE" "Complete Collection"
    
    if echo "$RESPONSE_BODY" | grep -q '"status":"Delivered"'; then
        print_result 0 "Status changed to Delivered"
    else
        print_result 1 "Status not changed to Delivered"
    fi
fi

# TEST 8: GET DISTRIBUTION SUMMARY
print_header "TEST 8: Get Distribution Summary"

if [ -n "$ORDER_ID" ]; then
    SUMMARY_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/$ORDER_ID/distribution-summary")
    HTTP_CODE=$(echo "$SUMMARY_RESPONSE" | tail -n1)
    
    check_status 200 "$HTTP_CODE" "Get Distribution Summary"
fi

# TEST 9: DELETE ORDER
print_header "TEST 9: DELETE Poultry Order"

# Create a new order for deletion
DELETE_ORDER_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL" \
  -H "$CONTENT_TYPE" \
  -d "{
    \"poultryFarmId\": $FARM_ID,
    \"poultryFarmName\": \"Test Farm\",
    \"vehicleId\": 1,
    \"birds\": 500,
    \"totalWeight\": 750.0,
    \"tentativePrice\": 100.0,
    \"billingPrice\": 100.0,
    \"status\": \"Created\"
  }")

DELETE_ORDER_ID=$(echo "$DELETE_ORDER_RESPONSE" | sed '$d' | grep -oP '"id":\d+' | grep -oP '\d+' | head -1)

if [ -n "$DELETE_ORDER_ID" ]; then
    DELETE_RESPONSE=$(curl -s -w "\n%{http_code}" -X DELETE "$BASE_URL/$DELETE_ORDER_ID")
    HTTP_CODE=$(echo "$DELETE_RESPONSE" | tail -n1)
    
    check_status 200 "$HTTP_CODE" "Delete Poultry Order"
fi

# TEST 10: ERROR HANDLING
print_header "TEST 10: Error Handling"

GET_INVALID=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/999999")
HTTP_CODE=$(echo "$GET_INVALID" | tail -n1)
check_status 404 "$HTTP_CODE" "Get Non-existent Order returns 404"

# TEST SUMMARY
print_header "TEST SUMMARY"

echo -e "Total Tests: ${BLUE}$TOTAL_TESTS${NC}"
echo -e "Passed: ${GREEN}$PASSED_TESTS${NC}"
echo -e "Failed: ${RED}$FAILED_TESTS${NC}"

PASS_RATE=$((PASSED_TESTS * 100 / TOTAL_TESTS))
echo -e "Pass Rate: ${BLUE}${PASS_RATE}%${NC}\n"

[ $FAILED_TESTS -eq 0 ] && echo -e "${GREEN}All tests passed! ✓${NC}\n" || echo -e "${YELLOW}${PASSED_TESTS}/${TOTAL_TESTS} tests passed${NC}\n"
