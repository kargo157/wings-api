#!/bin/bash

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m'

# Directory where scripts are located
SCRIPT_DIR="$(dirname "$0")"
ABS_SCRIPT_DIR="$(cd "$SCRIPT_DIR" && pwd)"

# Set up jq shim
mkdir -p "$ABS_SCRIPT_DIR/bin"
cp "$ABS_SCRIPT_DIR/jq-shim.sh" "$ABS_SCRIPT_DIR/bin/jq"
chmod +x "$ABS_SCRIPT_DIR/bin/jq"
export PATH="$ABS_SCRIPT_DIR/bin:$PATH"

# Array of scripts to run in order
SCRIPTS=(
  "test-users-crud.sh"
  "test-vehicles-crud.sh"
  "test-hen-types-crud.sh"
  "test-poultry-farms-crud.sh"
  "test-shops-crud.sh"
  "test-orders-crud.sh"
  "test-deliveries-crud.sh"
  "test-poultry-orders-crud.sh"
  "test-delivery-routes-crud.sh"
)

echo -e "${BLUE}=========================================${NC}"
echo -e "${BLUE}      STARTING ALL CRUD TESTS            ${NC}"
echo -e "${BLUE}=========================================${NC}"

for script in "${SCRIPTS[@]}"; do
  echo -e "\n${BLUE}>>> Running $script ...${NC}"
  if [ -f "$SCRIPT_DIR/$script" ]; then
    bash "$SCRIPT_DIR/$script"
    if [ $? -ne 0 ]; then
      echo -e "${RED}!!! $script FAILED !!!${NC}"
      # Optional: exit 1 # Stop on failure? User said "run all", usually implies continue or stop. I'll continue but mark failure.
    else
      echo -e "${GREEN}>>> $script PASSED${NC}"
    fi
  else
    echo -e "${RED}Error: Script $script not found in $SCRIPT_DIR${NC}"
  fi
  sleep 1
done

echo -e "\n${BLUE}=========================================${NC}"
echo -e "${BLUE}        ALL TESTS COMPLETED              ${NC}"
echo -e "${BLUE}=========================================${NC}"
