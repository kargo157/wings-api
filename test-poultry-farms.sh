#!/bin/bash

# Poultry Farms API Test Script
# This script tests all CRUD operations for Poultry Farms endpoints

BASE_URL="http://localhost:3000/api/poultry-farms"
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
FARM_ID=""

echo -e "${YELLOW}Starting Poultry Farms API Tests...${NC}"
echo -e "${YELLOW}Base URL: $BASE_URL${NC}\n"

# ============================================
# TEST 1: CREATE POULTRY FARM (POST /)
# ============================================
print_header "TEST 1: Create Poultry Farm"

CREATE_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL" \
  -H "$CONTENT_TYPE" \
  -d '{
    "code": "PF001",
    "name": "Test Poultry Farm",
    "location": "Test Location, City",
    "owner": "John Doe",
    "pointOfContactName": "Jane Smith",
    "pointOfContactPhone": "+1234567890",
    "phone": "+0987654321",
    "status": "Active"
  }')

HTTP_CODE=$(echo "$CREATE_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$CREATE_RESPONSE" | sed '$d')

echo "Response: $RESPONSE_BODY"
check_status 201 "$HTTP_CODE" "Create Poultry Farm"

# Extract farm ID from response
FARM_ID=$(echo "$RESPONSE_BODY" | grep -oP '"id":\d+' | grep -oP '\d+' | head -1)
echo -e "${YELLOW}Created Farm ID: $FARM_ID${NC}\n"

# Verify required fields in response
if echo "$RESPONSE_BODY" | grep -q '"code":"PF001"'; then
    print_result 0 "Farm code set correctly"
else
    print_result 1 "Farm code not set correctly"
fi

if echo "$RESPONSE_BODY" | grep -q '"name":"Test Poultry Farm"'; then
    print_result 0 "Farm name set correctly"
else
    print_result 1 "Farm name not set correctly"
fi

if echo "$RESPONSE_BODY" | grep -q '"status":"Active"'; then
    print_result 0 "Farm status set correctly"
else
    print_result 1 "Farm status not set correctly"
fi

# ============================================
# TEST 2: GET ALL POULTRY FARMS (GET /)
# ============================================
print_header "TEST 2: Get All Poultry Farms"

GET_ALL_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL")

HTTP_CODE=$(echo "$GET_ALL_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$GET_ALL_RESPONSE" | sed '$d')

echo "Response: $RESPONSE_BODY"
check_status 200 "$HTTP_CODE" "Get All Poultry Farms"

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
# TEST 3: GET POULTRY FARM BY ID (GET /:id)
# ============================================
print_header "TEST 3: Get Poultry Farm by ID"

if [ -n "$FARM_ID" ]; then
    GET_BY_ID_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/$FARM_ID")
    
    HTTP_CODE=$(echo "$GET_BY_ID_RESPONSE" | tail -n1)
    RESPONSE_BODY=$(echo "$GET_BY_ID_RESPONSE" | sed '$d')
    
    echo "Response: $RESPONSE_BODY"
    check_status 200 "$HTTP_CODE" "Get Poultry Farm by ID"
    
    # Verify farm ID matches
    if echo "$RESPONSE_BODY" | grep -q "\"id\":$FARM_ID"; then
        print_result 0 "Farm ID matches in response"
    else
        print_result 1 "Farm ID mismatch in response"
    fi
    
    # Verify farm code
    if echo "$RESPONSE_BODY" | grep -q '"code":"PF001"'; then
        print_result 0 "Farm code matches in response"
    else
        print_result 1 "Farm code mismatch in response"
    fi
else
    print_result 1 "Get Poultry Farm by ID - No FARM_ID available"
fi

# ============================================
# TEST 4: UPDATE POULTRY FARM (PUT /:id)
# ============================================
print_header "TEST 4: Update Poultry Farm"

if [ -n "$FARM_ID" ]; then
    UPDATE_RESPONSE=$(curl -s -w "\n%{http_code}" -X PUT "$BASE_URL/$FARM_ID" \
      -H "$CONTENT_TYPE" \
      -d '{
        "name": "Updated Poultry Farm",
        "location": "Updated Location, New City",
        "owner": "Jane Doe",
        "status": "Active"
      }')
    
    HTTP_CODE=$(echo "$UPDATE_RESPONSE" | tail -n1)
    RESPONSE_BODY=$(echo "$UPDATE_RESPONSE" | sed '$d')
    
    echo "Response: $RESPONSE_BODY"
    check_status 200 "$HTTP_CODE" "Update Poultry Farm"
    
    # Verify updated values
    if echo "$RESPONSE_BODY" | grep -q '"name":"Updated Poultry Farm"'; then
        print_result 0 "Farm name updated correctly"
    else
        print_result 1 "Farm name not updated"
    fi
    
    if echo "$RESPONSE_BODY" | grep -q '"location":"Updated Location, New City"'; then
        print_result 0 "Farm location updated correctly"
    else
        print_result 1 "Farm location not updated"
    fi
    
    if echo "$RESPONSE_BODY" | grep -q '"owner":"Jane Doe"'; then
        print_result 0 "Farm owner updated correctly"
    else
        print_result 1 "Farm owner not updated"
    fi
