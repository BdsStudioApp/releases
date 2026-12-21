const _o0 = [
[/Google Gemini \(có tìm Google\)/g, 'Claude API (Anthropic, có tìm web)'],
[/Dùng khoá Gemini của anh\/chị – miễn phí trong hạn mức của Google\.?/g, 'Dùng khoá Claude API của anh/chị – có phí theo lượt (đã báo ở dòng chi phí).'],
[/Google Gemini, miễn phí/g, 'Claude API (có phí)'],
[/Google Gemini/g, 'Claude API'],
[/Gemini \+ Google/g, 'Claude + tìm web'],
[/Gemini \+ tìm Google/g, 'Claude + tìm web'],
[/Gemini tìm trên Google/g, 'Claude tìm trên web'],
[/Gemini đang tìm/g, 'Claude đang tìm'],
[/\+ tìm Google\)/g, '+ tìm web)'],
[/ trên Google…/g, ' trên web…'],
];
export const viaClaude = (est) => !!(est && (est.provider === 'claude_api' || est.switched_from === 'gemini'));
export function relabelText(s, est) {
if (!viaClaude(est)) return s;
let t = String(s == null ? '' : s);
for (const [re, to] of _o0) t = t.replace(re, to);
return t;
}
export function relabelAi(root, est) {
if (!root || !viaClaude(est) || typeof document === 'undefined') return;
const _o4 = document.createTreeWalker(root, 4 );
const _o2 = []; let _o1;
while ((_o1 = _o4.nextNode())) _o2.push(_o1);
for (const _o5 of _o2) { const _o3 = relabelText(_o5.nodeValue, est); if (_o3 !== _o5.nodeValue) _o5.nodeValue = _o3; }
}
export const frameOf = (el) => (el && el.closest && (el.closest('[role="dialog"]') || el.closest('.modal') || el.closest('section'))) || (el && el.parentElement && el.parentElement.parentElement) || el;
