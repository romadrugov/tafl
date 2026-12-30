#!/usr/bin/env bash
# Usage: ci-tested.sh <kind> <workflow path>
# Writes tested=true when a successful pull request run of this workflow, from
# this repository, tested exactly the files of the current commit.
set -uo pipefail
TREE="$(git rev-parse 'HEAD^{tree}')"
tested=false
runs="$(gh api "repos/$GITHUB_REPOSITORY/actions/artifacts?name=$1-tested-$TREE&per_page=20" \
  --jq '.artifacts[] | select(.workflow_run.repository_id == .workflow_run.head_repository_id) | .workflow_run.id')" || runs=
for id in $runs; do
  if gh api "repos/$GITHUB_REPOSITORY/actions/runs/$id" | jq -e --arg path "$2" \
    '.conclusion == "success" and .event == "pull_request" and .path == $path' >/dev/null; then
    tested=true
    echo "::notice::These files passed in run $id, the tests are not repeated."
    break
  fi
done
echo "tested=$tested" | tee -a "$GITHUB_OUTPUT"
