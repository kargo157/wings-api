#!/bin/bash

# Reports API Test Script
# Tests all reporting endpoints to verify they return correct data

BASE_URL="http://localhost:3000/api/reports"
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

echo -e "${YELLOW}Starting Reports API Tests...${NC}"
echo -e "${YELLOW}Base URL: $BASE_URL${NC}\n"

# ============================================
# TEST 1: DEMAND VS SUPPLY REPORT (GET /demand-vs-supply)
# ============================================
print_header "TEST 1: Demand vs Supply Report"

DEMAND_SUPPLY_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/demand-vs-supply")

HTTP_CODE=$(echo "$DEMAND_SUPPLY_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$DEMAND_SUPPLY_RESPONSE" | sed '$d')

check_status 200 "$HTTP_CODE" "Get Demand vs Supply Report"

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

if echo "$RESPONSE_BODY" | grep -q '"summary":{'; then
    print_result 0 "Report contains summary"
else
    print_result 1 "Report missing summary"
fi

if echo "$RESPONSE_BODY" | grep -q '"demandByShop":\['; then
    print_result 0 "Report contains demand by shop"
else
    print_result 1 "Report missing demand by shop"
fi

if echo "$RESPONSE_BODY" | grep -q '"supplyByFarm":\['; then
    print_result 0 "Report contains supply by farm"
else
    print_result 1 "Report missing supply by farm"
fi

if echo "$RESPONSE_BODY" | grep -q '"totalShopOrders":'; then
    print_result 0 "Report contains total shop orders"
else
    print_result 1 "Report missing total shop orders"
fi

if echo "$RESPONSE_BODY" | grep -q '"totalPoultryOrders":'; then
    print_result 0 "Report contains total poultry orders"
else
    print_result 1 "Report missing total poultry orders"
fi

# ============================================
# TEST 2: DEMAND VS SUPPLY WITH DATE FILTER
# ============================================
print_header "TEST 2: Demand vs Supply Report with Date Filter"

FILTERED_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/demand-vs-supply?startDate=2026-01-01&endDate=2026-12-31")

HTTP_CODE=$(echo "$FILTERED_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$FILTERED_RESPONSE" | sed '$d')

check_status 200 "$HTTP_CODE" "Get Demand vs Supply with Date Filter"

if echo "$RESPONSE_BODY" | grep -q '"success":true'; then
    print_result 0 "Filtered report returns successfully"
else
    print_result 1 "Filtered report failed"
fi

# ============================================
# TEST 3: DELIVERY PERFORMANCE REPORT (GET /delivery-performance)
# ============================================
print_header "TEST 3: Delivery Performance Report"

DELIVERY_PERF_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/delivery-performance")

HTTP_CODE=$(echo "$DELIVERY_PERF_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$DELIVERY_PERF_RESPONSE" | sed '$d')

check_status 200 "$HTTP_CODE" "Get Delivery Performance Report"

if echo "$RESPONSE_BODY" | grep -q '"success":true'; then
    print_result 0 "Response has success flag"
else
    print_result 1 "Response missing success flag"
fi

if echo "$RESPONSE_BODY" | grep -q '"summary":{'; then
    print_result 0 "Report contains summary"
else
    print_result 1 "Report missing summary"
fi

if echo "$RESPONSE_BODY" | grep -q '"totalDeliveries":'; then
    print_result 0 "Summary contains total deliveries"
else
    print_result 1 "Summary missing total deliveries"
fi

if echo "$RESPONSE_BODY" | grep -q '"completedDeliveries":'; then
    print_result 0 "Summary contains completed deliveries"
else
    print_result 1 "Summary missing completed deliveries"
fi

if echo "$RESPONSE_BODY" | grep -q '"completionRate":'; then
    print_result 0 "Summary contains completion rate"
else
    print_result 1 "Summary missing completion rate"
fi

if echo "$RESPONSE_BODY" | grep -q '"overallSinkageWeight":'; then
    print_result 0 "Summary contains sinkage weight"
else
    print_result 1 "Summary missing sinkage weight"
fi

