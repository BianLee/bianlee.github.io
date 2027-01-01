// PostHog's library with only the core and page visits by address: no session recordings, click tracking, surveys or flags, and nothing
// it could load later. After changing it or its version: npm ci && npm run build:posthog, and put the version in fifty-fast/visits.js.
import {AnalyticsExtensions} from 'posthog-js/dist/extension-bundles';
export {default} from 'posthog-js/dist/module.slim.no-external';
export const extensionClasses = {historyAutocapture: AnalyticsExtensions.historyAutocapture};
