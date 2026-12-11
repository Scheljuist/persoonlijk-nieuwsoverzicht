#!/usr/bin/env bash
set -euo pipefail
project_root=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
node "$project_root/scripts/build.mjs"
node --test "$project_root/tests/news.test.mjs"
