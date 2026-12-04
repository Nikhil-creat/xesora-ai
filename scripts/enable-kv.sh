#!/bin/sh
# usage: scripts/enable-kv.sh <KV_NAMESPACE_ID>  (create the namespace in the Cloudflare dashboard first)
ID="${1:?pass the KV namespace id}"
grep -q kv_namespaces wrangler.toml || printf "\n[[kv_namespaces]]\nbinding = \"KB\"\nid = \"%s\"\n" "$ID" >> wrangler.toml
tail -4 wrangler.toml
