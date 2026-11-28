#!/bin/bash
# Nagios plugin to measure real RAM utilization from /proc/meminfo
# Usage: check_mem.sh -w <warn_pct> -c <crit_pct>

WARN=80
CRIT=90

while getopts "w:c:" opt; do
    case $opt in
        w) WARN=$OPTARG ;;
        c) CRIT=$OPTARG ;;
    esac
done

MEM_TOTAL_KB=$(awk '/^MemTotal:/ {print $2}' /proc/meminfo)
MEM_AVAIL_KB=$(awk '/^MemAvailable:/ {print $2}' /proc/meminfo)

if [ -z "$MEM_TOTAL_KB" ] || [ -z "$MEM_AVAIL_KB" ] || [ "$MEM_TOTAL_KB" -le 0 ]; then
    echo "MEMORY UNKNOWN - Unable to read /proc/meminfo"
    exit 3
fi

MEM_USED_KB=$((MEM_TOTAL_KB - MEM_AVAIL_KB))
TOTAL_MB=$((MEM_TOTAL_KB / 1024))
USED_MB=$((MEM_USED_KB / 1024))
AVAIL_MB=$((MEM_AVAIL_KB / 1024))
USED_PCT=$(awk -v u="$MEM_USED_KB" -v t="$MEM_TOTAL_KB" 'BEGIN { printf "%.1f", (u / t) * 100 }')

STATUS="OK"
EXIT_CODE=0

if awk -v u="$USED_PCT" -v c="$CRIT" 'BEGIN { exit !(u >= c) }'; then
    STATUS="CRITICAL"
    EXIT_CODE=2
elif awk -v u="$USED_PCT" -v w="$WARN" 'BEGIN { exit !(u >= w) }'; then
    STATUS="WARNING"
    EXIT_CODE=1
fi

echo "MEMORY ${STATUS} - ${USED_PCT}% used (${USED_MB}MB / ${TOTAL_MB}MB, ${AVAIL_MB}MB available) | mem_used=${USED_PCT}%;${WARN};${CRIT};0;100 used_mb=${USED_MB}MB total_mb=${TOTAL_MB}MB avail_mb=${AVAIL_MB}MB"
exit $EXIT_CODE
