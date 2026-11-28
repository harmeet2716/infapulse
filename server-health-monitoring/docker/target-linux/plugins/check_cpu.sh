#!/bin/bash
# Nagios plugin to measure real CPU utilization % from /proc/stat
# Usage: check_cpu.sh -w <warn_pct> -c <crit_pct>

WARN=75
CRIT=90

while getopts "w:c:" opt; do
    case $opt in
        w) WARN=$OPTARG ;;
        c) CRIT=$OPTARG ;;
    esac
done

read_cpu() {
    awk '/^cpu / {print $2+$3+$4+$5+$6+$7+$8, $5+$6}' /proc/stat
}

read -r TOTAL1 IDLE1 <<< "$(read_cpu)"
sleep 1
read -r TOTAL2 IDLE2 <<< "$(read_cpu)"

DIFF_TOTAL=$((TOTAL2 - TOTAL1))
DIFF_IDLE=$((IDLE2 - IDLE1))

if [ "$DIFF_TOTAL" -le 0 ]; then
    echo "CPU UNKNOWN - Unable to calculate CPU usage"
    exit 3
fi

USED_PCT=$(awk -v dt="$DIFF_TOTAL" -v di="$DIFF_IDLE" 'BEGIN { printf "%.1f", ((dt - di) / dt) * 100 }')
LOAD_AVG=$(awk '{print $1}' /proc/loadavg)
CORES=$(nproc)

STATUS="OK"
EXIT_CODE=0

if awk -v u="$USED_PCT" -v c="$CRIT" 'BEGIN { exit !(u >= c) }'; then
    STATUS="CRITICAL"
    EXIT_CODE=2
elif awk -v u="$USED_PCT" -v w="$WARN" 'BEGIN { exit !(u >= w) }'; then
    STATUS="WARNING"
    EXIT_CODE=1
fi

echo "CPU ${STATUS} - ${USED_PCT}% used (load: ${LOAD_AVG}, cores: ${CORES}) | cpu_used=${USED_PCT}%;${WARN};${CRIT};0;100 load1=${LOAD_AVG}"
exit $EXIT_CODE
