#!/usr/bin/env bash
set -e
export PATH="/home/swaminathan/.nvm/versions/node/v22.23.4/bin:/usr/bin:/usr/local/bin:$PATH"
cd "$(dirname "$(readlink -f "$0")")"

/home/swaminathan/.nvm/versions/node/v22.23.4/bin/npx vite preview --host 127.0.0.1 --port 8561 &
VITE_PID=$!

for i in $(seq 1 40); do
  if curl -s -o /dev/null http://127.0.0.1:8561/; then break; fi
  sleep 0.5
done

exec /home/swaminathan/.nvm/versions/node/v22.23.4/bin/node auth-proxy.mjs
