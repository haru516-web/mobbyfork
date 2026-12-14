/* 16stan / product viewer. No connection to LINE, analytics, or server APIs. */
window.StanKey = (() => {
    'use strict';
    const {icon,escape,drag}=StanPlay;
    const {clamp,reduced,embedded}=StanToy;
    const {sin,cos,PI,abs,round,max,min}=Math, turn=2*PI;
    const sheet='/16stan/key-scenes.webp';
    // Fractional print windows, in source photo coordinates. The originals have no alpha channel.
    const crops=[[.212,.364,.553,.54],[.21,.36,.55,.54]];
    const scenes=[
        // label, anchor x/y, plate width, rest angle, concert and warm light
        ['クリア鑑賞',.500,.085,.593,0,0,.15],
        ['痛バ',.498,.354,.422,-.052,0,.83],
        ['トートバッグ',.487,.369,.416,.054,0,.4],
        ['スマホケース',.587,.469,.342,.145,0,0],
        ['ライブ会場',.500,.084,.571,-.06,1,.22]
    ];
    const short=['クリア','痛バ','トート','スマホ','ライブ'];
    const sparkle='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0C13.5 9 15 10.5 24 12 15 13.5 13.5 15 12 24 10.5 15 9 13.5 0 12 9 10.5 10.5 9 12 0" fill="currentColor"/></svg>';
    const bag='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.9" aria-hidden="true"><path d="M4.5 7h15L21 21H3L4.5 7ZM8.5 10V6a3.5 3.5 0 1 1 7 0v4"/></svg>';
    const pathOut='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 19 19 5M6 5h13v13"/></svg>';
    let bundle;
    function engine(){
        if(!bundle)bundle=new Promise(resolve=>{
            const js=document.createElement('script');
            js.onload=()=>resolve(window.StanKeyGL);
            js.onerror=()=>resolve(null);
            js.src='/16stan/key-gl.js';
            document.head.appendChild(js);
        });
        return bundle;
    }
    function loadImage(img,url){
        return new Promise(resolve=>{
            img.onload=()=>resolve(true);
            img.onerror=()=>resolve(false);
            img.decoding='async';img.src=url;
        });
    }
    // The Payment Link is shared by all diagnostics. Send only a stable type code for reconciliation.
    function checkout(base,code){
        const url=new URL(base);
        const letter={こ:'ko',ま:'ma',な:'na',う:'u',は:'ha',し:'shi',ひ:'hi',み:'mi'};
        const type=[...code].map(c=>letter[c]).join('_');
        url.searchParams.set('client_reference_id','16stan_key_'+type);
        return url.href;
    }
    function fitting(){
        return `<svg viewBox="0 0 40 27" class="ks-wire" aria-hidden="true">
            <defs>
                <linearGradient id="ks-silver" x1="0" x2="1" y1="0" y2=".25"><stop stop-color="#40394b"/><stop offset=".18" stop-color="#fff"/><stop offset=".38" stop-color="#776c6c"/><stop offset=".49" stop-color="#e4e5ef"/><stop offset=".67" stop-color="#fff"/><stop offset=".87" stop-color="#807773"/><stop offset="1" stop-color="#d9dfe5"/></linearGradient>
                <radialGradient id="ks-bead" cx=".36" cy=".25"><stop stop-color="white"/><stop offset=".55" stop-color="#c8c2c9"/><stop offset="1" stop-color="#645b61"/></radialGradient>
            </defs>
            <g fill="none" stroke="url(#ks-silver)" stroke-linejoin="round" stroke-linecap="round">
                <g class="ks-lobster" stroke-width="2.25">
                    <path d="M23.5 5.6C25 -3.4 12.5 -1.5 16.9 8Q20 15 22.5 10L23.5 5.6M21.5 11L25 9.9M20 12V14.6"/>
                    <path d="M18.5 14H21.5" stroke-width="1.65"/>
                    <ellipse cx="20" cy="16.3" rx="2.1" ry="1.9" stroke-width="1.4"/>
                </g>
                <g class="ks-ball"><ellipse cx="20" cy="9.6" rx="5.25" ry="9.6" stroke-width=".56"/>
                    ${Array.from({length:24},(_,j)=>`<circle cx="${(20+5.25*sin(j*turn/24)).toFixed(2)}" cy="${(9.6-9.6*cos(j*turn/24)).toFixed(2)}" r=".88" fill="url(#ks-bead)" stroke="none"/>`).join('')}
                </g>
                <ellipse cx="20" cy="20.2" rx="1.7" ry="3.48" stroke-width="1.18"/>
                <circle cx="20" cy="22.3" r="2.38" stroke-width="1.42"/>
            </g>
        </svg>`;
    }
    function face(j){
        const [x,y,w,h]=crops[j];
        return `<span class="ks-face ks-f${j}"><span><img alt="" draggable="false" style="left:${-100*x/w}%;top:${-100*y/h}%;width:${100/w}%;height:${100/h}%"></span></span>`;
    }
    function markup(data){
        const title=escape(data.displayName);
        const href=escape(checkout(data.stripeHref,data.code));
        return `<div class="ks-shell">
            <div class="ks-head">
                <div class="ks-kicker">あなたのタイプ限定</div>
                <h2 id="ksTitle">${sparkle} アクキー試着室 ${sparkle}</h2>
            </div>
            <div class="ks-frame" data-scene="0" data-hook="0" data-side="0">
                <div class="ks-light" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
                <div class="ks-env" aria-hidden="true">${scenes.slice(1).map((_,i)=>`<i class="ks-atlas ks-shot-${i+1}"></i>`).join('')}</div>
                <div class="ks-floor"></div>
                <div class="ks-shade"></div>
                <div class="ks-graphic" aria-hidden="true">
                    <div class="ks-alt">${fitting()}<i class="ks-spine"></i><div class="ks-plate">
                        <i></i><i></i><i></i><i></i><i></i>${face(0)}${face(1)}
                    </div></div>
                </div>
                <div class="ks-overlap ks-atlas" aria-hidden="true"></div>
                <button class="ks-touch" type="button" aria-label="アクキーを裏返す。左右のドラッグか矢印キーで回転" aria-describedby="ksHelp"></button>
                <span class="ks-side"><b></b><span>オモテ</span></span>
                <button type="button" class="ks-flip">${icon('flip')}<span>裏返す</span></button>
                <button type="button" class="ks-gyro" aria-pressed="false" aria-label="端末の傾きに連動" hidden>${icon('phone')} 傾き</button>
                <span id="ksHelp" class="ks-help">${icon('spin')} 左右に回して、タップで反転</span>
                <span class="ks-notice" role="status"></span>
            </div>
            <div class="ks-scenes" role="group" aria-label="試着する背景">
                ${scenes.map(([label],i)=>`<button type="button" class="ks-scene" aria-label="${label}" aria-pressed="${i===0}" data-index="${i}"><i class="ks-shot-${i} ${i?'ks-atlas':''}">${i?'':sparkle}</i>${short[i]}</button>`).join('')}
            </div>
            <div class="ks-hardware" role="group" aria-label="試着用の金具">
                <span>金具を試す</span><div>
                <button type="button" aria-pressed="true">ナスカン</button>
                <button type="button" aria-pressed="false">ボールチェーン</button></div>
            </div>
            <div class="ks-details">
                <div class="ks-type">${title}</div>
                <div class="ks-desc">限定アクリルキーホルダー<span>両面・4cm角</span></div>
                <div class="ks-price"><strong>1,900<span>円</span></strong><b>送料無料</b>
                    <button class="ks-photo" type="button">商品写真を見る</button>
                </div>
                <button type="button" class="ks-buy" aria-haspopup="dialog">${bag}このモビーをお迎えする${icon('arrow')}</button>
                <p class="ks-note">金具と背景は試着用です。商品仕様は写真をご確認ください。</p>
            </div>
        </div>
        <div class="ks-dialog" role="dialog" aria-modal="true" aria-labelledby="ksConfirm" hidden>
            <div class="ks-box">
                <button type="button" class="ks-close" aria-label="閉じる">${icon('close')}</button>
                <div class="ks-kicker">商品写真</div>
                <h3 id="ksConfirm">${title}</h3>
                <div class="ks-photos"><figure><img alt="${title}の表面"><figcaption>オモテ</figcaption></figure>
                    <figure><img alt="裏面の見本"><figcaption>ウラ（見本）</figcaption></figure></div>
                <div class="ks-desc">限定アクリルキーホルダー<span>両面・4cm角</span></div>
                <div class="ks-price"><strong>1,900<span>円</span></strong><b>送料無料</b></div>
                <p>商品写真の金具はボールチェーンです。試着用の金具や背景は注文内容に含まれません。</p>
                <p class="ks-caution"><b>次は実際の決済画面です。</b><br>商品と金額をご確認のうえ、お進みください。</p>
                <a id="stripeBuyButtonAcrylic" data-stripe-product-type="acrylic_keyholder" data-stripe-product-label="アクリルキーホルダー" class="ks-buy" href="${href}" target="_blank" rel="noopener noreferrer">Stripeの購入画面へ${pathOut}</a>
                <button class="ks-back" type="button">試着に戻る</button>
            </div>
        </div>`;
    }
    function mount(data){
        const root=document.getElementById('keyStudio');
        if(!root)return;
        root.innerHTML=markup(data);
        root.setAttribute('aria-labelledby','ksTitle');
        const find=s=>root.querySelector(s), all=s=>Array.from(root.querySelectorAll(s));
        const frame=find('.ks-frame'), touch=find('.ks-touch'), graphic=find('.ks-graphic'),
              alt=find('.ks-alt'),plate=find('.ks-plate'), spine=find('.ks-spine'), shade=find('.ks-shade'),floor=find('.ks-floor'),
              status=find('.ks-notice'), side=find('.ks-side span'),flipText=find('.ks-flip span'),
              gyro=find('.ks-gyro'), dialog=find('.ks-dialog'),close=find('.ks-close'),
              link=root.ownerDocument.querySelector('.tc-room-link');
        // The result's entrance animation creates a transformed ancestor. Keep the
        // modal in the viewport even when the reviewer's scroll position is deep.
        const portal=document.createElement('div');
        portal.id='ksCheckout';
        const wrap=root.closest('.wrap');
        const lastButton=find('.ks-back'), photosInBox=all('.ks-photos img'),box=find('.ks-box');
        let inertWas=false;
        const photos=[data.keyFrontPath,data.keyBackPath], imgs=all('.ks-face img');
        const tabs=all('.ks-scene'), hooks=all('.ks-hardware button');
        const shortcut=document.createElement('a');
        shortcut.className='ks-shortcut';
        shortcut.href='#keyStudio';
        shortcut.innerHTML='アクキーを試す '+icon('down');
        link?.after(shortcut);
        const query=new URLSearchParams(location.search);
        const cpu=query.get('quality')==='2d'||!window.WebGLRenderingContext||!!(navigator.deviceMemory&&navigator.deviceMemory<2);
        let lite=StanToy.eco()||cpu, active=false, onscreen=false, disposed=false, loading=false, loaded=false;
        let gl=null, raf=0, prior=0, width=0, height=0, slow=0, downscaled=false, planar=false, previousSide=-1, entry=-1, selected=0;
        let angle=0, pitch=0, roll=0, swing=0, speed=0, target=null, metal=0, hang=0, hVel=0, mVel=0;
        let pressing=false, touched=false, hold, light=0, tiltX=0, tiltY=0, gyroOn=false, initial=null, checking=false;
        let resize,near,watch,noticeTimer,gyroTimer,focusBefore,overflow,jumped=false;
        const pose=scenes[0].slice(1), s={chain:false};
        let motion=null;
        const say=(message='',ms=2500)=>{
            clearTimeout(noticeTimer);
            status.textContent=message;
            if(ms)noticeTimer=setTimeout(()=>status.textContent='',ms);
        };
        function size(){
            const w=frame.clientWidth;
            const ratio=min(devicePixelRatio||1,downscaled?.88:lite?1.16:embedded?1.5:2,768/max(1,w));
            width=round(w*ratio);height=round(w*ratio*1.25);
            invalidate();
        }
        // Rasterise a small print once for the CSS renderer. Some embedded WebKit builds
        // otherwise resample the entire 2K source photograph on every transformed frame.
        function compactPrints(){
            for(let j=0;j<imgs.length;j++){
                const img=imgs[j],target=img.parentElement;
                if(!img.naturalWidth||target.querySelector('canvas'))continue;
                try{
                    const tile=document.createElement('canvas');
                    const w=img.naturalWidth,h=img.naturalHeight,[x,y,dx,dy]=crops[j];
                    tile.width=tile.height=j?320:448;
                    const ctx=tile.getContext('2d',{alpha:false});
                    ctx.imageSmoothingQuality='high';
                    ctx.drawImage(img,w*x,h*y,w*dx,h*dy,0,0,tile.width,tile.height);
                    target.appendChild(tile);img.hidden=true;
                }catch(_){/* The cropped img remains available without 2D canvas. */}
            }
        }
        function fallback(e){
            e?.preventDefault();
            gl?.unload();gl=null;
            frame.dataset.mode='css';slow=0;
            compactPrints();
            alt.hidden=false;
            if(!disposed&&active){draw();invalidate();}
        }
        function draw(){
            const [x,y,ratio,base,stage,warm]=pose;
            Object.assign(s,{x,y,size:ratio,stage,warm,width,height,yaw:angle+tiltX,pitch:pitch+tiltY,
                roll:base+roll+tiltX*.19,hang:hang+base*.26,metal:metal+tiltX*.42,shine:light});
            const back=cos(s.yaw)<0?1:0;
            if(back!==previousSide){
                frame.dataset.side=String(back);
                side.textContent=back?'ウラ':'オモテ';
                flipText.textContent=back?'表に戻す':'裏返す';
                previousSide=back;
            }
            // Approximate the projected contact shadow without a second WebGL pass.
            const surface=selected>0&&selected<4;
            const px=ratio/40, alongX=x-sin(s.hang)*23.4*px, alongY=y+cos(s.hang)*23.4*px*.8;
            const ox=alongX-sin(s.roll)*ratio*.5, oy=alongY+cos(s.roll)*ratio*.4;
            const scale=.072+.93*abs(cos(s.yaw));
            shade.style.cssText=`left:${(ox+.026)*100}%;top:${(oy+.025)*100}%;width:${ratio*100}%;transform:translate(-50%,-50%) rotate(${s.roll}rad) scaleX(${scale});opacity:${surface?.32:.12}`;
            floor.style.cssText=`left:${ox*100}%;width:${ratio*99}%;opacity:${!selected?.58:0};transform:translateX(-50%) scaleX(${.37+.63*scale})`;
            if(gl){
                try {gl.draw(s);return;}catch(_){fallback();return;}
            }
            alt.style.cssText=`left:${x*100}%;top:${y*100}%;width:${ratio*100}%;transform:translateX(-50%) rotate(${s.hang}rad)`;
            const z=`rotate(${s.roll-s.hang}rad)`;
            if(planar){
                // Orthographic projection of the visible print and 3 mm edge on slow compositors.
                const c=cos(s.yaw),b=sin(s.yaw),k=b*sin(s.pitch),h=cos(s.pitch);
                plate.style.transform=`${z} matrix(${abs(c)},0,${k},${h},0,0)`;
                spine.style.transform=`${z} translateX(${-Math.sign(b)*c*666.6667}%) matrix(${abs(b)},0,${k},${h},0,0)`;
            }else plate.style.transform=`${z} rotateY(${s.yaw}rad) rotateX(${s.pitch}rad)`;
            plate.style.setProperty('--ks-sweep',round(-12-50*sin(s.yaw)-14*s.shine)+'%');
        }
        function invalidate(){
            if(!active||!loaded||raf||disposed)return;
            raf=requestAnimationFrame(tick);
        }
        function tick(now){
            raf=0;
            if(!active||!loaded||disposed)return;
            const elapsed=prior?now-prior:16;
            if(lite&&prior&&elapsed<29){invalidate();return;}
            // Reduce fill rate before giving up the physical renderer. Ignore tab/scroll gaps.
            if(!gl&&!planar&&prior&&elapsed<450){
                slow=elapsed>51?slow+1:max(0,slow-1);
                if(slow>=4){planar=lite=true;frame.classList.add('ks-planar');}
            }
            if(gl&&prior&&elapsed<175){
                if(elapsed>(downscaled?54:43))slow++;
                else if(elapsed<39)slow=max(0,slow-1);
                if(slow>=8){
                    slow=0;lite=true;
                    if(downscaled)fallback();
                    else{downscaled=true;frame.dataset.mode='lite';size();}
                }
            }
            const wall=min(.25,max(.001,elapsed*.001)),dt=min(.045,wall);prior=now;
            const calm=reduced();
            let moving=false;
            if(entry>=0){
                entry=calm?3.1:entry+wall;
                const t=clamp((entry-.22)/2.28);
                angle=PI*(1-cos(turn*t))*.5;
                roll=.194*cos(entry*7.9)*Math.exp(-2.58*entry);
                light=sin(entry*3.4)*.96;
                if(t===1){entry=-1;angle=0;roll=light=0;}else moving=true;
            }
            if(motion){
                const t=calm?1:clamp((now-motion.begin)/400);
                const mix=t*t*(3-2*t);
                pose.forEach((_,j)=>pose[j]=motion.from[j]+(scenes[selected][j+1]-motion.from[j])*mix);
                if(t>=1){motion=null;frame.classList.remove('ks-changing');}else moving=true;
            }
            if(!pressing&&entry<0){
                if(target!==null){
                    if(calm||abs(target-angle)<.001){angle=target;target=null;speed=0;}
                    else{
                        const d=target-angle;
                        const c=13.1, k=Math.exp(-c*wall);
                        const a=(speed-c*d)*wall;
                        angle=target+(-d+a)*k;
                        speed=(speed-c*a)*k;
                        moving=true;
                    }
                }else if(abs(speed)>.014&&!calm){
                    angle+=speed*dt;speed*=Math.exp(-5.3*dt);moving=true;
                }else speed=0;
                if(!calm&&abs(pitch)>.001){pitch*=Math.exp(-6.3*wall);moving=true;}else pitch=0;
                if(!calm&&(abs(roll)>.00045||abs(swing)>.007)){
                    swing+=(-68*roll-6.3*swing)*dt;
                    roll+=swing*dt;moving=true;
                }else roll=swing=0;
            }
            if(calm){hang=roll;metal=.54*sin(angle);hVel=mVel=0;}
            else{
                // The top swivel lags the hanging plate. Avoid a runaway twist after many revolutions.
                const turnTo=.7*sin(angle*.78)+.24*sin(angle), swingTo=roll*.51+clamp(speed*.004,-.052,.052);
                hVel+=((swingTo-hang)*92-9.4*hVel)*dt;
                mVel+=((turnTo-metal)*179-13.4*mVel)*dt;
                hang+=hVel*dt;metal+=mVel*dt;
                if(abs(hVel)+abs(mVel)>.013||abs(turnTo-metal)+abs(swingTo-hang)>.0015)moving=true;
                else{hang=swingTo;metal=turnTo;hVel=mVel=0;}
            }
            draw();
            if(moving)invalidate();else prior=0;
        }
        function interact(settle=false){
            if(settle&&entry>=0){target=0;speed=0;}
            entry=-1;touched=true;light=0;
            frame.classList.add('ks-used');
        }
        function spark(){
            if(lite||reduced()||!frame.animate)return;
            for(const [x,y,dx,dy,c] of [[-1,-.86,-11,-24,'#fff7ac'],[1,-.46,19,-21,'#b34385'],[-.94,.66,-17,9,'#6f46c4']]){
                const star=document.createElement('i');
                star.className='ks-pop';star.innerHTML=sparkle;
                star.style.cssText=`left:${(s.x+x*s.size*.47)*100}%;top:${(s.y+(.864+y*.36)*s.size)*100}%;color:${c}`;
                frame.appendChild(star);
                const animation=star.animate([{opacity:0,transform:'scale(.25)'},{opacity:1,offset:.32},
                    {opacity:0,transform:`translate(${dx}px,${dy}px) scale(1.18) rotate(47deg)`}],{duration:590,easing:'ease-out'});
                animation.onfinish=animation.oncancel=()=>star.remove();
            }
        }
        function flip(){
            interact();
            target=target!==null?target+PI:(round(angle/PI)+1)*PI;
            speed=0;
            if(!reduced()){swing=1.24;pitch=-.115;spark();}
            invalidate();
        }
        const resetDrag=drag(touch,{
            tap:flip,
            start(e){
                interact();pressing=true;target=null;speed=0;
                hold={angle,pitch,w:frame.clientWidth,prev:0,t:e.timeStamp};
                frame.classList.add('ks-held');
            },
            move(dx,dy,e){
                const a=dx/hold.w*turn;
                const v=clamp((a-hold.prev)*1000/max(10,e.timeStamp-hold.t),-10.5,10.5);
                hold.prev=a;hold.t=e.timeStamp;
                speed=speed*.56+v*.44;
                angle=hold.angle+a;
                pitch=clamp(hold.pitch+dy*.006,-.32,.32);
                roll=reduced()?0:clamp(-dx*.001,-.135,.135);swing=0;
                invalidate();
            },
            end(cancelled,e){
                pressing=false;frame.classList.remove('ks-held');
                if(cancelled||reduced()||e.timeStamp-hold.t>74)speed=0;
                if(!reduced())swing=-speed*.048;
                invalidate();
            }
        });
        touch.addEventListener('keydown',e=>{
            if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
            e.preventDefault();interact();speed=0;
            target=e.key==='Home'?round(angle/turn)*turn:e.key==='End'?round((angle-PI)/turn)*turn+PI:(target??angle)+(e.key==='ArrowRight'?1:-1)*PI/6;
            invalidate();
        });
        find('.ks-flip').onclick=flip;
        tabs.forEach((btn,i)=>btn.onclick=()=>{
            if(selected===i)return;
            interact(true);selected=i;
            tabs.forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)));
            frame.dataset.scene=String(i);
            frame.classList.add('ks-changing');
            motion={from:pose.slice(),begin:performance.now()};
            if(!reduced())swing=.68;
            invalidate();
        });
        hooks.forEach((btn,i)=>btn.onclick=()=>{
            interact(true);s.chain=!!i;frame.dataset.hook=String(i);
            hooks.forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)));
            if(!reduced())swing=-.74;
            invalidate();
        });
        function sensor(e){
            if(!active||!gyroOn||!Number.isFinite(e.gamma)||!Number.isFinite(e.beta))return;
            if(!initial){initial=[e.gamma,e.beta];clearTimeout(gyroTimer);say('端末を少し傾けてみてね');}
            const x=clamp((e.gamma-initial[0])*.014,-.52,.52),y=clamp((e.beta-initial[1])*.011,-.27,.27);
            if(abs(x-tiltX)+abs(y-tiltY)<.007)return;
            tiltX=x;tiltY=y;invalidate();
        }
        function listening(on){
            clearTimeout(gyroTimer);
            window.removeEventListener('deviceorientation',sensor);
            initial=null;
            if(on&&active){
                window.addEventListener('deviceorientation',sensor,{passive:true});
                gyroTimer=setTimeout(()=>{
                    gyroOn=false;listening(false);
                    say('傾きを検出できません。指で回せます。');
                },3200);
            }else{tiltX=tiltY=0;invalidate();}
            gyro.setAttribute('aria-pressed',String(gyroOn));
        }
        gyro.hidden=!(window.isSecureContext&&window.DeviceOrientationEvent&&navigator.maxTouchPoints&&!reduced());
        gyro.onclick=async()=>{
            if(checking)return;
            interact(true);
            if(gyroOn){gyroOn=false;listening(false);say('傾き連動をオフにしました');return;}
            checking=true;
            try{
                if(typeof DeviceOrientationEvent.requestPermission==='function'
                   && await DeviceOrientationEvent.requestPermission()!=='granted')throw Error('unavailable');
                if(!disposed){gyroOn=true;listening(true);}
            }catch(_){if(!disposed)say('この環境では指で回してね');}
            finally{checking=false;}
        };
        function visibility(){
            const show=onscreen&&!document.hidden&&dialog.hidden;
            if(show===active||disposed)return;
            active=show;prior=0;
            if(show){begin();size();if(gyroOn)listening(true);}
            else{
                cancelAnimationFrame(raf);raf=0;
                if(gyroOn)listening(false);
            }
        }
        async function begin(){
            if(disposed||loading)return;
            loading=true;
            const bg=new Image();
            loadImage(bg,sheet).then(ok=>{
                if(disposed)return;
                if(ok)root.classList.add('ks-ready');
                else{
                    tabs.slice(1).forEach(b=>b.disabled=true);
                    if(selected)tabs[0].click();
                    say('背景を読み込めません。クリアでご覧ください。');
                }
            });
            if(StanToy.eco())lite=true;
            const roomIs2d=document.querySelector('.tr-draw[data-engine="canvas"]');
            const hardware=!cpu&&!roomIs2d&&engine();
            const ok=await Promise.all(imgs.map((im,i)=>loadImage(im,photos[i])));
            if(disposed)return;
            if(!ok.every(Boolean)){
                if(!ok[0])imgs[0].src=data.imgPath;
                if(!ok[1])imgs[1].hidden=true;
                frame.classList.add('ks-photo-missing');
                say('商品画像を一部読み込めませんでした',0);
            }
            frame.dataset.mode='css';loaded=true;
            frame.classList.add('ks-loaded');
            if(!touched&&!reduced()&&ok.every(Boolean))entry=0;
            invalidate();
            const lib=await hardware;
            if(disposed||!ok.every(Boolean))return;
            if(!lib){compactPrints();return;}
            try{
                gl=lib.create(graphic,imgs,crops,lite,fallback);
                frame.dataset.mode=lite?'lite':'webgl';alt.hidden=true;slow=0;
                invalidate();
            }catch(_){fallback();}
        }
        const manual=()=>{
            const b=frame.getBoundingClientRect();
            if(b.top<innerHeight+200&&b.bottom>-200)begin();
            onscreen=b.top<innerHeight&&b.bottom>0;visibility();
        };
        if(window.IntersectionObserver){
            near=new IntersectionObserver(items=>{
                if(items.some(it=>it.isIntersecting)){near.disconnect();begin();}
            },{rootMargin:'200px 0px'});
            watch=new IntersectionObserver(items=>{
                onscreen=items[items.length-1].isIntersecting;visibility();
            });
            near.observe(frame);watch.observe(frame);
        }else{
            addEventListener('scroll',manual,{passive:true});
            addEventListener('resize',manual);manual();
        }
        if(window.ResizeObserver){resize=new ResizeObserver(size);resize.observe(frame);}
        else addEventListener('resize',size);
        document.addEventListener('visibilitychange',visibility);
        function opened(e){
            if(!dialog.hidden)return;
            focusBefore=e.currentTarget;
            overflow=document.body.style.overflow;
            document.body.style.overflow='hidden';
            document.body.appendChild(portal);
            portal.appendChild(dialog);
            if(wrap&&'inert' in wrap){inertWas=wrap.inert;wrap.inert=true;}
            photosInBox.forEach((im,i)=>{if(!im.hasAttribute('src'))im.src=photos[i];});
            dialog.hidden=false;visibility();
            box.scrollTop=0;
            close.focus({preventScroll:true});
        }
        function closed(){
            if(dialog.hidden)return;
            dialog.hidden=true;document.body.style.overflow=overflow;
            if(wrap&&'inert' in wrap)wrap.inert=inertWas;
            root.appendChild(dialog);portal.remove();
            if(!disposed){visibility();focusBefore?.focus({preventScroll:true});}
        }
        find('.ks-photo').onclick=find('.ks-buy').onclick=opened;
        close.onclick=lastButton.onclick=closed;
        dialog.onclick=e=>{if(e.target===dialog)closed();};
        dialog.onkeydown=e=>{
            if(e.key==='Escape'){e.preventDefault();closed();}
            if(e.key==='Tab'){
                const last=lastButton;
                if(e.shiftKey&&document.activeElement===close){last.focus();e.preventDefault();}
                else if(!e.shiftKey&&document.activeElement===last){close.focus();e.preventDefault();}
            }
        };
        return ()=>{
            disposed=true;
            near?.disconnect();watch?.disconnect();resize?.disconnect();resetDrag();
            document.removeEventListener('visibilitychange',visibility);
            removeEventListener('resize',size);removeEventListener('resize',manual);
            removeEventListener('scroll',manual);
            clearTimeout(noticeTimer);cancelAnimationFrame(raf);
            listening(false);closed();gl?.unload();shortcut.remove();
        };
    }
    return {mount};
})();
