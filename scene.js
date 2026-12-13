function street() {
  const skyline = Array.from({length:18}, (_,i)=>{
    const top = [143,112,155,109,131,74,137,107,118,132,103,114,79,107,136,99,80,132][i]
    return '<rect x="'+(i*36-12)+'" y="'+top+'" width="40" height="'+(197-top)+'" fill="'+(i%2?'#acd4cd':'#98c5c4')+'"/><rect x="'+(i*36-10)+'" y="'+(top+6)+'" width="32" height="'+(181-top)+'" fill="url(#window)"/>'
  }).join('')
  function bus(x,y,color,letter,scale) {
    return `<g transform="translate(${x} ${y}) scale(${scale})">
    <ellipse cx="121" cy="92" rx="119" ry="5" fill="#102c3290"/>
    <rect x="29" y="1" width="119" height="13" rx="6" fill="#fff8e0"/>
    <path d="M0 20Q0 8 11 8H221Q232 8 235 20L241 60V75Q239 82 231 82H6Q0 82 0 74Z" fill="${color}" stroke="#193844" stroke-width="2"/>
    <path d="M0 53H240V62H0Z" fill="#fff3d4"/>
    <g fill="#193844">
      <rect x="6" y="16" width="143" height="34" rx="5"/>
      <rect x="156" y="16" width="33" height="61" rx="3"/>
      <path d="M195 16H226Q232 16 232 23L237 50H195Z"/>
    </g>
    <g fill="#5797a4">
      ${[10,45,80,115].map(t=>'<rect x="'+t+'" y="20" width="30" height="26" rx="2"/>').join('')}
      <path d="M160 20H171V65H160ZM174 20H185V65H174ZM199 20H228L233 46H199Z"/>
    </g>
    <path d="M23 20L12 45H19L30 20ZM93 20L82 45H90L101 20ZM211 20L200 46H215L226 20Z" fill="#c7eeeb" opacity=".52"/>
    <g fill="#20333d">${[48,91,124,199].map(t=>'<path transform="translate('+t+' 23)" d="M2 23Q3 14 8 14A6 6 0 1 1 13 14Q18 15 20 23Z"/>').join('')}</g>
    <rect x="9" y="19" width="32" height="28" rx="3" fill="#172c35"/>
    <text x="25" y="41" text-anchor="middle" font-family="Arial,sans-serif" font-size="23" font-weight="900" fill="#fff8d5">${letter}</text>
    <path d="M5 76H240M151 60H153M237 29H245V40" stroke="#163039" fill="none" stroke-width="3"/>
    <path d="M3 65H9V72H3" fill="#c93d2c"/><path d="M230 65H240V72H230" fill="#ffeda1"/>
    ${[44,202].map(t=>'<circle cx="'+t+'" cy="80" r="15" fill="#132f36"/><circle cx="'+t+'" cy="80" r="8" fill="#e3ebdf"/><circle cx="'+t+'" cy="80" r="4" fill="#6e8d91"/>').join('')}
    </g>`
  }
  const tree=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 83V29L-18 8Q-24 -16 1 -24Q25 -23 20 12L4 30V83Z" fill="#326560"/><circle cx="-8" cy="2" r="21" fill="#5e9c68"/><circle cx="6" cy="-10" r="16" fill="#94bb6b"/><path d="M1 56V3M1 22L-12 11M1 36L14 17" stroke="#244d46" fill="none" stroke-width="3"/></g>`
  return `<svg class="street" viewBox="0 0 600 260" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
   <defs>
   <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#a8dfea"/><stop offset="1" stop-color="#fff4ce"/></linearGradient>
   <pattern id="window" width="9" height="12" patternUnits="userSpaceOnUse"><rect width="4" height="7" fill="#ecf5da" opacity=".62"/></pattern>
   </defs><path fill="url(#sky)" d="M0 0H600V210H0Z"/>
   <circle cx="437" cy="68" r="46" fill="#ffde76"/>
   <path d="M18 64Q22 50 48 50Q69 14 94 45Q123 43 123 59L147 64ZM324 93Q336 85 343 85Q350 53 381 71Q398 61 411 86L445 93ZM493 44Q504 37 519 37Q531 15 557 31Q584 30 587 44Z" fill="#fff8df"/>
   <path d="M248 41q9 0 12 6q3-7 12-7M283 30q6-1 10 4q5-7 10-6M292 52q8-1 11 5q6-8 11-7" fill="none" stroke="#43706d" stroke-width="2.4"/>
   ${skyline}
   <path d="M0 170Q180 122 364 170T600 160V207H0Z" fill="#78aa73"/>
   <path d="M0 181H600V210H0Z" fill="#ddecac"/>
   ${tree(24,117,1.05)}${tree(540,108,1.28)}${tree(587,124,.88)}${tree(151,133,.82)}
   <path d="M0 190H600V260H0Z" fill="#59777a"/><path d="M0 185H600" stroke="#fff6dd" stroke-width="9"/>
   <path d="M-10 220H600M18 251H600" stroke="#e6eee0" stroke-width="3" stroke-dasharray="33 29"/>
   <path d="M307 194V126Q307 82 338 82H360M307 126Q307 82 276 82H254" fill="none" stroke="#295053" stroke-width="4"/>
   <path d="M246 87H270M346 87H370" stroke="#295053" stroke-width="8" stroke-linecap="round"/>
   ${bus(318,116,'#ff874d','B',.99)}${bus(32,135,'#40c5a5','A',1.1)}
   </svg>`
}
