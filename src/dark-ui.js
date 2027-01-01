import { blindHum, sfxSputter, sfxCrack } from './audio.js';
import { darkAt, humAt } from './core/dark.js';

/* Chapter 8 in the browser: the sounds (sputter before a blackout, the hum of the block under a blind light, the creak of
 * something hidden in the dark) and the fake "level complete" card. The card is only a picture: the game keeps running
 * under it, and the close button is always there. */

let card = null;

function showCard(text) {
  if (!card) {
    card = document.createElement('div');
    card.setAttribute('role', 'dialog');
    card.style.cssText = 'position:absolute;left:50%;top:34%;transform:translate(-50%,-50%);z-index:30;background:#1d2540;color:#fde68a;' +
      'border:2px solid #fbbf24;border-radius:14px;padding:16px 26px 14px;text-align:center;font:700 18px system-ui,sans-serif;' +
      'box-shadow:0 8px 30px rgba(0,0,0,.6);';
    card.innerHTML = '<div id="fakeCardText"></div><div style="font-size:26px;margin:6px 0">★ ★ ★</div>';
    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = '✕ Close';
    close.style.cssText = 'font:700 15px system-ui,sans-serif;padding:8px 18px;border-radius:10px;border:1px solid #fbbf24;background:#2a3358;color:#fff;min-height:48px;';
    close.addEventListener('click', hideCard);
    close.addEventListener('pointerdown', (e) => e.stopPropagation());
    card.appendChild(close);
    (document.getElementById('canvasFrame') || document.body).appendChild(card);
  }
  card.querySelector('#fakeCardText').textContent = text || 'LEVEL COMPLETE';
  card.style.display = 'block';
}

export function hideCard() {
  if (card) card.style.display = 'none';
}

export function darkTick(g, events) {
  for (const ev of events) {
    if (ev.type === 'trap') {
      if (ev.kind === 'sputter') sfxSputter();
      else if (ev.kind === 'creak') sfxCrack();
      else if (ev.kind === 'card') showCard(ev.text);
    } else if (ev.type === 'respawn' || ev.type === 'retry' || ev.type === 'checkpoint' || ev.type === 'win') hideCard();
  }
  const s = g.level.screens[g.checkpoint];
  const w = g.mode === 'WALKING' && s.dark ? darkAt(s, g.walker.x) : null;
  blindHum(w && w.blind ? humAt(g.blocks, g.light.x, g.light.y) : -1);
}
