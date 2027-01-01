(() => {
const KEY = 'phc_n3jmogsRXbNHRmpvZiLy2SJk3zpzqKkwYYrs6waGwPVG', HOST = 'https://us.i.posthog.com', VERSION = '1.469.0';
if (!KEY || window.FiftyFastApp || location.hostname !== 'bianlee.github.io' || navigator.webdriver || navigator.globalPrivacyControl || navigator.doNotTrack === '1' || /\bClaude\//.test(navigator.userAgent)) return;
const early = []; let send = (...event) => early.push(event);
document.addEventListener('counted', ({detail: name}) => {
const [what, which] = name.split('/');
if (what === 'start') send('round started', {mode: which});
else if (what === 'end') send('round finished', {mode: which});
else if (name === 'daily/1') send('daily game started');
else if (name === 'daily/end') send('daily game finished');
else if (what === 'daily') send('daily game question reached', {question: +which});
else if (name === 'app-store') send('App Store button tapped');
});
const from = new URL(`posthog.js?v=${VERSION}`, document.currentScript.src.replace('/packed/', '/'));
const load = () => import(from).then(({default: posthog, extensionClasses}) => {
posthog.init(KEY, {
extensionClasses, api_host: HOST, defaults: '2026-08-30', persistence: 'localStorage', person_profiles: 'identified_only', respect_dnt: true,
capture_pageview: 'history_change', capture_pageleave: true,
disable_capture_url_hashes: true,
autocapture: false, rageclick: false, capture_dead_clicks: false, capture_heatmaps: false, capture_performance: false, capture_exceptions: false,
disable_session_recording: true, disable_surveys: true, disable_web_experiments: true, disable_external_dependency_loading: true, advanced_disable_flags: true
});
send = (name, more) => posthog.capture(name, more); early.forEach(event => send(...event));
}).catch(() => {});
const quiet = () => window.requestIdleCallback ? requestIdleCallback(load, {timeout: 4000}) : setTimeout(load, 500);
document.readyState === 'complete' ? quiet() : addEventListener('load', quiet);
})();
