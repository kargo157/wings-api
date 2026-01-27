#!/bin/bash

# Users API CRUD Test Script
# Tests all CRUD operations for Users endpoints

BASE_URL="http://localhost:3000/api/users"
CONTENT_TYPE="Content-Type: application/json"

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Test counter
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

USER_ID=""

echo -e "${YELLOW}Starting Users API CRUD Tests...${NC}"
echo -e "${YELLOW}Base URL: $BASE_URL${NC}\n"

# TEST 1: CREATE USER
print_header "TEST 1: CREATE User"

CREATE_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL" \
  -H "$CONTENT_TYPE" \
  -d '{
    "username": "testuser",
    "firstName": "Test",
    "lastName": "User",
    "email": "testuser@test.com",
    "password": "Test123!",
    "phone": "1234567890",
    "role": "driver",
    "status": "Active"
  }')

HTTP_CODE=$(echo "$CREATE_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$CREATE_RESPONSE" | sed '$d')

check_status 201 "$HTTP_CODE" "Create User"

USER_ID=$(echo "$RESPONSE_BODY" | grep -oP '"id":\d+' | grep -oP '\d+' | head -1)
echo -e "${YELLOW}Created User ID: $USER_ID${NC}\n"

if echo "$RESPONSE_BODY" | grep -q '"success":true'; then
    print_result 0 "Response has success flag"
else
    print_result 1 "Response missing success flag"
fi

# TEST 2: GET ALL USERS
print_header "TEST 2: READ All Users"

GET_ALL_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL")

HTTP_CODE=$(echo "$GET_ALL_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$GET_ALL_RESPONSE" | sed '$d')

check_status 200 "$HTTP_CODE" "Get All Users"

if echo "$RESPONSE_BODY" | grep -q '"count":'; then
    print_result 0 "Response has count field"
else
    print_result 1 "Response missing count field"
fi

# TEST 3: GET USER BY ID
print_header "TEST 3: READ User by ID"

if [ -n "$USER_ID" ]; then
    GET_BY_ID_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/$USER_ID")
    
    HTTP_CODE=$(echo "$GET_BY_ID_RESPONSE" | tail -n1)
    RESPONSE_BODY=$(echo "$GET_BY_ID_RESPONSE" | sed '$d')
    
    check_status 200 "$HTTP_CODE" "Get User by ID"
    
    if echo "$RESPONSE_BODY" | grep -q "\"id\":$USER_ID"; then
        print_result 0 "User ID matches"
    else
        print_result 1 "User ID mismatch"
    fi
else
    print_result 1 "Get User by ID - No USER_ID available"
fi

# TEST 4: UPDATE USER
print_header "TEST 4: UPDATE User"

if [ -n "$USER_ID" ]; then
    UPDATE_RESPONSE=$(curl -s -w "\n%{http_code}" -X PUT "$BASE_URL/$USER_ID" \
      -H "$CONTENT_TYPE" \
      -d '{
        "firstName": "Updated",
        "lastName": "Name",
        "phone": "9876543210"
      }')
    
    HTTP_CODE=$(echo "$UPDATE_RESPONSE" | tail -n1)
    RESPONSE_BODY=$(echo "$UPDATE_RESPONSE" | sed '$d')
    
    check_status 200 "$HTTP_CODE" "Update User"
    
    if echo "$RESPONSE_BODY" | grep -q '"firstName":"Updated"'; then
        print_result 0 "First name updated"
    else
        print_result 1 "First name not updated"
    fi
else
    print_result 1 "Update User - No USER_ID available"
fi

# TEST 5: DELETE USER
print_header "TEST 5: DELETE User"

if [ -n "$USER_ID" ]; then
    DELETE_RESPONSE=$(curl -s -w "\n%{http_code}" -X DELETE "$BASE_URL/$USER_ID")
    
    HTTP_CODE=$(echo "$DELETE_RESPONSE" | tail -n1)
    
    check_status 200 "$HTTP_CODE" "Delete User"
    
    # Verify deletion
    sleep 1
    VERIFY_DELETE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/$USER_ID")
    VERIFY_HTTP_CODE=$(echo "$VERIFY_DELETE" | tail -n1)
    
    if [ "$VERIFY_HTTP_CODE" -eq 404 ]; then
        print_result 0 "User successfully deleted (verified)"
    else
        print_result 1 "User still exists after deletion"
    fi
else
    print_result 1 "Delete User - No USER_ID available"
fi

# TEST 6: ERROR HANDLING
print_header "TEST 6: Error Handling"

GET_INVALID=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/999999")
HTTP_CODE=$(echo "$GET_INVALID" | tail -n1)
check_status 404 "$HTTP_CODE" "Get Non-existent User returns 404"

# TEST SUMMARY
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