else
    print_result 1 "Update Poultry Farm - No FARM_ID available"
fi

# ============================================
# TEST 5: UPDATE STATUS TO INACTIVE (PUT /:id)
# ============================================
print_header "TEST 5: Update Poultry Farm Status to Inactive"

if [ -n "$FARM_ID" ]; then
    STATUS_UPDATE_RESPONSE=$(curl -s -w "\n%{http_code}" -X PUT "$BASE_URL/$FARM_ID" \
      -H "$CONTENT_TYPE" \
      -d '{
        "status": "Inactive"
      }')
    
    HTTP_CODE=$(echo "$STATUS_UPDATE_RESPONSE" | tail -n1)
    RESPONSE_BODY=$(echo "$STATUS_UPDATE_RESPONSE" | sed '$d')
    
    echo "Response: $RESPONSE_BODY"
    check_status 200 "$HTTP_CODE" "Update Status to Inactive"
    
    # Verify status updated
    if echo "$RESPONSE_BODY" | grep -q '"status":"Inactive"'; then
        print_result 0 "Status updated to Inactive correctly"
    else
        print_result 1 "Status not updated to Inactive"
    fi
else
    print_result 1 "Update Status - No FARM_ID available"
fi

# ============================================
# TEST 6: GET NON-EXISTENT FARM (GET /:id)
# ============================================
print_header "TEST 6: Get Non-Existent Poultry Farm (Error Handling)"

GET_INVALID_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/999999")

HTTP_CODE=$(echo "$GET_INVALID_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$GET_INVALID_RESPONSE" | sed '$d')

echo "Response: $RESPONSE_BODY"
check_status 404 "$HTTP_CODE" "Get Non-Existent Farm returns 404"

# Verify error message
if echo "$RESPONSE_BODY" | grep -q "Poultry farm not found"; then
    print_result 0 "Error message is correct"
else
    print_result 1 "Error message is incorrect"
fi

# ============================================
# TEST 7: CREATE FARM WITH MISSING REQUIRED FIELDS
# ============================================
print_header "TEST 7: Create Poultry Farm with Missing Required Fields"

INVALID_CREATE_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL" \
  -H "$CONTENT_TYPE" \
  -d '{
    "location": "Some Location"
  }')

HTTP_CODE=$(echo "$INVALID_CREATE_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$INVALID_CREATE_RESPONSE" | sed '$d')

echo "Response: $RESPONSE_BODY"
check_status 400 "$HTTP_CODE" "Create Farm with missing fields returns 400"

# ============================================
# TEST 8: CREATE FARM WITH DUPLICATE CODE
# ============================================
print_header "TEST 8: Create Poultry Farm with Duplicate Code"

DUPLICATE_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL" \
  -H "$CONTENT_TYPE" \
  -d '{
    "code": "PF001",
    "name": "Another Farm",
    "status": "Active"
  }')

HTTP_CODE=$(echo "$DUPLICATE_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$DUPLICATE_RESPONSE" | sed '$d')

echo "Response: $RESPONSE_BODY"
check_status 400 "$HTTP_CODE" "Create Farm with duplicate code returns 400"

# ============================================
# TEST 9: UPDATE NON-EXISTENT FARM (PUT /:id)
# ============================================
print_header "TEST 9: Update Non-Existent Poultry Farm"

UPDATE_INVALID_RESPONSE=$(curl -s -w "\n%{http_code}" -X PUT "$BASE_URL/999999" \
  -H "$CONTENT_TYPE" \
  -d '{
    "name": "Updated Name"
  }')

HTTP_CODE=$(echo "$UPDATE_INVALID_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$UPDATE_INVALID_RESPONSE" | sed '$d')

echo "Response: $RESPONSE_BODY"
check_status 404 "$HTTP_CODE" "Update Non-Existent Farm returns 404"

