#!/bin/bash
# Builds KnowMy50 on a Mac, signs it and sends it to TestFlight.
# Needs KEY (the text of an App Store Connect team key with Admin access), KEY_ID, ISSUER and TEAM.
set -euo pipefail
cd "$(dirname "$0")"
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
# A pasted value often ends in a line break, which Apple's tools can't read.
KEY_ID=$(printf %s "$KEY_ID" | tr -d '[:space:]'); ISSUER=$(printf %s "$ISSUER" | tr -d '[:space:]'); TEAM=$(printf %s "$TEAM" | tr -d '[:space:]')
export KEY KEY_ID ISSUER TEAM APP_ID=io.github.bianlee.knowmy50
node check-key.mjs

npm ci
npm run sync
# Minutes since December 2026: always higher than the last build, whichever service made it.
number=$((($(date +%s) - 1798000000) / 60))
# 1.0 until Apple has approved it. After that Apple takes builds only with a higher version, such as 1.1.
version=${VERSION:-1.0}
# Not signed here: signing an archive needs a registered iPhone. The export signs it for the App Store instead.
xcodebuild -project ios/App/App.xcodeproj -scheme App -configuration Release -destination 'generic/platform=iOS' \
  -archivePath "$T/KnowMy50" CURRENT_PROJECT_VERSION="$number" MARKETING_VERSION="$version" CODE_SIGNING_ALLOWED=NO archive | tail -30

app="$T/KnowMy50.xcarchive/Products/Applications/App.app"
for k in CFBundleIdentifier CFBundleShortVersionString CFBundleVersion DTXcode DTSDKName; do
  echo "$k $(/usr/libexec/PlistBuddy -c "Print $k" "$app/Info.plist")"
done
test -f "$app/PrivacyInfo.xcprivacy" && test -f "$app/Assets.car" && test -f "$app/public/index.html"

export API_PRIVATE_KEYS_DIR="$T/keys"
key="$API_PRIVATE_KEYS_DIR/AuthKey_$KEY_ID.p8"
(umask 077; mkdir "$API_PRIVATE_KEYS_DIR"; printf '%s\n' "$KEY" > "$key")
cp ios/ExportOptions.plist "$T/options.plist"
/usr/libexec/PlistBuddy -c "Add teamID string $TEAM" "$T/options.plist"
xcodebuild -exportArchive -archivePath "$T/KnowMy50.xcarchive" -exportOptionsPlist "$T/options.plist" -exportPath "$T/export" \
  -allowProvisioningUpdates -authenticationKeyPath "$key" -authenticationKeyID "$KEY_ID" -authenticationKeyIssuerID "$ISSUER"
# xcodebuild can upload too, but then it asks for an Apple account signed in on the Mac.
xcrun altool --upload-app -f "$T"/export/*.ipa -t ios --apiKey "$KEY_ID" --apiIssuer "$ISSUER" 2>&1 | tee "$T/upload.log"
grep -qi 'UPLOAD SUCCEEDED\|No errors uploading' "$T/upload.log"
