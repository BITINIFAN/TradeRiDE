#!/bin/sh
# Run once after cloning: sh tools/install-hooks.sh
H="$(git rev-parse --git-dir)/hooks"
printf '#!/bin/sh\nexec sh "$(git rev-parse --show-toplevel)/tools/secret-guard.sh" staged\n' > "$H/pre-commit"
cat > "$H/pre-push" <<'HOOK'
#!/bin/sh
remote_url="$2"; z=0000000000000000000000000000000000000000
case "$remote_url" in *BrandWithAI-AI-Creative-Studio*) echo "BLOCKED: TradeRiDE must not be pushed to the website repo."; exit 1;; esac
while read local_ref local_sha remote_ref remote_sha; do
  [ "$local_sha" = "$z" ] && continue
  if [ "$remote_sha" = "$z" ]; then base=$(git hash-object -t tree /dev/null); else base="$remote_sha"; fi
  sh "$(git rev-parse --show-toplevel)/tools/secret-guard.sh" range "$base" "$local_sha" || exit 1
done
exit 0
HOOK
chmod +x "$H/pre-commit" "$H/pre-push"; echo "Secret guard hooks installed."
