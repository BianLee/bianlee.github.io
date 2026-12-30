// Walks through what only a phone does: a dark page over the keyboard, turning, leaving the app and coming back, a pop-up with a text box, the end of a long page.
// It prints the sizes over the page. Only for the simulator check in knowmy50-keyboard.yml, which turns the phone after 80 seconds and back after 150.
{
for (const [k, v] of [['welcomed', '1'], ['theme', '"dark"']]) localStorage.setItem('fifty-fast-' + k, v);
document.documentElement.dataset.theme = 'dark';
const show = document.createElement('pre'), $$ = s => document.querySelector(s), at = Number(sessionStorage.at ||= Date.now()), log = [];
show.style.cssText = 'position:fixed;left:70px;top:150px;z-index:99;margin:0;background:#ff0;color:#000;font:11px/1.2 monospace;pointer-events:none';
for (const e of ['keyboardWillShow', 'keyboardWillHide', 'resize', 'visibilitychange']) addEventListener(e, x => { log.push(e.replace('keyboardWill', 'kb') + ' ' + (x.keyboardHeight ?? '') + ' ' + innerWidth + 'x' + innerHeight); show.dataset.n = log.length; }, true);
setInterval(() => {
  const end = s => { const b = $$(s)?.getBoundingClientRect(); return b && Math.round(b.bottom); };
  ($$('dialog[open]') || document.body).append(show);
  show.textContent = `${Math.round((Date.now() - at) / 1000)}s inner ${innerWidth}x${innerHeight} screen ${screen.width}x${screen.height}\nseen ${Math.round(visualViewport.height)} app ${window.FiftyFastApp?.seen} y ${scrollY}\nbox ends ${end('#guess')} focus ${document.activeElement?.id}\n${log.slice(-7).join('\n')}`;
}, 300);
const steps = {3: () => $$('#mode-caps').click(), 4: () => $$('dialog[open] #level-down')?.click(), 182: () => $$('#back').click(), 184: () => { scrollTo(0, 600); $$('#login').click(); }, 187: () => $$('dialog[open] input')?.focus(), 212: () => $$('dialog[open] .x')?.click(), 214: () => scrollTo(0, 1e5)};
let done = 0; setInterval(() => { const s = (Date.now() - at) / 1000; for (const k in steps) if (k > done && s >= k) { done = Number(k); steps[k](); } if (s > 5 && s < 178 && document.activeElement?.id !== 'guess') $$('#guess').focus(); }, 1000);
}
