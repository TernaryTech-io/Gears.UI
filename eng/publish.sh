#!/usr/bin/env bash
# Publishes this package. Run by the workflows, after npm ci. It writes the version into package.json
# in the checkout; that is never committed.
#
#   eng/publish.sh gitea   needs PACKAGES_TOKEN
#   eng/publish.sh npm     needs NPM_API_KEY
#
# Versions
#   gitea  Counted from the highest release in Gitea's registry (or package.json's version, if that is
#          higher): main raises the patch (1.0.6 -> 1.0.7) and tags the commit v1.0.7; any other branch
#          publishes a prerelease numbered per branch (1.0.6-feature-x.1, then .2), under the dist-tag
#          feature-x, so `latest` stays on the last release.
#   npm    The version in the commit's tag, so npm gets the same number as Gitea. GitHub can get the
#          commit before Gitea's build has tagged it, so this waits for the tag.
set -euo pipefail
shopt -s inherit_errexit   # without it, a failure inside $(...) would not stop the script

die() { echo "::error::$*" >&2; exit 1; }

target=${1:?usage: publish.sh gitea|npm}
cd "$(dirname "$0")/.."
id=$(node -p 'require("./package.json").name')
floor=$(node -p 'require("./package.json").version')

case $target in
  gitea)
    key=${PACKAGES_TOKEN:-}; [ -n "$key" ] || die "The PACKAGES_TOKEN secret isn't set."
    registry="$GITHUB_SERVER_URL/api/packages/$GITHUB_REPOSITORY_OWNER/npm/"
    [ "$GITHUB_REF_NAME" = main ] && release=true || release=false ;;
  npm)
    key=${NPM_API_KEY:-}; [ -n "$key" ] || die "The NPM_API_KEY secret isn't set."
    registry="https://registry.npmjs.org/" ;;
  *) die "Unknown target '$target'." ;;
esac

# npm reads the token from the environment, so it's never written to disk.
export NODE_AUTH_TOKEN=$key
npmrc=$(mktemp)
trap 'rm -f "$npmrc"' EXIT
echo "//${registry#*://}:_authToken=\${NODE_AUTH_TOKEN}" > "$npmrc"

# Every published version, prereleases included. Anything but "found" or "not found" stops the build, so
# an unreachable registry is never mistaken for an empty one.
versions() {
  local reply status
  reply=$(curl -sS --retry 3 -w '\n%{http_code}' "$registry${id/\//%2f}")
  status=${reply##*$'\n'}
  case $status in
    200) node -e 'for (const v in JSON.parse(require("fs").readFileSync(0, "utf8")).versions) console.log(v)' <<<"${reply%$'\n'*}" ;;
    404) ;;
    *) die "Reading $id's versions from $registry failed with HTTP $status." ;;
  esac
}

publish() {   # version, dist-tag
  npm version "$1" --no-git-tag-version --allow-same-version >/dev/null
  npm publish --registry "$registry" --userconfig "$npmrc" --tag "$2"
}

if [ "$target" = npm ]; then
  version=
  for _ in $(seq 60); do   # 20 minutes
    version=$(git ls-remote --tags origin | sed -nE "s/^$(git rev-parse HEAD)[[:space:]]+refs\/tags\/v([0-9]+\.[0-9]+\.[0-9]+)$/\1/p" \
      | sort -V | tail -n 1)
    [ -z "$version" ] || break
    echo "Waiting for Gitea's build to tag this commit..."
    sleep 20
  done
  [ -n "$version" ] || die "This commit has no release tag (v1.0.7). Gitea's main build adds it; once it has, run this again."
  published=$(versions)
  if grep -qxF "$version" <<<"$published"; then echo "$id $version is already on npm."; exit; fi
  publish "$version" latest
  echo "Published $id $version to npm"
  exit
fi

# The branch as a prerelease label: feature/My_Thing -> feature-my-thing. It is also the dist-tag, which
# can't be `latest` or look like a version (7, v1, x), so those get a letter.
label=$(tr '[:upper:]' '[:lower:]' <<<"$GITHUB_REF_NAME" | sed -E 's/[^a-z0-9]+/-/g; s/^-+//' \
  | cut -c1-30 | sed -E 's/-+$//; s/^(v?[0-9]*|x|latest)$/b\1/')

next_version() {
  local published major minor patch base last
  published=$(versions)
  IFS=. read -r major minor patch < <(printf '%s\n' $published "$floor" | grep -E '^[0-9]+\.[0-9]+\.[0-9]+$' | sort -V | tail -n 1)
  if $release; then echo "$major.$minor.$((patch + 1))"; return; fi
  base="$major.$minor.$patch-$label"
  last=$(sed -nE "s/^$base\.([0-9]+)$/\1/p" <<<"$published" | sort -n | tail -n 1)
  echo "$base.$((${last:-0} + 1))"
}

# Two builds at once can pick the same version. The registry takes only the first, so the other picks again.
for _ in 1 2 3 4 5; do
  version=$(next_version)
  if publish "$version" "$($release && echo latest || echo "$label")"; then
    if $release; then
      git tag "v$version"
      git push origin "v$version"
    fi
    echo "Published $id $version to $registry"
    exit
  fi
  taken=$(versions)
  grep -qxF "$version" <<<"$taken" || die "Publishing $id $version failed."
  echo "$id $version was just published by another build; trying the next version."
done
die "Couldn't get a free version for $id."
