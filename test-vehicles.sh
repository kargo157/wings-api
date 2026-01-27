#!/bin/bash

# Vehicles API CRUD Test Script

BASE_URL="http://localhost:3000/api/vehicles"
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

VEHICLE_ID=""

echo -e "${YELLOW}Starting Vehicles API CRUD Tests...${NC}\n"

print_header "TEST 1: CREATE Vehicle"

CREATE_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL" \
  -H "$CONTENT_TYPE" \
  -d '{
    "registrationNumber": "TEST-123",
    "vehicleType": "truck",
    "make": "Tata",
    "model": "407",
    "year": 2023,
    "henCapacity": 1000,
    "status": "Active"
  }')

HTTP_CODE=$(echo "$CREATE_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$CREATE_RESPONSE" | sed '$d')

check_status 201 "$HTTP_CODE" "Create Vehicle"

VEHICLE_ID=$(echo "$RESPONSE_BODY" | grep -oP '"id":\d+' | grep -oP '\d+' | head -1)
echo -e "${YELLOW}Created Vehicle ID: $VEHICLE_ID${NC}\n"

print_header "TEST 2: READ All Vehicles"

GET_ALL_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL")
HTTP_CODE=$(echo "$GET_ALL_RESPONSE" | tail -n1)

check_status 200 "$HTTP_CODE" "Get All Vehicles"

print_header "TEST 3: READ Vehicle by ID"

if [ -n "$VEHICLE_ID" ]; then
    GET_BY_ID_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/$VEHICLE_ID")
    HTTP_CODE=$(echo "$GET_BY_ID_RESPONSE" | tail -n1)
    
    check_status 200 "$HTTP_CODE" "Get Vehicle by ID"
fi

print_header "TEST 4: UPDATE Vehicle"

if [ -n "$VEHICLE_ID" ]; then
    UPDATE_RESPONSE=$(curl -s -w "\n%{http_code}" -X PUT "$BASE_URL/$VEHICLE_ID" \
      -H "$CONTENT_TYPE" \
      -d '{
        "henCapacity": 1200,
        "status": "Active"
      }')
    
    HTTP_CODE=$(echo "$UPDATE_RESPONSE" | tail -n1)
    check_status 200 "$HTTP_CODE" "Update Vehicle"
fi

print_header "TEST 5: DELETE Vehicle"

if [ -n "$VEHICLE_ID" ]; then
    DELETE_RESPONSE=$(curl -s -w "\n%{http_code}" -X DELETE "$BASE_URL/$VEHICLE_ID")
    HTTP_CODE=$(echo "$DELETE_RESPONSE" | tail -n1)
    
    check_status 200 "$HTTP_CODE" "Delete Vehicle"
fi

print_header "TEST SUMMARY"

echo -e "Total Tests: ${BLUE}$TOTAL_TESTS${NC}"
echo -e "Passed: ${GREEN}$PASSED_TESTS${NC}"
echo -e "Failed: ${RED}$FAILED_TESTS${NC}"

PASS_RATE=$((PASSED_TESTS * 100 / TOTAL_TESTS))
echo -e "Pass Rate: ${BLUE}${PASS_RATE}%${NC}\n"

[ $FAILED_TESTS -eq 0 ] && echo -e "${GREEN}All tests passed! ✓${NC}\n" || echo -e "${YELLOW}${PASSED_TESTS}/${TOTAL_TESTS} tests passed${NC}\n"
