#!/usr/bin/env bash
# Claude Code 상태줄: 모델 · 컨텍스트 사용률 · 5시간/주간 사용 한도 · 이번 세션 비용
# Claude Code가 표준 입력으로 넘겨 주는 JSON을 읽는다. 없는 값은 건너뛴다.
in=$(cat)
get() { jq -r "$1 // empty" <<<"$in" 2>/dev/null; }

# 사용률에 따라 색을 바꾼 막대: 50% 미만 초록, 80% 미만 노랑, 그 이상 빨강
bar() {
  local p=${1%.*} n i out=""
  [ -z "$p" ] && return
  if   [ "$p" -ge 80 ]; then c=31; elif [ "$p" -ge 50 ]; then c=33; else c=32; fi
  n=$(( (p + 5) / 10 )); [ $n -gt 10 ] && n=10
  for ((i=0;i<10;i++)); do [ $i -lt $n ] && out+="█" || out+="░"; done
  printf '\033[%sm%s %s%%\033[0m' "$c" "$out" "$p"
}

# 초기화까지 남은 시간 (resets_at: 유닉스 초)
left() {
  local t=$1 now d h m
  [ -z "$t" ] && return
  now=$(date +%s); d=$(( ${t%.*} - now )); [ $d -lt 0 ] && return
  h=$(( d / 3600 )); m=$(( d % 3600 / 60 ))
  if [ $h -ge 24 ]; then printf ' (%d일 %d시간 후 초기화)' $((h/24)) $((h%24))
  else printf ' (%d시간 %d분 후 초기화)' $h $m; fi
}

parts=()
model=$(get '.model.display_name'); [ -n "$model" ] && parts+=("🤖 $model")

ctx=$(get '.context_window.used_percentage')
[ -n "$ctx" ] && parts+=("컨텍스트 $(bar "$ctx")")

p5=$(get '.rate_limits.five_hour.used_percentage')
[ -n "$p5" ] && parts+=("5시간 $(bar "$p5")$(left "$(get '.rate_limits.five_hour.resets_at')")")

p7=$(get '.rate_limits.seven_day.used_percentage')
[ -n "$p7" ] && parts+=("주간 $(bar "$p7")$(left "$(get '.rate_limits.seven_day.resets_at')")")

cost=$(get '.cost.total_cost_usd')
[ -n "$cost" ] && parts+=("$(printf '💵 $%.2f' "$cost")")

out=""
for p in "${parts[@]}"; do [ -n "$out" ] && out+="  │  "; out+="$p"; done
printf '%b' "$out"