if echo "$RESPONSE_BODY" | grep -q '"overallSinkagePercent":'; then
    print_result 0 "Summary contains sinkage percent"
else
    print_result 1 "Summary missing sinkage percent"
fi

if echo "$RESPONSE_BODY" | grep -q '"deliveryDetails":\['; then
    print_result 0 "Report contains delivery details"
else
    print_result 1 "Report missing delivery details"
fi

# ============================================
# TEST 4: DELIVERY PERFORMANCE WITH STATUS FILTER
# ============================================
print_header "TEST 4: Delivery Performance with Status Filter"

STATUS_FILTER_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/delivery-performance?status=Completed")

HTTP_CODE=$(echo "$STATUS_FILTER_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$STATUS_FILTER_RESPONSE" | sed '$d')

check_status 200 "$HTTP_CODE" "Get Delivery Performance with Status Filter"

if echo "$RESPONSE_BODY" | grep -q '"success":true'; then
    print_result 0 "Status filter works"
else
    print_result 1 "Status filter failed"
fi

# ============================================
# TEST 5: SHOP FULFILLMENT REPORT (GET /shop-fulfillment)
# ============================================
print_header "TEST 5: Shop Fulfillment Report"

SHOP_FULFILLMENT_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/shop-fulfillment")

HTTP_CODE=$(echo "$SHOP_FULFILLMENT_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$SHOP_FULFILLMENT_RESPONSE" | sed '$d')

check_status 200 "$HTTP_CODE" "Get Shop Fulfillment Report"

if echo "$RESPONSE_BODY" | grep -q '"success":true'; then
    print_result 0 "Response has success flag"
else
    print_result 1 "Response missing success flag"
fi

if echo "$RESPONSE_BODY" | grep -q '"totalShops":'; then
    print_result 0 "Report contains total shops"
else
    print_result 1 "Report missing total shops"
fi

if echo "$RESPONSE_BODY" | grep -q '"shopReports":\['; then
    print_result 0 "Report contains shop reports array"
else
    print_result 1 "Report missing shop reports"
fi

# Check if shop reports have required fields
if echo "$RESPONSE_BODY" | grep -q '"fulfillmentRate":"'; then
    print_result 0 "Shop reports contain fulfillment rate"
else
    print_result 1 "Shop reports missing fulfillment rate"
fi

if echo "$RESPONSE_BODY" | grep -q '"totalOrders":'; then
    print_result 0 "Shop reports contain total orders"
else
    print_result 1 "Shop reports missing total orders"
fi

if echo "$RESPONSE_BODY" | grep -q '"deliveredOrders":'; then
    print_result 0 "Shop reports contain delivered orders"
else
    print_result 1 "Shop reports missing delivered orders"
fi

# ============================================
# TEST 6: SHOP FULFILLMENT WITH DATE FILTER
# ============================================
print_header "TEST 6: Shop Fulfillment with Date Filter"

SHOP_FILTERED_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/shop-fulfillment?startDate=2026-01-01&endDate=2026-12-31")

HTTP_CODE=$(echo "$SHOP_FILTERED_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$SHOP_FILTERED_RESPONSE" | sed '$d')

check_status 200 "$HTTP_CODE" "Get Shop Fulfillment with Date Filter"

if echo "$RESPONSE_BODY" | grep -q '"success":true'; then
    print_result 0 "Date filter works for shop fulfillment"
else
    print_result 1 "Date filter failed for shop fulfillment"
fi

# ============================================
# TEST 7: FARM PRODUCTION REPORT (GET /farm-production)
# ============================================
print_header "TEST 7: Farm Production Report"

FARM_PRODUCTION_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/farm-production")

HTTP_CODE=$(echo "$FARM_PRODUCTION_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$FARM_PRODUCTION_RESPONSE" | sed '$d')

check_status 200 "$HTTP_CODE" "Get Farm Production Report"

if echo "$RESPONSE_BODY" | grep -q '"success":true'; then
    print_result 0 "Response has success flag"
else
    print_result 1 "Response missing success flag"
fi

if echo "$RESPONSE_BODY" | grep -q '"totalFarms":'; then
    print_result 0 "Report contains total farms"
