#!/bin/sh
# usage: scripts/set-domain.sh https://yourdomain.com
SITE_URL="${1:?pass your domain, e.g. https://yourdomain.com}" python3 build.py
