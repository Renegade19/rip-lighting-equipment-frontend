#!/bin/sh
set -eu

if [ "$#" -ne 1 ] || ! node -e 'process.exit(require("node:net").isIPv4(process.argv[1]) ? 0 : 1)' "$1"; then
  echo "Использование: sh scripts/create-lan-certificate.sh <IPv4 ноутбука в локальной сети>" >&2
  exit 1
fi

umask 077
mkdir -p .certs
cd .certs
if [ ! -f ca.crt ] || [ ! -f ca.key ]; then
  openssl req -x509 -newkey rsa:3072 -nodes -days 365 -sha256 \
    -subj '/CN=LumiCalc Lab 7 Local CA' \
    -addext 'basicConstraints=critical,CA:TRUE' \
    -addext 'keyUsage=critical,keyCertSign,cRLSign' \
    -keyout ca.key -out ca.crt
fi

extensions=$(mktemp ./lan-ext.XXXXXX)
trap 'rm -f "$extensions" lan.csr' EXIT
printf '%s\n' 'basicConstraints=critical,CA:FALSE' \
  'keyUsage=critical,digitalSignature,keyEncipherment' 'extendedKeyUsage=serverAuth' \
  "subjectAltName=IP:$1,IP:127.0.0.1,DNS:localhost" > "$extensions"
openssl req -new -newkey rsa:2048 -nodes -subj '/CN=LumiCalc LAN' \
  -keyout lan.key -out lan.csr
openssl x509 -req -in lan.csr -CA ca.crt -CAkey ca.key -CAcreateserial \
  -days 90 -sha256 -extfile "$extensions" -out lan.crt
# DER принимается при импорте CA на телефонах.
openssl x509 -in ca.crt -outform DER -out lumicalc-ca.cer
openssl verify -CAfile ca.crt -verify_ip "$1" lan.crt
