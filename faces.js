// Registered to the original 820-unit group portrait. Hands, feet, fabric and shadows stay in contact.
function crewLights(id){
 return `<svg class="faces" aria-hidden="true" viewBox="0 0 820 820">
 <defs>
  <radialGradient id="${id}shade"><stop offset=".72" stop-color="#120a04"/><stop offset="1" stop-color="#140d07" stop-opacity="0"/></radialGradient>
  <radialGradient id="${id}glass" cx="65%" cy="64%" r="66%"><stop stop-color="#fffbed"/><stop offset=".73" stop-color="#edd1b4"/><stop offset="1" stop-color="#976748"/></radialGradient>
  <radialGradient id="${id}led"><stop stop-color="#fffaab"/><stop offset=".28" stop-color="#ffbd3a"/><stop offset="1" stop-color="#ff5f11" stop-opacity="0"/></radialGradient>
  <g id="${id}pupil"><ellipse rx="15" ry="18" fill="#492d20"/><ellipse cx="1" cy="-1" rx="12" ry="15" fill="#211619"/><ellipse cx="-6" cy="-10" rx="5.8" ry="4.7" fill="#fffcf2"/><circle cx="7" cy="6" r="2.5" fill="#bb987a"/></g>
 </defs>
 <g transform="translate(438 333) rotate(-16)">
  <ellipse rx="106" ry="67" fill="url(#${id}shade)"/>
  <g class="gaze"><g class="blink litEyes" fill="#fff3d2">
   <rect x="-52" y="-25" width="20" height="50" rx="10"/><rect x="32" y="-25" width="20" height="50" rx="10"/>
  </g></g>
 </g>
 <g transform="translate(488 132) rotate(17)">
  <rect x="-56" y="-34" width="112" height="68" rx="16" fill="#1a0e07"/>
  <path class="byteMark litEyes" d="M-21 -16L-36 0L-21 16M21 -16L36 0L21 16" fill="none" stroke="#fff5db" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
  <path class="slash" d="M4 -14 L-4 14" stroke="#ff8436" stroke-width="6" stroke-linecap="round"/>
 </g>
 <circle class="signalLight" cx="525" cy="22" r="31" fill="url(#${id}led)"/>
 <g class="loupes">
  <g transform="translate(235 265) rotate(-14)"><ellipse rx="25" ry="25" fill="url(#${id}glass)"/><g class="pupils"><use href="#${id}pupil"/></g></g>
  <g transform="translate(293 225) rotate(-24)"><ellipse rx="23" ry="25" fill="url(#${id}glass)"/><g class="pupils"><use href="#${id}pupil"/></g></g>
 </g>
 <g transform="translate(659 333) rotate(17)">
  <rect x="-56" y="-37" width="112" height="74" rx="19" fill="#211308"/>
  <g class="fluxEyes litEyes" fill="#fff2c6">
   <rect x="-39" y="-19" width="16" height="38" rx="8"/><rect x="22" y="-19" width="16" height="38" rx="8"/>
  </g>
 </g>
 <circle class="signalLight mint" cx="706" cy="189" r="25" fill="url(#${id}led)"/>
 <g transform="translate(205 502) rotate(-23)">
  <ellipse class="aperture" rx="36" ry="37" fill="none" stroke-width="4" stroke="#fff1b4" stroke-dasharray="12 22 4 32"/>
  <ellipse class="reflection" rx="26" ry="25" fill="url(#${id}led)"/>
  <path class="range" d="M-50 -19V-48H-21 M50 -19V-48H21 M-50 19V48H-21 M50 19V48H21" stroke="#fff6de" stroke-width="4" fill="none"/>
 </g>
 </svg>`;
}
function followEyes(figure,x,y){
 figure.style.setProperty('--look-x',x);
 figure.style.setProperty('--look-y',y);
}
