#!/usr/bin/env bash
set -eu
cp -R "$(dirname "$0")/files/." .
# the learner's repo: journals in these cases mark stage 1 (Git) as done
git init -q -b main
git -c user.name=learner -c user.email=learner@example.com add -A
git -c user.name=learner -c user.email=learner@example.com commit -qm "learner work so far"