# ============================================
# TEST 10: CREATE FARM WITH MINIMAL FIELDS
# ============================================
print_header "TEST 10: Create Poultry Farm with Minimal Required Fields"

MINIMAL_CREATE_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL" \
  -H "$CONTENT_TYPE" \
  -d '{
    "code": "PF002",
    "name": "Minimal Farm"
  }')

HTTP_CODE=$(echo "$MINIMAL_CREATE_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$MINIMAL_CREATE_RESPONSE" | sed '$d')

echo "Response: $RESPONSE_BODY"
check_status 201 "$HTTP_CODE" "Create Farm with minimal fields"

# Extract the minimal farm ID
MINIMAL_FARM_ID=$(echo "$RESPONSE_BODY" | grep -oP '"id":\d+' | grep -oP '\d+' | head -1)

# Verify default status is Active
if echo "$RESPONSE_BODY" | grep -q '"status":"Active"'; then
    print_result 0 "Default status is Active"
else
    print_result 1 "Default status is not Active"
fi

# ============================================
# TEST 11: INVALID STATUS ENUM VALUE
# ============================================
print_header "TEST 11: Update with Invalid Status Enum Value"

if [ -n "$FARM_ID" ]; then
    INVALID_STATUS_RESPONSE=$(curl -s -w "\n%{http_code}" -X PUT "$BASE_URL/$FARM_ID" \
      -H "$CONTENT_TYPE" \
      -d '{
        "status": "InvalidStatus"
      }')
    
    HTTP_CODE=$(echo "$INVALID_STATUS_RESPONSE" | tail -n1)
    RESPONSE_BODY=$(echo "$INVALID_STATUS_RESPONSE" | sed '$d')
    
    echo "Response: $RESPONSE_BODY"
    check_status 500 "$HTTP_CODE" "Invalid status enum returns 500"
else
    print_result 1 "Invalid Status Test - No FARM_ID available"
fi

# ============================================
# TEST 12: DELETE POULTRY FARM (DELETE /:id)
# ============================================
print_header "TEST 12: Delete Poultry Farm"

if [ -n "$FARM_ID" ]; then
    DELETE_RESPONSE=$(curl -s -w "\n%{http_code}" -X DELETE "$BASE_URL/$FARM_ID")
    
    HTTP_CODE=$(echo "$DELETE_RESPONSE" | tail -n1)
    RESPONSE_BODY=$(echo "$DELETE_RESPONSE" | sed '$d')
    
    echo "Response: $RESPONSE_BODY"
    check_status 200 "$HTTP_CODE" "Delete Poultry Farm"
    
    # Verify success message
    if echo "$RESPONSE_BODY" | grep -q "deleted successfully"; then
        print_result 0 "Delete success message correct"
    else
        print_result 1 "Delete success message incorrect"
    fi
    
    # Verify farm was deleted by trying to get it
    sleep 1
    VERIFY_DELETE_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/$FARM_ID")
    VERIFY_HTTP_CODE=$(echo "$VERIFY_DELETE_RESPONSE" | tail -n1)
    
    if [ "$VERIFY_HTTP_CODE" -eq 404 ]; then
        print_result 0 "Farm successfully deleted (verified with GET)"
    else
        print_result 1 "Farm still exists after deletion"
    fi
else
    print_result 1 "Delete Poultry Farm - No FARM_ID available"
fi

# ============================================
# TEST 13: DELETE MINIMAL FARM (CLEANUP)
# ============================================
print_header "TEST 13: Delete Minimal Farm (Cleanup)"

if [ -n "$MINIMAL_FARM_ID" ]; then
    DELETE_MINIMAL_RESPONSE=$(curl -s -w "\n%{http_code}" -X DELETE "$BASE_URL/$MINIMAL_FARM_ID")
    
    HTTP_CODE=$(echo "$DELETE_MINIMAL_RESPONSE" | tail -n1)
    
    check_status 200 "$HTTP_CODE" "Delete Minimal Farm"
else
    print_result 1 "Delete Minimal Farm - No MINIMAL_FARM_ID available"
fi

# ============================================
# TEST 14: DELETE NON-EXISTENT FARM
# ============================================
print_header "TEST 14: Delete Non-Existent Poultry Farm"

DELETE_INVALID_RESPONSE=$(curl -s -w "\n%{http_code}" -X DELETE "$BASE_URL/999999")

HTTP_CODE=$(echo "$DELETE_INVALID_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$DELETE_INVALID_RESPONSE" | sed '$d')

echo "Response: $RESPONSE_BODY"
check_status 404 "$HTTP_CODE" "Delete Non-Existent Farm returns 404"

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
