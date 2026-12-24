import { svgIcon } from "./icons.js";

// Decorative orbit map. All artwork stays local, including the dot pattern.
export function globeArt() {
  const satellites = [
    [105, 73, "message", "#2469ef", -8], [365, 37, "github", "#202b45", 9],
    [161, 172, "terminal", "#754aea", -6], [435, 142, "send", "#049c90", 8],
  ];
  return `<svg class="globe-art" viewBox="0 0 540 220" aria-hidden="true">
    <defs>
      <radialGradient id="ocean" cx=".3" cy=".22" r=".85">
        <stop stop-color="#fcffff"/><stop offset=".74" stop-color="#deeeff"/><stop offset="1" stop-color="#a8ceff"/>
      </radialGradient>
      <pattern id="land" width="3.7" height="3.7" patternUnits="userSpaceOnUse">
        <circle cx="1.85" cy="1.85" r="1.45" fill="#387ff5"/>
      </pattern>
      <clipPath id="rim"><circle r="91"/></clipPath>
      <linearGradient id="orbit"><stop stop-color="#5187ff" stop-opacity="0"/><stop offset=".27" stop-color="#5187ff"/><stop offset=".65" stop-color="#885fff"/><stop offset="1" stop-color="#5187ff" stop-opacity="0"/></linearGradient>
    </defs>
    <g fill="none" stroke="url(#orbit)" stroke-width="1.1">
      <ellipse cx="271" cy="110" rx="251" ry="60" transform="rotate(-10 271 110)" opacity=".5"/>
      <ellipse cx="271" cy="110" rx="226" ry="55" transform="rotate(14 271 110)" stroke-dasharray="4 5" opacity=".6"/>
      <path d="M6 158 Q231 -54 526 94 M0 91 Q245 252 544 102" opacity=".32"/>
    </g>
    <g transform="translate(271 110) rotate(-13)">
      <circle r="100" fill="none" stroke="#77adfc" stroke-dasharray="1 5"/>
      <circle class="sphere" r="91" fill="url(#ocean)" stroke="#85b4ff" />
      <g clip-path="url(#rim)">
        <g stroke="#92baf7" stroke-width=".65" fill="none">
          ${[19,38,55,69,81,88].map(r=>`<ellipse rx="${r}" ry="91"/>`).join("")}
          ${[-80,-65,-48,-30,-11,9,30,50,67,81].map(y=>`<path d="M-96 ${y}q96 22 192 0"/>`).join("")}
        </g>
        <path fill="url(#land)" d="M-100 -23L-72 -29 -69 -37 -65 -39 -66 -31 -56 -31 -52 -40 -43 -42 -43 -49 -57 -45 -48 -63 -34 -70 -13 -75 -17 -63 -30 -56 -25 -52 -12 -59 5 -58 7 -67 31 -69 51 -63 62 -57 81 -54 88 -32 79 -32 76 -20 67 -13 66 -30 60 -28 56 -16 48 -14 50 -7 55 -3 51 5 41 10 38 16 42 25 37 28 28 17 26 24 31 37 25 33 19 15 12 13 4 26 1 35 -6 24 -8 12 -19 9 -26 2 -31 3 -24 14 -36 22 -45 14 -48 0 -60 -5 -52 -11 -42 -6 -43 -16 -58 -15 -64 -21 -68 -12 -74 -18 -85 -13Z
          M-91 -11L-75 -13 -65 -7 -59 -4 -50 -5 -45 12 -38 23 -30 22 -36 33 -44 39 -42 50 -56 70 -64 67 -69 49 -76 42 -79 27 -95 25Z
          M-36 54L-32 44 -31 56 -37 63Z M64 0L74 -13 72 -4 66 2Z M53 17L59 28 55 25Z M30 35L40 40 45 33 56 39 51 46 34 43Z M36 65L46 56 54 56 58 50 71 53 79 74 61 85 53 73 34 75Z M-63 -67L-78 -47 -80 -57Z"/>
      </g>
    </g>
    <g fill="none" stroke="url(#orbit)">
      <path d="M8 139C113 246 524 89 512 59" stroke-width="1.6"/>
      <path d="M37 63C89 134 431 220 494 126" stroke-dasharray="4 4"/>
    </g>
    ${[[76,159],[206,123],[321,134],[404,82],[242,48],[349,187],[466,53]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i%2?4.6:3.7}" fill="${i%3?"#387dff":"#9262fa"}" stroke="white" stroke-width="1.6"/>`).join("")}
    ${satellites.map(([x,y,name,color,angle])=>`<g transform="translate(${x} ${y}) rotate(${angle})">
      <rect class="satellite" x="-21" y="-21" width="42" height="42" rx="12" fill="white" stroke="#d8e7ff"/>
      ${svgIcon(name,-11,-11,22,color)}</g>`).join("")}
  </svg>`;
}
