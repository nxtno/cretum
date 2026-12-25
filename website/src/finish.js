// Cretum for BlackBerry 10, made by nxtno. MIT license.
// The light on the drawn phone, in the units of docs/passport/passport-se.svg: steel with soft bands and a bevelled edge,
// rounded bars between the rows of keys, domed keys. It lies above the drawing and takes no touches.
'use strict';
const FRAME = 'M57 12H1639A16 16 0 0 1 1655 28V2268A88 88 0 0 1 1567 2356H129A88 88 0 0 1 41 2268V28A16 16 0 0 1 57 12Z', GLASS = 'M61 118H1635V1780H61Z';
const ROWS = [1808, 1946, 2084], stops = list => list.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('');
const holes = ROWS.map(y => `M83 ${y}H1613A20 20 0 0 1 1633 ${y + 20}V${y + 97}A20 20 0 0 1 1613 ${y + 117}H83A20 20 0 0 1 63 ${y + 97}V${y + 20}A20 20 0 0 1 83 ${y}Z`).join('');
const keys = ROWS.map((y, r) => Array.from({ length: 10 }, (_, i) => r === 2 && i === 5 ? '' : [128 + i * 144, r === 2 && i === 4 ? 286 : 142]).filter(Boolean).map(([x, w]) =>
  `<path d="M${x + 5} ${y + 2}H${x + w - 5}Q${x + w} ${y + 2} ${x + w} ${y + 7}V${y + 34}Q${x + w / 2} ${y + 58} ${x} ${y + 34}V${y + 7}Q${x} ${y + 2} ${x + 5} ${y + 2}Z" fill="url(#f-dome)"/><path d="M${x + 6} ${y + 3.5}H${x + w - 6}" stroke="#fff" stroke-opacity=".3" stroke-width="2"/><path d="M${x + w} ${y + 6}V${y + 112}" stroke="#000" stroke-opacity=".7" stroke-width="4"/>`).join('')).join('');
module.exports = `<svg xmlns="http://www.w3.org/2000/svg" class="finish" viewBox="0 0 1696 2424" aria-hidden="true"><defs>
<linearGradient id="f-bands" x1="0" y1="0" x2="1" y2=".12">${stops([[0, '#000', .16], [.07, '#fff', .05], [.2, '#fff', .42], [.33, '#fff', .04], [.5, '#000', .09], [.66, '#fff', .1], [.8, '#fff', .38], [.92, '#000', .03], [1, '#000', .2]])}</linearGradient>
<linearGradient id="f-bar" x1="0" y1="0" x2="0" y2="1">${stops([[0, '#000', .3], [.2, '#fff', .5], [.45, '#fff', .15], [.75, '#000', .1], [1, '#000', .42]])}</linearGradient>
<linearGradient id="f-dome" x1="0" y1="0" x2="0" y2="1">${stops([[0, '#fff', .2], [1, '#fff', .02]])}</linearGradient>
<linearGradient id="f-edge" x1="0" y1="0" x2="1" y2="1">${stops([[0, '#fff', .95], [.3, '#fff', .35], [.55, '#fff', .75], [.8, '#fff', .25], [1, '#fff', .8]])}</linearGradient>
<linearGradient id="f-chin" x1="0" y1="0" x2="0" y2="1">${stops([[0, '#000', .16], [.14, '#fff', .28], [.5, '#fff', 0], [.82, '#000', .1], [.93, '#000', .34], [1, '#000', .55]])}</linearGradient>
<clipPath id="f-steel"><path clip-rule="evenodd" d="${FRAME}${GLASS}${holes}M549 43H599A21 22 0 0 1 599 87H549A21 22 0 0 1 549 43ZM1297 65A19 19 0 0 1 1335 65A19 19 0 0 1 1297 65ZM1453 36H1485A17 17 0 0 1 1502 53V77A17 17 0 0 1 1485 94H1453A17 17 0 0 1 1436 77V53A17 17 0 0 1 1453 36Z"/></clipPath></defs>
<g clip-path="url(#f-steel)"><path d="${FRAME}" fill="url(#f-bands)"/>
<rect x="41" y="1782" width="1614" height="26" fill="url(#f-bar)"/><rect x="41" y="1925" width="1614" height="21" fill="url(#f-bar)"/><rect x="41" y="2063" width="1614" height="21" fill="url(#f-bar)"/><rect x="41" y="2201" width="1614" height="155" fill="url(#f-chin)"/>
<path d="M57 17H1639A11 11 0 0 1 1650 28V2268A83 83 0 0 1 1567 2351H129A83 83 0 0 1 46 2268V28A11 11 0 0 1 57 17Z" fill="none" stroke="url(#f-edge)" stroke-width="5"/>
<path d="M57 26H1639V2268A74 74 0 0 1 1567 2342H129A74 74 0 0 1 55 2268V26Z" fill="none" stroke="#3d4142" stroke-opacity=".28" stroke-width="3"/></g>
<path d="M61 114H1635" stroke="#fff" stroke-opacity=".6" stroke-width="3"/>
${keys}</svg>`;
