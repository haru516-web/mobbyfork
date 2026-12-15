/* Transparent, layered sets behind the actual 3D toys. No requests for external artwork. */
window.MobbyQuizSets = (() => {
    'use strict';
    const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
    const sides=draw=>draw(0)+`<g transform="translate(720 0) scale(-1 1)">${draw(1)}</g>`;
    const palettes={
        school:[['75cafa','f6fde7'],['69c8f5','fff7da'],['70cbe4','e5ffee'],['64c1f2','fffbcc'],['7cb5ec','ffebba'],['a49be2','ffd49c'],['df8ea7','ffcc84'],['8576c2','ffb28f']],
        love:[['5840a5','b688db'],['5244aa','b37cce'],['443e94','e38fc3'],['30377e','a06ed2'],['303274','945cd6'],['362868','c152aa'],['3b2f89','ffa0bd'],['bb62a6','ffbddc']],
        romance:[['f9b4ce','fff6dc'],['faa6b8','ffebc2'],['ffaabd','fff2d6'],['f6889b','ffe4ac'],['da82ac','ffc988'],['bc8ed5','ffccb6'],['ae77bb','ffa9b2'],['8b62bb','ffabcd']],
        night:[['171538','913e73'],['151548','b44972'],['171949','8f54bb'],['221345','ba338c'],['100e3a','564cc4'],['180f44','bc376d'],['321942','e35a82'],['552051','fd9c75']]
    };
    function stars(n){
        return repeat(n,i=>`<path transform="translate(${(23+83*i)%720} ${(91+i*43)%218}) scale(${.43+(i%5)*.18})" fill="${i%3?'#fffde2':'#ffd578'}" d="M0-9Q1-1 7 0Q1 1 0 9Q-1 1-7 0Q-1-1 0-9"/>`);
    }
    function city(){
        return [0,1].map(row=>`<g fill="${row?'#302254':'#54417c'}">
            ${repeat(17,i=>{
                const h=40+((i*41+row*23)%78)-row*27;
                return `<g transform="translate(${i*47-25*row} ${226-h})">
                    <rect width="41" height="${h+12}" rx="3"/>
                    <path d="M4 1v-8h16v8"/>
                    ${repeat(Math.floor(h/16),j=>repeat(3,k=>(j*3+i+k)%5?`<rect fill="${['#fda6bd','#a09dff','#ffda83'][(k+j+i)%3]}" x="${k*11+5}" y="${j*15+5}" width="6" height="7" rx="1"/>`:''))}
                </g>`;
            })}
        </g>`).join('');
    }
    function classroom(){
        const windows=sides(i=>`<g>
            <g fill="#fff9e9" opacity=".82" transform="translate(${i?40:3} ${i?24:44})">
                <rect y="40" width="173" height="29" rx="15"/><circle cx="43" cy="39" r="27"/><circle cx="94" cy="31" r="36"/><circle cx="127" cy="47" r="22"/>
            </g>
            <path d="M0 186q17-48 56-28q28-61 72-24q44-37 78 0q40-7 59 47v49H0Z" fill="#81c8ab"/>
            <path d="M0 196q21-38 57-14q23-27 50-3q44-35 92-6l48 64H0" fill="#72b79d"/>
            <path d="M136 0v212M0 131h247" stroke="#fff9dc" stroke-width="10"/>
            <path d="M0 0h62Q64 63 13 143L42 222H0" fill="#faf0cc"/>
            <path d="M18 0q0 84-15 130M37 0q0 61-21 102" fill="none" stroke="#f1ce93" stroke-width="6"/>
            <path d="M0 132l27-5" stroke="#eaa85e" stroke-width="15"/>
        </g>`);
        return windows+`<path d="M0 0H720L450 237H0Z" fill="#fff7cb" opacity=".15"/>
            <rect x="208" y="0" width="304" height="220" fill="#ffeab4"/>
            <rect x="223" y="46" width="274" height="151" rx="5" fill="#987355"/>
            <rect x="228" y="51" width="264" height="138" fill="#45877f"/>
            <path d="M223 194h274" stroke="#cb9758" stroke-width="11"/>
            <g opacity=".79" stroke="#fff" fill="none" stroke-width="3">
              <path d="M246 83l33-14-12 28-4-12-17-2 33-14M251 108l-6 5m-3 5-4 4M447 77q11-20 23-1l-9 24q-4-15-14-23M447 78q-12-15-19 1l15 21 17-11"/>
              <path d="M241 157q14-12 29 0t29 0M460 140h21m-17 10h13"/>
            </g>
            <circle cx="360" cy="27" r="21" fill="ivory" stroke="#865e48" stroke-width="5"/>
            <g stroke="#865e48" stroke-linecap="round">
                <path class="mq-minute" d="M360 12v15" stroke-width="2.6"/>
                <path class="mq-hour" d="M360 16v11" stroke-width="4"/>
            </g>
            <path fill="#caa377" d="M0 209h720v32H0z"/><path fill="#ffe7aa" d="M0 209h720v11H0z"/>
            <path fill="#f6ca85" d="M0 229h720v71H0z"/>
            <g fill="none" stroke="#d7945e" stroke-width="2" opacity=".5"><path d="M0 248h720M0 276h720"/>
            ${repeat(10,i=>`<path d="M${i*88-36} 229l${(i-4.5)*20} 80"/>`)}</g>
            <path d="M0 215h258L123 300H0" fill="#fff8c9" opacity=".35"/>`;
    }
    function hearts(x,y,r,color){
        return `<path transform="translate(${x} ${y}) scale(${r})" fill="${color}" d="M0 10L-10 0Q-14-12-5-11Q-2-11 0-7Q3-14 9-10Q15-6 10 0Z"/>`;
    }
    function room(){
        return `<g opacity=".91">${stars(23)}</g>
            <path d="M216 222V136a144 144 0 0 1 288 0v86" fill="#292355" opacity=".78" stroke="#dba4fd" stroke-width="10"/>
            <path d="M229 219V136a131 131 0 0 1 262 0v83" fill="none" stroke="#ffc0e3" stroke-width="3"/>
            <path d="M406 18a44 44 0 1 0 36 61 49 49 0 0 1-36-61" fill="#fff0a3"/>
            ${sides(i=>`<g>
                <path d="M${125+i*31} 0v90M${64+i*31} 0v124" stroke="#ffdef8" stroke-width="2"/>
                ${hearts(125+i*31,91,1.52,'#ff86ba')}
                <path d="M0 196h212v35H0z" fill="#9564b9"/>
                <rect x="13" y="202" width="92" height="23" rx="8" fill="#683e87"/>
                <g fill="#ffadd2"><rect x="21" y="151" width="17" height="45" rx="4"/><rect x="39" y="139" width="24" height="57" rx="4" fill="#92e0f2"/><rect x="65" y="162" width="18" height="34" rx="3" fill="#ffda8f"/></g>
                <path d="M${64+i*31} 106l6 13 15 1-11 11 3 15-13-7-13 7 3-15-11-11 15-1Z" fill="#ffe597"/>
                <path d="M0 182q31-26 59-5t68-4q48-23 85 14v46H0" fill="#8057ac" opacity=".6"/>
            </g>`)}
            <path d="M0 227h720v80H0" fill="#665292"/>
            <path d="M0 237h720" stroke="#e899f8" stroke-width="3"/>
            <ellipse cx="360" cy="281" rx="291" ry="39" fill="#b184d4"/>
            <ellipse cx="360" cy="281" rx="263" ry="32" fill="none" stroke="#dda5ef" stroke-width="3"/>`;
    }
    function garden(){
        const blossom=(x,y,r,c)=>`<g transform="translate(${x} ${y}) scale(${r})">
          ${repeat(5,i=>`<ellipse fill="${c}" cy="-12" rx="9" ry="13" transform="rotate(${i*72})"/>`)}
          <circle r="7.7" fill="#ffbd57"/></g>`;
        return `<ellipse cx="396" cy="146" rx="103" ry="102" fill="#fffad5" opacity=".67"/>
            <path d="M0 181q98-78 199-30t195 15q220-59 326-31v114H0" fill="#ffcbba"/>
            ${sides(i=>`<g>
                <path d="M0 209q83-110 210-34l58 58H0" fill="#8ccfb6"/>
                <path d="M0 164h240m-240 26h240" stroke="#fff4e0" stroke-width="11"/>
                ${repeat(6,j=>`<path transform="translate(${j*41} 0)" fill="#fff5de" d="M0 220v-73l10-13 10 13v73"/>`)}
                <path d="M226 217V130A135 135 0 0 1 360 -5" stroke="#fff7df" fill="none" stroke-width="18"/>
                <path d="M200 213q28-75 0-118q8-79 119-95" stroke="#5aa88f" stroke-width="11" fill="none"/>
                ${repeat(6,j=>blossom(212+j*6,114-j*24,.48+j*.087,j%2?'#fff4cb':'#f56f97'))}
                <path d="M0 146q28 16 54 7t92 57l57 51H0" fill="#559c86"/>
                ${repeat(7,j=>blossom(j*26,174+(j%2)*22+j*7,.5+(j%3)*.24,['#ff99ac','#fff7dc','#fc627d'][(i+j)%3]))}
            </g>`)}
            <path d="M0 226h720v76H0Z" fill="#ffdcbb"/>
            <path d="M237 226h246l105 74H132Z" fill="#fff0d8"/>
            ${repeat(28,i=>`<ellipse cx="${(i*79)%720}" cy="${234+(i*11)%66}" rx="9" ry="4" fill="${i%2?'#ff96b5':'#fff'}"/>`)}
            ${hearts(155,104,.96,'#fff8d7')+hearts(535,76,1.08,'#ff709c')}`;
    }
    function lounge(){
        return `${stars(34)}<svg width="720" height="226" overflow="hidden">${city()}</svg>
          <path d="M0 224h720v78H0" fill="#44214a"/>
          <path d="M0 226h720M0 282h720" stroke="#ff9b72" stroke-width="3"/>
          ${sides(()=>`<g>
              <path d="M0 0h256Q173 102 47 149l30 103H0" fill="#671943"/>
              <path d="M0 0h184Q142 92 24 141l9 108H0" fill="#962b58"/>
              <path d="M0 0h87Q86 73 3 142" fill="#b43c6f"/>
              <path d="M0 146l54-8" stroke="#ffc969" stroke-width="16"/>
              <path d="M245 0Q175 95 45 148" stroke="#ffcc81" stroke-width="4" fill="none"/>
              <path d="M218 0h28l230 252H323Z" fill="#ffe2ad" opacity=".18"/>
              <path d="M121 0v55M174 0v96" stroke="#fdba64" stroke-width="2"/>
              <path d="M174 74l11 20-11 20-11-20Z" fill="#ffe7bc"/>
              <path d="M121 47l14 22-14 22-14-22Z" fill="#ffb752"/>
          </g>`)}
          <ellipse cx="360" cy="250" rx="291" ry="33" fill="#ef6f96" opacity=".27"/>`;
    }
    // Extend the sides on wider displays without stretching the center of the set.
    function wings(theme){
        const floor={school:'#f6ca85',love:'#665292',romance:'#ffdcbb',night:'#44214a'}[theme];
        const view={
            school:`<rect x="-710" y="0" width="712" height="229" fill="#ffebb6"/>
              ${repeat(5,i=>`<rect x="${-140-i*141}" y="24" width="113" height="166" fill="#f5d998" rx="5"/>
                <rect x="${-134-i*141}" y="31" width="100" height="152" rx="4" fill="#a4d8ea"/>
                <path d="M${-84-i*141} 31v152m-50-67h100" fill="none" stroke="#fffae8" stroke-width="6"/>`)}
              <path d="M-720 223H0" stroke="#caa377" stroke-width="11"/>
              <path d="M-720 248H0M-720 276H0" stroke="#d7945e" opacity=".5" stroke-width="2"/>`,
            love:`<path d="M-720 224H0" stroke="#935abc" stroke-width="8"/>
              <path d="M-720 237H0" stroke="#e899f8" stroke-width="3"/>`,
            romance:`<path fill="#8ccfb6" d="M-720 228v-68q200-56 370 11Q-152 100 0 164v64Z"/>
              <path d="M-720 164H0M-720 190H0" stroke="#fff4e0" stroke-width="11"/>
              <path d="M-720 203H0" stroke="#ff84a6" stroke-width="31" stroke-linecap="round" stroke-dasharray="1 32"/>`,
            night:`<rect x="-720" width="721" height="228" fill="#731b4a"/>
              <path d="M-720 114H0" stroke="#992c59" stroke-width="228" stroke-dasharray="65 10"/>
              <path d="M-720 226H0M-720 282H0" stroke="#ff9b72" stroke-width="3"/>`
        }[theme];
        return sides(()=>`<rect x="-720" y="227" width="721" height="80" fill="${floor}"/>${view}`);
    }
    function special(theme){
        const icon={
            school:`<path d="M-30 0L28-21 7 19-7 6Z" fill="#fffaf7" stroke="#668dce" stroke-width="2"/>
              <path d="M-7 6L28-21-2 9l-5 9Z" fill="#709fda"/>`,
            love:hearts(0,0,1.85,'#ffaddd'),
            romance:`<g fill="#fff4ea"><ellipse rx="14" ry="8" transform="rotate(-41)"/><ellipse rx="6" ry="10" cx="25" cy="-18" transform="rotate(20)"/></g>`,
            night:`<path d="M-21-6L-13-16H13L21-6 0 19Z" fill="#9cf7f2"/>
              <path d="M-10-6L0-16 10-6 0 19Z" fill="#fff6e0"/>`
        }[theme];
        return sides(()=>`<g transform="translate(179 115) scale(.82)">${icon}</g>
            <g transform="translate(44 110) scale(.56)">${icon}</g>`);
    }
    function scene(theme){
        const trim=theme==='night'?'#ffe9a1':theme==='love'?'#ffabd8':'#fff4d2';
        const garland=repeat(15,i=>{
            const x=24+i*48,y=16+39*Math.sin(Math.PI*x/720);
            if(theme==='school')return `<path fill="${['#ff6e7b','#ffc441','#73b8ff','#86dbb5'][i%4]}" d="M${x-18} ${y}h36l-18 34Z"/>`;
            if(theme==='romance')return hearts(x,y+10,.945,i%2?'#f74b79':'#fff8ce');
            return `<circle cx="${x}" cy="${y+8}" r="8" fill="${i%2?trim:'#fff'}"/><circle cx="${x}" cy="${y+8}" r="13" fill="${trim}" opacity=".25"/>`;
        });
        const art={school:classroom,love:room,romance:garden,night:lounge}[theme]();
        return `<svg class="mq-set" viewBox="0 0 720 300" preserveAspectRatio="none" aria-hidden="true">
           ${wings(theme)}
           ${art}
           <g class="mq-garland"><path d="M0 16Q360 94 720 16" stroke="${trim}" fill="none" stroke-width="3"/>${garland}</g>
           <g class="mq-stars">${stars(24)}</g>
           <g class="mq-special">${special(theme)}</g>
        </svg>`;
    }
    return {scene,palettes};
})();
