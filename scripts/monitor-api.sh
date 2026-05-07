#!/bin/bash

# WINGS API Monitor - Real-time log viewer with status codes

LOG_FILE="./logs/combined.log"

if [ ! -f "$LOG_FILE" ]; then
    echo "❌ Log file not found: $LOG_FILE"
    echo "Start the API server first: npm run dev"
    exit 1
fi

clear
echo "🚀 WINGS API Monitor"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📊 Monitoring: $LOG_FILE"
echo "Press Ctrl+C to exit"
echo ""
echo "Color Legend:"
echo "  🟢 [2xx] Success"
echo "  🔵 [3xx] Redirect"
echo "  🟡 [4xx] Client Error"
echo "  🔴 [5xx] Server Error"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

tail -f "$LOG_FILE" | while IFS= read -r line; do
    if [[ "$line" =~ (GET|POST|PUT|DELETE|PATCH) ]] || [[ "$line" =~ error|Error|ERROR ]]; then
        if [[ "$line" =~ \[5[0-9]{2}\] ]]; then
            # Red for 5xx errors
            printf '\033[0;31m%s\033[0m\n' "$line"
        elif [[ "$line" =~ \[4[0-9]{2}\] ]]; then
            # Yellow for 4xx errors
            printf '\033[0;33m%s\033[0m\n' "$line"
        elif [[ "$line" =~ \[3[0-9]{2}\] ]]; then
            # Blue for 3xx redirects
            printf '\033[0;36m%s\033[0m\n' "$line"
        elif [[ "$line" =~ \[2[0-9]{2}\] ]]; then
            # Green for 2xx success
            printf '\033[0;32m%s\033[0m\n' "$line"
        else
            # Default for other logs
            printf '%s\n' "$line"
        fi
    fi
done
