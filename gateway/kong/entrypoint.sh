#!/bin/sh

if [ -d "/opt/kong.yml" ]; then
    echo "Removing existing directory at /opt/kong.yml"
    rm -rf /opt/kong.yml
fi

sleep 2

if [ ! -f "/opt/kong.yml" ]; then
    echo "ERROR: Config file not found at /opt/kong.yml after mount"
    ls -la /opt/
    exit 1
fi

echo "Config file found, starting Kong"
echo "File details:" && ls -la /opt/kong.yml

kong start -c /opt/kong.yml