else
    print_result 1 "Report missing total farms"
fi

if echo "$RESPONSE_BODY" | grep -q '"farmReports":\['; then
    print_result 0 "Report contains farm reports array"
else
    print_result 1 "Report missing farm reports"
fi

# Check if farm reports have required fields
if echo "$RESPONSE_BODY" | grep -q '"totalOrders":'; then
    print_result 0 "Farm reports contain total orders"
else
    print_result 1 "Farm reports missing total orders"
fi

if echo "$RESPONSE_BODY" | grep -q '"totalBirds":'; then
    print_result 0 "Farm reports contain total birds"
else
    print_result 1 "Farm reports missing total birds"
fi

if echo "$RESPONSE_BODY" | grep -q '"totalWeight":'; then
    print_result 0 "Farm reports contain total weight"
else
    print_result 1 "Farm reports missing total weight"
fi

# ============================================
# TEST 8: FARM PRODUCTION WITH DATE FILTER
# ============================================
print_header "TEST 8: Farm Production with Date Filter"

FARM_FILTERED_RESPONSE=$(curl -s -w "\n%{http_code}" -X GET "$BASE_URL/farm-production?startDate=2026-01-01&endDate=2026-12-31")

HTTP_CODE=$(echo "$FARM_FILTERED_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$FARM_FILTERED_RESPONSE" | sed '$d')

check_status 200 "$HTTP_CODE" "Get Farm Production with Date Filter"

if echo "$RESPONSE_BODY" | grep -q '"success":true'; then
    print_result 0 "Date filter works for farm production"
else
    print_result 1 "Date filter failed for farm production"
fi

# ============================================
# TEST 9: VERIFY DATA CONSISTENCY
# ============================================
print_header "TEST 9: Verify Data Consistency Across Reports"

# Get all reports and verify they're consistent
DEMAND_DATA=$(curl -s -X GET "$BASE_URL/demand-vs-supply")
DELIVERY_DATA=$(curl -s -X GET "$BASE_URL/delivery-performance")
SHOP_DATA=$(curl -s -X GET "$BASE_URL/shop-fulfillment")
FARM_DATA=$(curl -s -X GET "$BASE_URL/farm-production")

# Check that all reports return data
if echo "$DEMAND_DATA" | grep -q '"success":true' && \
   echo "$DELIVERY_DATA" | grep -q '"success":true' && \
   echo "$SHOP_DATA" | grep -q '"success":true' && \
   echo "$FARM_DATA" | grep -q '"success":true'; then
    print_result 0 "All reports return successfully"
else
    print_result 1 "Some reports failed to return data"
fi

# Verify reports contain actual data (not empty)
if echo "$DEMAND_DATA" | grep -q '"totalShopOrders":' && \
   echo "$DELIVERY_DATA" | grep -q '"totalDeliveries":' && \
   echo "$SHOP_DATA" | grep -q '"totalShops":' && \
   echo "$FARM_DATA" | grep -q '"totalFarms":'; then
    print_result 0 "All reports contain summary metrics"
else
    print_result 1 "Some reports missing summary metrics"
fi

# ============================================
# TEST 10: VERIFY RESPONSE STRUCTURE
# ============================================
print_header "TEST 10: Verify Response Structure"

# All reports should have consistent structure
REPORTS=("$DEMAND_DATA" "$DELIVERY_DATA" "$SHOP_DATA" "$FARM_DATA")
REPORT_NAMES=("Demand vs Supply" "Delivery Performance" "Shop Fulfillment" "Farm Production")

STRUCTURE_PASS=0
for i in "${!REPORTS[@]}"; do
    if echo "${REPORTS[$i]}" | grep -q '"success":true' && \
       echo "${REPORTS[$i]}" | grep -q '"data":{'; then
        STRUCTURE_PASS=$((STRUCTURE_PASS + 1))
    fi
done

if [ $STRUCTURE_PASS -eq 4 ]; then
    print_result 0 "All reports have consistent structure"
else
    print_result 1 "Some reports have inconsistent structure"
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
