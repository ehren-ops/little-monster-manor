// Letters have different shapes (p hangs low, b stands tall, o is short), so centering the text box
// leaves many of them looking off center. Nudge each one up by where its ink really sits in the font.
const SEL = '.tile,.bigletter,.bignum,.slot,.wordcard,.wcard,.choice,.nbox';
// distance of the ink's middle below the box's middle, in em: [tall and hanging, hanging, tall, t, short]
const DROP = { Andika: [0.145, 0.28, 0.035, 0.1, 0.17], Fredoka: [0.115, 0.225, 0.01, 0.04, 0.12] };
function drop(text, font) {
  const d = DROP[/^\W*Andika/.test(font) ? 'Andika' : 'Fredoka'];
  const tall = /[A-Z0-9bdfhijkl?]/.test(text), low = /[gjpqy]/.test(text);
  return d[tall && low ? 0 : low ? 1 : tall ? 2 : text.indexOf('t') >= 0 ? 3 : 4];
}
function fix(el) {
  const text = el.textContent.trim(), first = el.firstElementChild;
  if (!/^[A-Za-z0-9?:]+$/.test(text) || (first && first.className === 'ink' && el.childNodes.length === 1)) return;
  if ([].some.call(el.children, c => c.tagName !== 'B')) return; // pictures and captions stay as they are
  const ink = document.createElement('span'); ink.className = 'ink';
  while (el.firstChild) ink.appendChild(el.firstChild);
  ink.style.top = '-' + drop(text, getComputedStyle(el).fontFamily) + 'em';
  el.appendChild(ink);
}
export function centerLetters(root) {
  const run = () => [].forEach.call(root.querySelectorAll(SEL), fix);
  new MutationObserver(run).observe(root, { childList: true, subtree: true });
  run();
}
