// Opens a typed question with the keyboard and prints the sizes over it. Only for the simulator check in knowmy50-keyboard.yml.
localStorage.setItem('fifty-fast-welcomed', '1');
const show = document.createElement('pre');
show.style.cssText = 'position:fixed;left:0;top:200px;z-index:99;background:#ff0;color:#000;font:14px/1.3 monospace;pointer-events:none';
document.body.append(show);
setInterval(() => {
  const end = s => Math.round(document.querySelector(s).getBoundingClientRect().bottom);
  show.textContent = `inner ${innerWidth}x${innerHeight} screen ${screen.height}\nseen ${Math.round(visualViewport.height)} app ${window.FiftyFastApp?.seen}\nbox ends ${end('#guess')} skip ${end('#skip')}\nfocus ${document.activeElement?.id}`;
}, 300);
setTimeout(() => { document.querySelector('#mode-caps').click(); setTimeout(() => {
  document.querySelector('dialog[open] #level-down')?.click(); setInterval(() => { if (document.activeElement?.id !== 'guess') document.querySelector('#guess').focus(); }, 1500); }, 800); }, 3000);
