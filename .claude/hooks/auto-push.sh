#!/usr/bin/env bash
# Stop hook: Claude가 응답을 마칠 때마다 변경 사항을 자동으로 커밋하고 GitHub에 푸시합니다.
cd "${CLAUDE_PROJECT_DIR:-$(dirname "$0")/../..}" || exit 0

[ -z "$(git status --porcelain)" ] && exit 0

git add -A
files=$(git diff --cached --name-only | head -5 | paste -sd ',' | sed 's/,/, /g')
git commit -q -m "Auto-commit: ${files}" || exit 0

if git pull -q --rebase origin main && git push -q origin HEAD:main 2>/dev/null; then
  msg="GitHub에 자동 푸시됨: ${files}"
else
  git rebase --abort 2>/dev/null
  msg="자동 커밋은 했지만 푸시에 실패했습니다. 'git status'를 확인하세요."
fi
printf '{"systemMessage": "%s"}\n' "$msg"
