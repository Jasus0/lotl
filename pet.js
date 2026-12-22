/* Draws the egg / axolotl and its underwater scene. stage: -1 egg, 0 baby, 1 child, 2 teen, 3 grown up */
const STAGES = [['Baby',0],['Kind',5],['Teenie',15],['Erwachsen',35]];
const OUTFITS = [
  {id:'', name:'Nichts', lvl:1},
  {id:'bow', name:'Schleife', lvl:2},
  {id:'glasses', name:'Brille', lvl:3},
  {id:'flower', name:'Blume', lvl:4},
  {id:'phones', name:'Kopfhörer', lvl:6},
  {id:'crown', name:'Krone', lvl:8}
];
function wear(id){
  return {
    bow:`<g transform="translate(180 72)"><path d="M0 0C-12-18-34-20-34-4S-14 16 0 0C12-18 34-20 34-4S14 16 0 0" fill="#ffd03b"/><path d="M0 0c-10-5-20-6-30-3 6 12 20 12 30 3 10-5 20-6 30-3-6 12-20 12-30 3" fill="#d9a400"/><circle r="8" fill="#ffe58a"/></g>`,
    glasses:`<g fill="#ffffff30" stroke="#0c2c3a" stroke-width="5"><circle cx="146" cy="127" r="23"/><circle cx="214" cy="127" r="23"/><path d="M169 124q11-8 22 0" fill="none"/></g>`,
    flower:`<g transform="translate(228 84)" fill="#fff">${[0,72,144,216,288].map(a=>`<ellipse cy="-13" rx="9" ry="12" transform="rotate(${a})"/>`).join('')}<circle r="8" fill="#ffd03b"/></g>`,
    phones:`<path d="M104 132C98 48 262 48 256 132" fill="none" stroke="#0c2c3a" stroke-width="11"/><g fill="#ffd03b"><rect x="90" y="112" width="25" height="46" rx="12"/><rect x="245" y="112" width="25" height="46" rx="12"/></g><path d="M97 118v34M263 118v34" stroke="#d9a400" stroke-width="6" stroke-linecap="round"/>`,
    crown:`<path d="M140 80l-8-44 26 20 22-32 22 32 26-20-8 44q-40-12-80 0z" fill="#ffd03b"/><path d="M140 80q40-12 80 0l2-11q-42-12-84 0z" fill="#d9a400"/><g fill="#ff6d8d"><circle cx="132" cy="36" r="6"/><circle cx="180" cy="24" r="6"/><circle cx="228" cy="36" r="6"/></g>`
  }[id]||'';
}
function gills(len){
  const one=(a,l)=>`<g transform="translate(112 126) rotate(${a})"><path d="M8 0Q${-l*.5}-14 ${-l} 0Q${-l*.5} 12 8 6z" fill="#e8476f"/>${[.4,.68,.95].map(k=>`<path d="M${-l*k} 0l-6-12M${-l*k} 0l-6 12" stroke="#ff8ea6" stroke-width="5" stroke-linecap="round"/>`).join('')}</g>`;
  const side=one(34,len*.92)+one(4,len)+one(-28,len*.86);
  return `<g class="gill">${side}</g><g transform="translate(360 0) scale(-1 1)"><g class="gill">${side}</g></g>`;
}
/* face: 'rest', 'happy', 'eat' (mouth wide open), 'chew', 'oops' or 'dizzy'. The class names are the parts that move in the dance. */
const SIZE=[.72,.84,.95,1.04];
function axolotl(stage,outfit,face){
  const happy=face==='happy'||face==='chew', s=SIZE[stage], body=[.72,.86,1,1.1][stage], eye=[13,12,11,10.5][stage];
  const mouth={
    rest:'<path d="M160 144q20 18 40 0" fill="none" stroke="#8f1f3f" stroke-width="5" stroke-linecap="round"/>',
    happy:'<path d="M160 142q20 32 40 0z" fill="#8f1f3f"/><path d="M170 152q10 9 20 0-10-5-20 0z" fill="#ff6d8d"/>',
    eat:'<ellipse cx="180" cy="152" rx="17" ry="19" fill="#8f1f3f"/><ellipse cx="180" cy="163" rx="10" ry="6" fill="#ff6d8d"/>',
    oops:'<path d="M166 154q14-12 28 0" fill="none" stroke="#8f1f3f" stroke-width="5" stroke-linecap="round"/><path d="M238 96c8 11 9 19 0 20s-9-9 0-20z" fill="#8fe3f5"/>',
    dizzy:'<path d="M158 152q6-9 11 0t11 0 11 0 11 0" fill="none" stroke="#8f1f3f" stroke-width="5" stroke-linecap="round"/>',
    chew:'<g class="chomp"><ellipse cx="180" cy="149" rx="15" ry="8" fill="#8f1f3f"/></g>'}[face];
  const limb=d=>`<g transform="translate(180 170) scale(${body}) translate(-180 -170)">${d}</g>`;
  const e=x=>face==='dizzy'?`<path d="M${x-10} 117l20 20M${x+10} 117l-20 20" stroke="#0c2c3a" stroke-width="6" stroke-linecap="round"/>`:happy?`<path d="M${x-12} 130q12-16 24 0" fill="none" stroke="#0c2c3a" stroke-width="6" stroke-linecap="round"/>`
    :`<circle cx="${x}" cy="127" r="${eye}" fill="#0c2c3a"/><circle cx="${x+4}" cy="122" r="${eye*.36}" fill="#fff"/>`;
  return `<g transform="translate(180 252) scale(${s}) translate(-180 -252)">
  <g transform="translate(180 170) scale(${body}) translate(-180 -170)">
    <g class="tail"><path d="M206 226c44 14 78-4 82-44 2-16 20-14 20 2 2 56-52 86-112 66z" fill="#ff8ea6"/><path d="M288 182c2-16 20-14 20 2 1 26-10 47-28 59 10-18 13-40 8-61z" fill="#ffc0cd"/></g>
    <path d="M136 168c-14 30-14 84 44 84s58-54 44-84z" fill="#ff8ea6"/><path d="M154 180c-8 26-4 60 26 60s34-34 26-60z" fill="#ffd3dc"/>
    <g class="footL"><ellipse cx="152" cy="248" rx="19" ry="10" fill="#f4738f"/></g><g class="footR"><ellipse cx="208" cy="248" rx="19" ry="10" fill="#f4738f"/></g>
  </g>
  <g class="head">
  ${gills([34,44,54,64][stage])}
  <path d="M100 128c0-42 36-62 80-62s80 20 80 62-38 54-80 54-80-12-80-54z" fill="#ff9db2"/>
  <path d="M102 140c6 32 42 42 78 42s72-10 78-42c-14 20-44 28-78 28s-64-8-78-28z" fill="#f4738f" opacity=".55"/>
  <path d="M124 92c12-12 30-17 48-18" stroke="#ffd3dc" stroke-width="8" stroke-linecap="round" fill="none"/>
  ${stage>1?'<g fill="#f4738f"><circle cx="196" cy="84" r="4"/><circle cx="212" cy="91" r="5"/><circle cx="226" cy="102" r="3.5"/></g>':''}
  <ellipse cx="124" cy="146" rx="11" ry="7" fill="#ff6d8d"/><ellipse cx="236" cy="146" rx="11" ry="7" fill="#ff6d8d"/>
  ${e(146)}${e(214)}
  ${mouth}
  ${wear(outfit)}</g>
  ${limb('<g class="armL"><path d="M140 190c-20 4-28 18-22 26s20 0 28-10z" fill="#f4738f"/></g><g class="armR"><path d="M220 190c20 4 28 18 22 26s-20 0-28-10z" fill="#f4738f"/></g>')}</g>`;
}
function egg(cracked){
  return `<g><ellipse cx="180" cy="184" rx="58" ry="70" fill="#ffd3dc"/><path d="M130 220c30 24 82 18 104-20 8 30-16 54-54 54-22 0-40-12-50-34z" fill="#ff9db2"/><g fill="#ff8ea6"><circle cx="158" cy="160" r="11"/><circle cx="204" cy="146" r="8"/><circle cx="198" cy="190" r="13"/><circle cx="150" cy="204" r="7"/></g><path d="M146 140c6-10 14-14 22-16" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none"/>
  ${cracked?'<path d="M124 178l18-12 14 16 18-18 16 18 18-16 28 14" fill="none" stroke="#8f1f3f" stroke-width="5" stroke-linejoin="round"/>':''}</g>`;
}
const NOTE='<path d="M0 0c-7-3-14 1-14 6s7 8 12 5c4-2 5-5 5-9v-24l13 5v-9l-16-6z"/>', HEART='<path d="M0 6C-16-6-9-18 0-9 9-18 16-6 0 6z"/>';
const FLY=[[58,150,NOTE,'#ffd03b',0],[304,140,HEART,'#ff8ea6',.3],[92,96,HEART,'#ff8ea6',.9],[276,92,NOTE,'#ffffff',1.2],[46,196,NOTE,'#7fe3d4',1.7],[318,190,NOTE,'#ffd03b',2.1],[120,70,NOTE,'#ffffff',2.5],[250,64,HEART,'#ff8ea6',2.8]];
/* Close-up of the head, for the quiz and the outfit picker. */
function portrait(stage,outfit,face){
  const s=SIZE[stage];
  return `<svg viewBox="${180-128*s} ${252-238*s} ${256*s} ${168*s}" aria-hidden="true">${axolotl(stage,outfit,face)}</svg>`;
}
const STAR='<path d="M0-13l4 8 9 1-6.500 6 1.500 9-8-4-8 4 1.500-9L-13-4l9-1z"/>';
/* What the pet does when it is tapped: [animation, what it says, sound] */
const POKES=[['p-wiggle','Hihi!','giggle'],['p-hop','Wheee!','boing'],['p-bubble','Blub blub!','blub'],['p-spin','Look at me!','whoosh'],['p-wiggle','That tickles!','giggle'],['p-hop','You are great!','boing'],['p-bubble','I like you!','blub'],['p-spin','Let\'s dance!','whoosh']];
/* mood: '' resting, 'p-…' tapped, 'happy', 'eat', 'chew', 'dance', 'crack' (egg about to hatch). move: which of the 3 dances */
function scene(stage,outfit,mood,move){
  const weed=(x,h,c)=>`<path d="M${x} 270c-16-${h*.3} 14-${h*.45} 0-${h*.7}s10-${h*.2} 4-${h*.3}c18 ${h*.25} 6 ${h*.4} 14 ${h*.6}s-2 ${h*.3} 2 ${h*.4}z" fill="${c}"/>`;
  return `<svg viewBox="0 0 360 285" role="${stage<0?'img':'group'}" aria-label="${stage<0?'Ein Ei am Meeresgrund':'Dein Axolotl'}">
  <path d="M129-410L10 280h70L151-410zM176-410L200 280h80L185-410z" fill="#fff" opacity=".07"/>
  <path d="M0 212c50-36 90-20 130-12s90-34 140-14 60 4 90-6v110H0z" fill="#0a5067"/>
  ${weed(34,150,'#1c8f7a')}${weed(56,100,'#2fb08d')}${weed(312,120,'#1c8f7a')}${weed(334,170,'#2fb08d')}
  <path d="M0 254c70-20 130-12 190-10s120-10 170 2v44H0z" fill="#e9c98a"/><path d="M0 268c90-14 230 6 360-8v30H0z" fill="#d6ae66"/>
  <path d="M66 262c0-18 14-24 28-22s24 10 24 24z" fill="#3a7384"/><path d="M76 252c4-6 10-8 17-7" stroke="#74a9b6" stroke-width="4" stroke-linecap="round" fill="none"/>
  <g fill="none" stroke="#fff" stroke-width="2.5"><circle class="bub" cx="76" cy="190" r="7" opacity=".6"/><circle class="bub" style="animation-delay:-3s" cx="286" cy="170" r="5" opacity=".6"/><circle class="bub" style="animation-delay:-5s" cx="300" cy="210" r="9" opacity=".6"/></g>
  <ellipse cx="180" cy="259" rx="80" ry="8" fill="#a9803f" opacity=".5"/>
  <g class="${{dance:'dance d'+(move||1),crack:'crack',eat:'still',chew:'still'}[mood]||(mood?.startsWith('p-')?mood:'bob')}"><g class="whole" ${stage<0?'':'data-poke tabindex="0" role="button" aria-label="Axolotl antippen"'}>${stage<0?egg(mood==='crack'):axolotl(stage,outfit,{happy:'happy',dance:'happy',eat:'eat',chew:'chew','p-wiggle':'happy','p-hop':'happy','p-spin':'happy','p-bubble':'eat','p-dizzy':'dizzy'}[mood]||'rest')}</g></g>
  ${mood==='eat'?`<g transform="translate(180 ${252-104*SIZE[stage]})"><g class="snack"><g transform="scale(1.9) translate(-12 -13)"><path d="M20 6C12 2 4 7 4 14c0 4 3 7 7 7l1-4c-2 0-3-1-3-3 0-4 4-6 11-4z" fill="#ff9b6b"/><path d="M11 21l5 1-4-5z" fill="#e8683a"/><circle cx="16" cy="7" r="1.3" fill="#0c2c3a"/></g></g></g>`:''}
  ${mood==='p-bubble'?[[172,0,8],[188,.12,12],[166,.26,6],[196,.36,9],[180,.5,14],[204,.62,7]].map(([x,t,r])=>`<circle class="blow" style="animation-delay:${t}s" cx="${x}" cy="${252-104*SIZE[stage]}" r="${r}" fill="#ffffff40" stroke="#fff" stroke-width="2.5"/>`).join(''):''}
  ${mood==='p-dizzy'?`<g transform="translate(180 ${252-206*SIZE[stage]})">${[0,1,2].map(i=>`<g class="orbit" style="animation-delay:${-i*.4}s" fill="#ffcf33">${STAR}</g>`).join('')}</g>`:''}
  ${mood==='dance'?FLY.map(([x,y,p,c,t])=>`<g transform="translate(${x} ${y})"><g class="fly" style="animation-delay:${t}s" fill="${c}">${p}</g></g>`).join(''):''}</svg>`;
}
