#!/bin/bash

# Hen Types API CRUD Test Script

BASE_URL="http://localhost:3000/api/hen-types"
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

HEN_TYPE_ID=""

echo -e "${YELLOW}Starting Hen Types API CRUD Tests...${NC}\n"

print_header "TEST 1: CREATE Hen Type"

CREATE_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL" \
  -H "$CONTENT_TYPE" \
  -d '{
    "code": "TEST-HEN",
    "name": "Test Hen Type",
    "description": "Test hen type for testing",
    "averageWeight": 1.5,
    "status": "Active"
  }')

HTTP_CODE=$(echo "$CREATE_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$CREATE_RESPONSE" | sed '$d')

check_status 201 "$HTTP_CODE" "Create Hen Type"

HEN_TYPE_ID=$(echo "$RESPONSE_BODY" | grep -oP '"id":\d+' | grep -oP '\d+' | head -1)
echo -e "${YELLOW}Created Hen Type ID: $HEN_TYPE_ID${NC}\n"

print_header "TEST 2: READ All Hen Types"

GET_ALL_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL")
HTTP_CODE=$(echo "$GET_ALL_RESPONSE" | tail -n1)

check_status 200 "$HTTP_CODE" "Get All Hen Types"

print_header "TEST 3: READ Hen Type by ID"

if [ -n "$HEN_TYPE_ID" ]; then
    GET_BY_ID_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/$HEN_TYPE_ID")
    HTTP_CODE=$(echo "$GET_BY_ID_RESPONSE" | tail -n1)
    
    check_status 200 "$HTTP_CODE" "Get Hen Type by ID"
fi

print_header "TEST 4: UPDATE Hen Type"

if [ -n "$HEN_TYPE_ID" ]; then
    UPDATE_RESPONSE=$(curl -s -w "\n%{http_code}" -X PUT "$BASE_URL/$HEN_TYPE_ID" \
      -H "$CONTENT_TYPE" \
      -d '{
        "name": "Updated Hen Type",
        "averageWeight": 1.8
      }')
    
    HTTP_CODE=$(echo "$UPDATE_RESPONSE" | tail -n1)
    check_status 200 "$HTTP_CODE" "Update Hen Type"
fi

print_header "TEST 5: DELETE Hen Type"

if [ -n "$HEN_TYPE_ID" ]; then
    DELETE_RESPONSE=$(curl -s -w "\n%{http_code}" -X DELETE "$BASE_URL/$HEN_TYPE_ID")
    HTTP_CODE=$(echo "$DELETE_RESPONSE" | tail -n1)
    
    check_status 200 "$HTTP_CODE" "Delete Hen Type"
fi

print_header "TEST SUMMARY"

echo -e "Total Tests: ${BLUE}$TOTAL_TESTS${NC}"
echo -e "Passed: ${GREEN}$PASSED_TESTS${NC}"
echo -e "Failed: ${RED}$FAILED_TESTS${NC}"

PASS_RATE=$((PASSED_TESTS * 100 / TOTAL_TESTS))
echo -e "Pass Rate: ${BLUE}${PASS_RATE}%${NC}\n"

[ $FAILED_TESTS -eq 0 ] && echo -e "${GREEN}All tests passed! ✓${NC}\n" || echo -e "${YELLOW}${PASSED_TESTS}/${TOTAL_TESTS} tests passed${NC}\n"
