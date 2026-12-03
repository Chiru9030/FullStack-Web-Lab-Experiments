#!/usr/bin/env bash
set -euo pipefail

APP_DIR="/opt/fullstack-web-lab-hub"
sudo mkdir -p "$APP_DIR/data"
sudo rsync -a --exclude='.git' --exclude='node_modules' ./ "$APP_DIR/"
cd "$APP_DIR"
npm ci --omit=dev || npm install --omit=dev

if [ ! -f "$APP_DIR/.env" ]; then
  cp "$APP_DIR/.env.example" "$APP_DIR/.env"
  echo "Populate LAB_API_KEY and SESSION_SECRET in $APP_DIR/.env before starting."
fi

cat <<'EOF' | sudo tee /etc/systemd/system/fullstack-lab.service >/dev/null
[Unit]
Description=Full-Stack Web Lab Hub v1.0.0
After=network.target

[Service]
Type=simple
WorkingDirectory=/opt/fullstack-web-lab-hub
EnvironmentFile=/opt/fullstack-web-lab-hub/.env
ExecStart=/usr/bin/node /opt/fullstack-web-lab-hub/server.js
Restart=on-failure

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl daemon-reload
sudo systemctl enable --now fullstack-lab
