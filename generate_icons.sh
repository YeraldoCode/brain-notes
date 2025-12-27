#!/bin/bash
set -e

ICON_DIR="src-tauri/icons"
SOURCE_IMG="public/brain-notes.png"

# Verify convert is installed
if ! command -v convert &> /dev/null; then
    echo "ImageMagick 'convert' command not found."
    exit 1
fi

if [ ! -f "$SOURCE_IMG" ]; then
    echo "Source image $SOURCE_IMG not found!"
    exit 1
fi

echo "Generating icons from $SOURCE_IMG in $ICON_DIR..."

# 1. Base 512x512 PNG (Resize user image)
convert "$SOURCE_IMG" -resize 512x512 "$ICON_DIR/icon.png"

# 2. Resize for other standard icons
convert "$ICON_DIR/icon.png" -resize 32x32 "$ICON_DIR/32x32.png"
convert "$ICON_DIR/icon.png" -resize 128x128 "$ICON_DIR/128x128.png"
convert "$ICON_DIR/icon.png" -resize 256x256 "$ICON_DIR/128x128@2x.png"

# 3. Generate .ico for Windows/Linux (multi-size)
convert "$ICON_DIR/icon.png" -define icon:auto-resize=256,128,64,48,32,16 "$ICON_DIR/icon.ico"

echo "Icons generated successfully from custom logo."
