#!/bin/sh
# Only while the game is still being worked on in sxxs/misc-public: brings what is new there into this repository.
#   sh pocket-heist-2/werkzeug/server/nachziehen.sh      (needs git filter-repo; merges, does not push)
# The same commits always give the same hashes, so this can be repeated. Both filters have to stay exactly as they are.
set -eu
cd "$(git rev-parse --show-toplevel)"
[ -z "$(git status --porcelain)" ] || { echo 'uncommitted changes, commit them first' >&2; exit 1; }
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
git clone -q --no-local --single-branch --branch main https://github.com/sxxs/misc-public.git "$TMP/alt"
( cd "$TMP/alt" && git filter-repo --quiet --path pocket-heist-2/ && git filter-repo --quiet --force --invert-paths --path pocket-heist-2/werkzeug/messung )
git fetch -q "$TMP/alt" main:aus-misc-public
git merge --no-edit aus-misc-public
