// Card interactions shared by the school, love and romance result pages.
// Derived from 16stan/stan-play.js, toy-save.js and toy-card.js.
(() => {
'use strict';
const StanPlay=(()=>{
    const icons={
        down:'M5 8l7 7 7-7',up:'M5 16l7-7 7 7',
        flip:'M4 7h13l-3-3m3 3-3 3M20 17H7l3 3m-3-3 3-3',
        save:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
        phone:'M8 2h8q2 0 2 2v16q0 2-2 2H8q-2 0-2-2V4q0-2 2-2M11 18h2',
        night:'M20.8 14.5A9 9 0 0 1 9.5 3.2 9 9 0 1 0 20.8 14.5Z',
        sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19M17 12a5 5 0 1 0-10 0 5 5 0 0 0 10 0',
        home:'M2 11 12 3l10 8M5 9v12h5v-6h4v6h5V9',
        plus:'M5 12h14M12 5v14',minus:'M5 12h14',close:'M5 5l14 14M5 19 19 5',
        spin:'M4 11c0-5 16-5 16 0s-16 6-16 0M5 17l-2-6 5 1',
        arrow:'M5 12h14M13 6l6 6-6 6'
    };
    const icon=name=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[name]+'"/></svg>';
    const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    // Let the browser claim vertical swipes. We only capture a deliberate sideways gesture.
    function drag(el,callbacks) {
        let start,blockClick=false;
        function finish(ev,cancelled) {
            if(!start||start.id!==ev.pointerId)return;
            const prev=start; start=null;
            blockClick=!!(cancelled||prev.moved);
            if(prev.moved)callbacks.end?.(cancelled,ev);
        }
        el.addEventListener('pointerdown',e=>{
            if(!e.isPrimary||e.button!==0)return;
            blockClick=false;
            start={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
            el.setPointerCapture?.(e.pointerId);
        });
        el.addEventListener('pointermove',e=>{
            if(!start||start.id!==e.pointerId){
                if(!start&&e.pointerType==='mouse')callbacks.hover?.(e);
                return;
            }
            const x=e.clientX-start.x, y=e.clientY-start.y;
            if(!start.moved){
                if(Math.hypot(x,y)<6)return;
                if(e.pointerType!=='mouse'&&Math.abs(y)>Math.abs(x)*1.16){finish(e,true);return;}
                start.moved=true; callbacks.start?.(e);
            }
            callbacks.move?.(x,y,e);
        });
        el.addEventListener('pointerup',e=>finish(e,false));
        el.addEventListener('pointercancel',e=>finish(e,true));
        el.addEventListener('lostpointercapture',e=>finish(e,true));
        el.addEventListener('pointerleave',()=>{if(!start)callbacks.leave?.();});
        el.addEventListener('click',e=>{
            if(blockClick&&e.detail){e.preventDefault();blockClick=false;return;}
            callbacks.tap?.(e);
        });
        el.addEventListener('dragstart',e=>e.preventDefault());
        return ()=>{start=null;blockClick=true;};
    }
    function observeVisible(node,changed) {
        let inView=true;
        const notify=()=>changed(inView&&!document.hidden);
        const io=window.IntersectionObserver?new IntersectionObserver(entries=>{
            inView=entries[entries.length-1].isIntersecting;
            notify();
        }):null;
        io?.observe(node);
        document.addEventListener('visibilitychange',notify);
        return ()=>{io?.disconnect();document.removeEventListener('visibilitychange',notify);};
    }
return {icon,escape,drag,observeVisible};
})();
/* Use a fresh tap for Web Share on iOS; the preview stays long-pressable in WebViews. */
const StanSave=(() => {
    'use strict';
    const {icon,escape}=StanPlay;
    let active;
    function close(){active?.();}
    function rounded(ctx,x,y,w,h,r,fill,stroke,line=1){
        const k=Math.min(w/2,h/2,r);
        ctx.beginPath();
        ctx.moveTo(x+k,y);ctx.arcTo(x+w,y,x+w,y+h,k);ctx.arcTo(x+w,y+h,x,y+h,k);
        ctx.arcTo(x,y+h,x,y,k);ctx.arcTo(x,y,x+w,y,k);ctx.closePath();
        if(fill){ctx.fillStyle=fill;ctx.fill();}
        if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=line;ctx.stroke();}
    }
    function label(ctx,text,x,y,size,maxWidth,color='#4c304f',weight=800,align='center'){
        ctx.fillStyle=color;ctx.textAlign=align;
        ctx.font=weight+' '+size+'px "M PLUS Rounded 1c","Hiragino Maru Gothic ProN","Yu Gothic",sans-serif';
        ctx.textBaseline='middle';
        ctx.fillText(text,x,y,maxWidth);
    }
    function gradient(ctx,x0,y0,x1,y1,colors){
        const g=ctx.createLinearGradient(x0,y0,x1,y1);
        colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
    }
    function sparkle(ctx,x,y,size,color){
        ctx.save();ctx.translate(x,y);
        ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(0,-size);
        for(let i=0;i<4;i++){
            ctx.quadraticCurveTo(.085*size,-.085*size,size,0);
            ctx.rotate(Math.PI/2);
        }
        ctx.fill();ctx.restore();
    }
    function sheet(width,height,night=false){
        const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
        const ctx=canvas.getContext('2d');
        ctx.fillStyle=gradient(ctx,0,0,width,height,night?['#302150','#23183a','#5e2c6c']:['#fff9e8','#ffeaf5','#eae0ff']);
        ctx.fillRect(0,0,width,height);
        for(let i=0;i<62;i++){
            const x=width*(i*37%101)/101,y=height*(i*43%89)/89;
            sparkle(ctx,x,y,(4+i%8*1.9)*width/1080,night?'#fff2f052':'#ffffffd6');
        }
        return {canvas,ctx};
    }
    function exportMenu(trigger,title,formats,paint,filename){
        close();
        const overlay=document.createElement('div');
        overlay.className='toy-save-overlay';
        overlay.innerHTML=`
          <div class="toy-save-sheet" role="dialog" aria-modal="true" aria-labelledby="toySaveTitle">
            <div class="toy-save-head"><h2 id="toySaveTitle">${escape(title)}</h2>
              <button type="button" aria-label="閉じる" class="toy-control toy-dismiss">${icon('close')}</button>
            </div>
            <div class="toy-formats">${formats.map(([value,name])=>'<button type="button" data-format="'+value+'" aria-pressed="false">'+escape(name)+'</button>').join('')}</div>
            <div class="toy-save-art"><img alt="${escape(title)}のプレビュー"></div>
            <div class="toy-save-msg" role="status"></div>
            <div class="toy-save-actions"><a class="toy-download" hidden>${icon('save')} PNGを保存</a>
            <button type="button" class="toy-send primary" hidden>共有・写真に保存</button></div>
          </div>`;
        document.body.appendChild(overlay);
        const oldOverflow=document.body.style.overflow;
        document.body.style.overflow='hidden';
        const all=[...overlay.querySelectorAll('[data-format]')],img=overlay.querySelector('img');
        const download=overlay.querySelector('.toy-download'), send=overlay.querySelector('.toy-send');
        const message=overlay.querySelector('.toy-save-msg'), exit=overlay.querySelector('.toy-dismiss');
        let url,file,version=0;
        function release(){
            if(url)URL.revokeObjectURL(url);
            url=null;file=null;
        }
        function finish(){
            version++;release();
            document.removeEventListener('keydown',keys,true);overlay.remove();
            document.body.style.overflow=oldOverflow;active=null;
            if(trigger.isConnected)trigger.focus({preventScroll:true});
        }
        function keys(e){
            if(e.key==='Escape'){e.preventDefault();e.stopPropagation();finish();}
            if(e.key!=='Tab')return;
            const focus=Array.from(overlay.querySelectorAll('button:not([hidden]),a[href]:not([hidden])'));
            const first=focus[0],last=focus[focus.length-1];
            if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
            else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
        }
        active=finish;
        exit.onclick=finish; overlay.onclick=e=>{if(e.target===overlay)finish();};
        document.addEventListener('keydown',keys,true);
        async function select(button){
            const current=++version;
            all.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
            release();img.removeAttribute('src');img.hidden=true;send.hidden=download.hidden=true;
            message.textContent='画像を作っています…';
            try{
                const format=button.dataset.format;
                const canvas=await paint(format);
                const clampedSize=canvas.width+' × '+canvas.height;
                const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
                canvas.width=canvas.height=1;
                if(current!==version)return;
                if(!blob)throw Error('PNG');
                url=URL.createObjectURL(blob);
                img.src=url;img.hidden=false;
                download.href=url;download.download=filename+'-'+format+'.png';download.hidden=false;
                message.textContent=clampedSize+' px　画像の長押しでも保存できます。';
                if(navigator.share&&navigator.canShare&&window.File){
                    try{
                        file=new File([blob],download.download,{type:'image/png'});
                        send.hidden=!navigator.canShare({files:[file]});
                    }catch(_){send.hidden=true;}
                }
            }catch(_){
                if(current===version)message.textContent='画像を作れませんでした。画面のスクリーンショットをお使いください。';
            }
        }
        send.onclick=async()=>{
            try{await navigator.share({files:[file],title:document.title});}
            catch(e){if(e.name!=='AbortError')message.textContent='画像を長押しして保存してください。';}
        };
        all.forEach(b=>b.onclick=()=>select(b));select(all[0]);exit.focus({preventScroll:true});
    }
    return {close,exportMenu,sheet,label,gradient,rounded,sparkle};
})();
/* CSS perspective + two canvas faces. The same artwork is painted again for high-res PNG. */
const ResultCard=(()=>{
    'use strict';
    const {icon,escape,observeVisible,drag}=StanPlay;
    const {rounded:box,label,gradient,sparkle,sheet,exportMenu}=StanSave;
    const {clamp,reduced,eco}=StanToy;
    const foil=['#ffd1dc','#e7b0ed','#aff4ff','#ffffce','#fda2d4','#c4adff','#92f0ff','#fff1ac','#ffbfdf'];
    const ink='#4d2e52',violet='#7042aa',berry='#a32c70';
    function paintFace(canvas,data,photo,back,w=800) {
        const {code,displayName,axisDisplay}=data;
        const number=String(data.number).padStart(2,'0');
        canvas.width=w;canvas.height=w*1.4;
        const c=canvas.getContext('2d');
        c.scale(w/500,w/500);
        const ribbon=gradient(c,0,0,486,680,foil);
        box(c,2,2,496,696,33,ribbon,'#fffdf5',4);
        c.save();c.clip();
        for(let i=-25;i<33;i++){
            c.fillStyle=i%2?'#ffffff40':'#a845da12';
            c.beginPath();c.moveTo(i*32,0);c.lineTo(i*32+14,0);c.lineTo(i*32+576,700);c.lineTo(i*32+552,700);c.fill();
        }
        for(let i=0;i<248;i++)sparkle(c,(i*113)%499,(i*i*29+i*3)%700,1+i%5,'#ffffffc4');
        c.restore();
        box(c,13,13,474,674,25,null,'#ffffffcf',2);
        box(c,19,19,462,662,22,gradient(c,0,0,500,700,['#fffdf2','#fff5f9','#fbefff','#fff9ee']),'#79508377',1.5);
        const txt=(text,x,y,size,maxWidth,color,weight,align)=>label(c,text,x,y,size,maxWidth,color||ink,weight||800,align);
        txt('MOBBY',39,47,22,106,berry,900,'left');
        sparkle(c,154,46,10,'#e89d46');
        c.fillStyle='#c9b4d4';c.fillRect(174,45,132,2);
        box(c,323,30,139,32,16,back?violet:berry);
        txt('TYPE  '+number+' / 16',392.5,46,18,118,'white',800);
        if(!back) {
            c.save();box(c,36,74,428,428,15,'#fff5f7');c.clip();
            const scale=Math.min(428/photo.naturalWidth,428/photo.naturalHeight);
            const pw=photo.naturalWidth*scale,ph=photo.naturalHeight*scale;
            c.drawImage(photo,250-pw/2,288-ph/2,pw,ph);
            c.globalCompositeOperation='screen';
            const film=gradient(c,44,69,467,445,['#b93fff69','#b374ff33','#fffedf11','#ffc7ec06','#f6b7df00','#f8b1e210','#9bfcff52','#ffe19266']);
            c.fillStyle=film;c.fillRect(36,74,428,428);
            for(let j=-2;j<4;j++){
                c.fillStyle='#fffefd1b';c.beginPath();c.moveTo(50+j*205,74);c.lineTo(80+j*205,74);c.lineTo(-149+j*205,502);c.lineTo(-184+j*205,502);c.fill();
            }
            c.restore();
            box(c,36,74,428,428,15,null,'#ffffffdd',4);
            for(const [x,y,r] of [[44,99,28],[75,117,10],[453,468,30],[414,482,13],[62,462,8],[409,107,13]]){
                sparkle(c,x+1,y+1,r*1.11,'#f694cb');sparkle(c,x,y,r,'#ffffec');
            }
            txt(displayName,250,539,31,417,ink);
            const line=data.line;
            txt(line,250,581,22,418,berry,700);
            box(c,40,608,420,47,23,gradient(c,40,610,460,650,['#fae4ed','#ebdefa']));
            txt(code,129,632,22,123,violet);
            c.fillStyle='#c69cb9';c.fillRect(205,619,1.6,24);
            txt(data.badge,327,632,20,208,berry);
        } else {
            txt(displayName,250,101,29,418);
            c.fillStyle='#e6cedf';c.fillRect(44,131,412,2);
            const A=data.axes;
            A.forEach((ax,i)=>{
                const {leftPct,rightPct}=axisDisplay[ax.key];
                const y=158+i*54;
                txt(ax.left+' '+leftPct+'%',48,y,21,192,leftPct>=50?berry:'#735e75',700,'left');
                txt(rightPct+'% '+ax.right,452,y,21,192,rightPct>=50?violet:'#735e75',700,'right');
                const dot=49+402*rightPct/100;
                box(c,49,y+17,402,10,5,'#eadff0');
                if(Math.abs(dot-250)>1)box(c,Math.min(dot,250),y+17,Math.abs(dot-250),10,5,leftPct>=50?'#e6649c':'#9368d1');
                c.fillStyle='#bda7c4';c.fillRect(249,y+13,2,18);
                c.beginPath();c.arc(dot,y+22,8,0,2*Math.PI);
                c.fillStyle='#fff';c.fill();c.lineWidth=2;c.strokeStyle='#803476';c.stroke();
            });
            box(c,38,371,424,165,18,'#fffcf6','#eed9e8',2);
            txt(data.topic,250,398,21,320,berry);
            data.stories.forEach((s,i)=>{
                sparkle(c,65,434+36*i,9,'#d77bba');
                txt(s,86,434+36*i,21,355,ink,700,'left');
            });
            txt(data.footerTitle,250,568,19,414,violet);
            txt(data.footer,250,604,25,420);
            sparkle(c,95,650,8,'#d188d9');sparkle(c,405,650,8,'#d188d9');
            txt(data.site,250,650,20,300,berry);
        }
        return canvas;
    }
    function exportCard(data,img,mode){
        const single=(back,size)=>paintFace(document.createElement('canvas'),data,img,back,size);
        if(mode==='front'||mode==='back')return single(mode==='back',1000);
        const pair=mode==='pair';
        const {canvas,ctx}=pair?sheet(1920,1080):sheet(1080,1920);
        const one=(x,y,w,back,angle)=>{
            const face=single(back,w);
            ctx.save();ctx.translate(x,y);ctx.rotate(angle);
            ctx.shadowColor='#56255640';ctx.shadowBlur=42;ctx.shadowOffsetY=18;
            ctx.drawImage(face,-w/2,-w*.7,w,w*1.4);ctx.restore();face.width=face.height=1;
        };
        if(pair){
            one(583,540,680,false,-.042);one(1337,540,680,true,.042);
        }else{
            label(ctx,data.label,540,150,52,960,berry);
            one(540,907,900,false,-.034);
            label(ctx,data.line,540,1640,43,962,violet);
            label(ctx,'#'+data.label+'    '+data.site,540,1775,36,952,ink,700);
        }
        return canvas;
    }
    function mount(data){
        const {code,displayName,xIntentUrl}=data;
        const hero=data.hero;
        const target=data.target;
        const img=target.querySelector('img');img.fetchPriority='high';img.draggable=false;
        const area=document.createElement('div');
        area.className='toy-card';
        area.hidden=true;
        area.innerHTML=`
            <div class="tc-pack">
                <button class="tc-interactive" type="button" aria-label="トレカを裏返す">
                    <span class="tc-turn" data-face="front">
                        <span class="tc-face tc-front"><canvas aria-hidden="true"></canvas><span class="tc-foil"></span><i>✦</i><i>✦</i></span>
                        <span class="tc-face tc-back"><canvas aria-hidden="true"></canvas><span class="tc-foil"></span><i>✦</i><i>✦</i></span>
                    </span>
                </button>
                <span class="toy-sr" id="tcDescription"></span>
            </div>
            <div class="toy-controls tc-tools">
                <button type="button" class="tc-flip">${icon('flip')} 裏面を見る</button>
                <button type="button" class="tc-sensor" aria-pressed="false">${icon('phone')} 傾きオン</button>
            </div>
            <p class="tc-status" aria-live="polite">横になぞるとキラキラ、タップで裏返るよ</p>
            <div class="tc-actions">
                <button type="button" class="primary tc-save">${icon('save')} トレカを保存</button>
                <a href="${escape(xIntentUrl)}" target="_blank" rel="noopener" class="tc-x">𝕏 でシェア</a>
            </div>
`;
        target.after(area);
        const select=q=>area.querySelector(q);
        const press=select('.tc-interactive'),inner=select('.tc-turn'),chip=select('.tc-flip'),
              gyro=select('.tc-sensor'),status=select('.tc-status'),save=select('.tc-save'),
              front=select('.tc-front canvas'),back=select('.tc-back canvas'),description=select('#tcDescription');
        const lean=!window.CSS?.supports?.('transform-style','preserve-3d');
        const calm=()=>lean||reduced();
        area.classList.toggle('tc-lite',StanToy.embedded||eco());
        if(lean)area.classList.add('tc-flat');
        let fontReady=false;
        const loaded=()=>{
            if(dead||!area.isConnected||!img.naturalWidth||fontReady)return;
            try {
                const width=eco()?560:800;
                paintFace(front,data,img,false,width);paintFace(back,data,img,true,width);
                fontReady=!document.fonts||document.fonts.status==='loaded';
                if(area.hidden){
                    area.hidden=false;target.hidden=true;
                    // Keep the LINE node in place so its session and listeners survive.
                    const actions=select('.tc-actions');
                    data.cta.after(select('.tc-tools'),status,actions);
                    actions.insertAdjacentHTML('afterend','<a class="ks-shortcut" href="#keyStudio">アクキーを試す '+icon('down')+'</a>');
                    press.setAttribute('aria-describedby','tcDescription');
                    announce();
                    idleStart=performance.now();schedule();
                }
            }catch(_){target.hidden=false;area.hidden=true;}
        };
        const normalHint='横になぞるとキラキラ、タップで裏返るよ';
        let index=0,delta=0,px=0,py=0,frame=0,dragging=false,visible=true,
            enabled=false,asking=false,ready=false,origin=null,timer,idleStart=0,touched=false,dead=false;
        function announce(){
            const reverse=!!(index%2);
            chip.innerHTML=icon('flip')+(reverse?' 表面を見る':' 裏面を見る');
            press.setAttribute('aria-label',reverse?'トレカの表面を見る':'トレカの裏面を見る');
            area.dataset.side=reverse?'back':'front';
            description.textContent=reverse?
                data.axes.map(a=>a.left+data.axisDisplay[a.key].leftPct+'%、'+a.right+data.axisDisplay[a.key].rightPct+'%').join('。')+'。'+data.stories.join('。')+'。'+data.footerTitle+'、'+data.footer:
                displayName+'、'+(data.line);
        }
        function schedule(){
            if(dead||document.hidden||frame)return;
            if(!visible&&touched){
                const box=area.getBoundingClientRect();
                visible=box.bottom>0&&box.top<window.innerHeight;
            }
            if(visible)frame=requestAnimationFrame(paint);
        }
        function paint(now){
            frame=0;if(!visible||dead)return;
            let x=px,y=py;
            if(!touched&&!enabled&&!eco()&&now-idleStart<4600){
                const phase=(now-idleStart)/4600;
                x=Math.sin(phase*12.57)*.22;y=Math.sin(phase*6.28)*.17;schedule();
            }
            if(calm())x=y=0;
            const style=press.style;
            style.setProperty('--rx',(-18*y).toFixed(2)+'deg');
            style.setProperty('--ry',(18*x).toFixed(2)+'deg');
            style.setProperty('--hot',(50+48*x)+'%');style.setProperty('--sun',(50+47*y)+'%');
            style.setProperty('--shift',(-x*13)+'px');style.setProperty('--drop',(14-y*6)+'px');
            const degrees=index*180+delta;
            inner.style.transform='rotateY('+degrees+'deg)';
            const face=Math.cos(degrees*Math.PI/180)<0?'back':'front';
            if(inner.dataset.face!==face)inner.dataset.face=face;
        }
        function move(x,y){px=clamp(x,-1,1);py=clamp(y,-1,1);schedule();}
        function release(cancel=false){
            if(!cancel)index+=Math.round(delta/180);
            delta=0;dragging=false;inner.classList.remove('grabbing');press.classList.remove('tc-finger');
            announce();move(0,0);origin=null;
        }
        function flip(){ touched=true; index+=1;release(); }
        drag(press,{
            tap:flip,
            start(){touched=true;dragging=true;press.classList.add('tc-finger');inner.classList.add('grabbing');},
            move(dx,dy){
                const t=dx/press.clientWidth;
                delta=calm()?0:Math.sign(t)*360*clamp((Math.abs(t)-.23)/.62);
                move(t*3,dy/95);
            },
            end:release,
            hover(e){
                if(enabled||calm())return;
                touched=true;
                const rect=area.querySelector('.tc-pack').getBoundingClientRect();
                move(2*(e.clientX-rect.left)/rect.width-1,2*(e.clientY-rect.top)/rect.height-1);
            },
            leave(){ if(!enabled)move(0,0); }
        });
        chip.onclick=flip;
        const formats=[['front','表面'],['back','裏面'],['pair','両面 16:9'],['story','縦 9:16']];
        save.onclick=()=>exportMenu(save,'トレカを保存',index%2?[formats[1],formats[0],...formats.slice(2)]:formats,
            format=>exportCard(data,img,format),'mobby-'+code);
        function orient(e){
            if(!enabled||dragging||!visible||calm()||!Number.isFinite(e.beta)||!Number.isFinite(e.gamma))return;
            if(!origin){origin=[e.gamma,e.beta];ready=true;clearTimeout(timer);status.textContent='スマホをゆっくり傾けてみてね';}
            const a=(screen.orientation?.angle||window.orientation||0)*Math.PI/180;
            const gx=e.gamma-origin[0],gy=e.beta-origin[1];
            const x=clamp((gx*Math.cos(a)+gy*Math.sin(a))/21,-1,1);
            const y=clamp((gy*Math.cos(a)-gx*Math.sin(a))/21,-1,1);
            move(px+(x-px)*.22,py+(y-py)*.22);
        }
        function listen(on){
            window.removeEventListener('deviceorientation',orient);
            if(on)window.addEventListener('deviceorientation',orient);
        }
        function sensor(on,msg){
            if(dead)return;
            clearTimeout(timer);origin=null;enabled=on;ready=false;
            gyro.innerHTML=icon('phone')+(on?' 傾きオフ':' 傾きオン');
            gyro.setAttribute('aria-pressed',String(on));
            status.textContent=msg||normalHint;
            listen(on&&visible);
            if(on)timer=setTimeout(()=>{if(!ready&&visible)sensor(false,'傾きが使えないときは指でなぞってね');},2700);
            if(!on)move(0,0);
        }
        gyro.hidden=calm()||!window.DeviceOrientationEvent||!navigator.maxTouchPoints;
        if(calm())status.textContent='タップで表と裏を切り替えられます';
        gyro.onclick=async()=>{
            if(asking)return;
            if(enabled){sensor(false);return;}
            asking=true;touched=true;
            try{
                if(typeof DeviceOrientationEvent.requestPermission==='function'&&await DeviceOrientationEvent.requestPermission()!=='granted'){
                    sensor(false,'許可なしでも、指でなぞると光ります');return;
                }
                sensor(true,'傾きを確認中…');
            }catch(_){sensor(false,'傾きが使えないときは指でなぞってね');}
            finally{asking=false;}
        };
        const off=observeVisible(hero,on=>{
            visible=on;listen(on&&enabled);
            if(on){origin=null;schedule();}else{cancelAnimationFrame(frame);frame=0;}
        });
        img.addEventListener('load',loaded,{once:true});
        if(img.complete)loaded();
        document.fonts?.ready.then(()=>{if(img.complete&&!dead)loaded();});
        return ()=>{
            dead=true;cancelAnimationFrame(frame);clearTimeout(timer);
            off();listen(false);img.removeEventListener('load',loaded);front.width=back.width=1;
        };
    }
    return {mount};
})();
/* Fitting room adapted from 16stan/key-studio.js. Keep each diagnosis checkout anchor. */
const ResultKey = (() => {
    'use strict';
    const {icon,escape,drag}=StanPlay;
    const {clamp,reduced,embedded}=StanToy;
    const {sin,cos,PI,abs,round,max,min}=Math, turn=2*PI;
    const sheet='/16stan/key-scenes.webp';
    // Fractional print windows, in source photo coordinates. The originals have no alpha channel.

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
    function face(j,crops){
        const [x,y,w,h]=crops[j];
        return `<span class="ks-face ks-f${j}"><span><img alt="" draggable="false" style="left:${-100*x/w}%;top:${-100*y/h}%;width:${100/w}%;height:${100/h}%"></span></span>`;
    }
    function markup(data){
        const title=escape(data.displayName);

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
                        <i></i><i></i><i></i><i></i><i></i>${face(0,data.crops)}${face(1,data.crops)}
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
                <div class="ks-desc">限定アクリルキーホルダー<span>両面デザイン</span></div>
                <div class="ks-price"><strong>1,900<span>円</span></strong>
                    <button class="ks-photo" type="button">商品写真を見る</button>
                </div>
                <button type="button" class="ks-buy" aria-haspopup="dialog">${bag}このモビーをお迎えする${icon('arrow')}</button>
                <p class="ks-note">${data.preview?"キャラクターは試着イメージです。商品写真は共通見本です。":""}金具と背景は試着用です。商品仕様は写真をご確認ください。</p>
            </div>
        </div>
        <div class="ks-dialog" role="dialog" aria-modal="true" aria-labelledby="ksConfirm" hidden>
            <div class="ks-box">
                <button type="button" class="ks-close" aria-label="閉じる">${icon('close')}</button>
                <div class="ks-kicker">商品写真</div>
                <h3 id="ksConfirm">${title}</h3>
                <div class="ks-photos"><figure><img alt="${data.preview?"表面の共通見本":title+"の表面"}"><figcaption>オモテ${data.preview?"（共通見本）":""}</figcaption></figure>
                    <figure><img alt="裏面の見本"><figcaption>ウラ（見本）</figcaption></figure></div>
                <div class="ks-desc">限定アクリルキーホルダー<span>両面デザイン</span></div>
                <div class="ks-price"><strong>1,900<span>円</span></strong></div>
                <p>${data.preview?"写真は共通見本です。":""}試着用の金具や背景は注文内容に含まれません。</p>
                <p class="ks-caution"><b>次は実際の決済画面です。</b><br>商品と金額をご確認のうえ、お進みください。</p>
                <span data-checkout-slot></span>
                <button class="ks-back" type="button">試着に戻る</button>
            </div>
        </div>`;
    }
    function mount(data){
        const root=document.getElementById('keyStudio');
        if(!root)return;
        root.innerHTML=markup(data);
        // Reuse the real checkout anchor including its per-diagnosis analytics.
        const buy=data.buy;
        buy.removeAttribute('style');
        buy.className='ks-buy';
        buy.innerHTML='Stripeの購入画面へ'+pathOut;
        root.querySelector('[data-checkout-slot]').replaceWith(buy);
        root.setAttribute('aria-labelledby','ksTitle');
        const find=s=>root.querySelector(s), all=s=>Array.from(root.querySelectorAll(s));
        const frame=find('.ks-frame'), touch=find('.ks-touch'), graphic=find('.ks-graphic'),
              alt=find('.ks-alt'),plate=find('.ks-plate'), spine=find('.ks-spine'), shade=find('.ks-shade'),floor=find('.ks-floor'),
              status=find('.ks-notice'), side=find('.ks-side span'),flipText=find('.ks-flip span'),
              gyro=find('.ks-gyro'), dialog=find('.ks-dialog'),close=find('.ks-close');
        // The result's entrance animation creates a transformed ancestor. Keep the
        // modal in the viewport even when the reviewer's scroll position is deep.
        const portal=document.createElement('div');
        portal.id='ksCheckout';
        const wrap=root.closest('.wrap') || root.parentElement;
        const lastButton=find('.ks-back'), photosInBox=all('.ks-photos img'),box=find('.ks-box');
        for(const im of photosInBox){
            im.tabIndex=0;
            im.setAttribute('role','button');
            im.setAttribute('aria-pressed','false');
            im.onclick=()=>im.setAttribute('aria-pressed',String(im.parentElement.classList.toggle('expanded')));
            im.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();im.click();}};
        }
        let inertWas=false;
        const crops=data.crops, photos=[data.keyFrontPath,data.keyBackPath], imgs=all('.ks-face img');
        const tabs=all('.ks-scene'), hooks=all('.ks-hardware button');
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
            photosInBox.forEach((im,i)=>{if(!im.hasAttribute('src'))im.src=data.samples[i];});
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
            listening(false);closed();gl?.unload();
        };
    }
    return {mount};
})();

const captions={
    "文化祭センターステージモビー": ["気づけば司会を任されてる", "拍手が聞こえると本気が出る", "片付け中もみんなを笑わせる"],
    "体育祭モビー": ["リレーの順番に本気で悩む", "声が枯れても応援する", "負けた後も作戦会議"],
    "廊下ランウェイモビー": ["窓に映る前髪をチェック", "廊下で知り合いに会いがち", "制服にも自分のこだわり"],
    "屋上自由時間モビー": ["休み時間は空を見上げる", "面白そうならすぐ動く", "予定のない放課後が好き"],
    "応援団長モビー": ["人の見せ場で一番声が出る", "円陣を組むと落ち着く", "誰かの頑張りにすぐ気づく"],
    "学級委員モビー": ["話し合いのメモは任せて", "全員の意見を一度は聞く", "締切の前日に声をかける"],
    "成績掲示板モビー": ["平均点までしっかり確認", "褒められた科目ほど伸びる", "次の目標はもう決めてある"],
    "理科室研究モビー": ["気になると実験したくなる", "ノートの余白に仮説を書く", "答えより仕組みを知りたい"],
    "裏アカ拡散モビー": ["内輪のネタを拾うのが早い", "面白い投稿は即共有", "反応が来ると少しうれしい"],
    "部室たまり場モビー": ["部室にいつもの席がある", "練習後の雑談が長い", "内輪ネタがずっと残る"],
    "制服アレンジモビー": ["校則の範囲で差をつける", "小物を替えると気分も変わる", "気づいてもらえるとうれしい"],
    "教科書裏落書きモビー": ["余白にキャラが増えていく", "一人で遊びを発明する", "消すには惜しい絵がある"],
    "舞台袖実行委員モビー": ["本番前の確認は念入り", "足りない道具にすぐ気づく", "成功したら袖でガッツポーズ"],
    "図書委員モビー": ["静かな場所で話が弾む", "友達に合う一冊を選べる", "返却日をよく覚えてる"],
    "模試ランキングモビー": ["順位の推移まで覚えてる", "家でこっそり解き直す", "結果が出るまでそわそわ"],
    "自習室モビー": ["集中できる席が決まってる", "昨日の自分を超えたい", "納得するまで解き続ける"],
    "文化祭広報モビー": ["告知の写真選びに本気", "みんなのいい顔を見つける", "当日の反応も気になる"],
    "昼休みお弁当会モビー": ["お昼の席を先に確保", "おかずの交換で盛り上がる", "チャイムまで話し足りない"],
    "帰り道デートモビー": ["帰る時間をそっと合わせる", "寄り道の候補がいくつもある", "駅までの道が短すぎる"],
    "屋上ひみつ恋モビー": ["二人だけの場所を覚えてる", "人前ではさりげなく", "目が合うだけで一日幸せ"],
    "プリクラ拡散モビー": ["集まったらまず撮りたい", "落書きの分担が早い", "お気に入りはみんなに共有"],
    "購買前たまり場モビー": ["人気パンの時間に詳しい", "いつもの顔ぶれにほっとする", "買い物よりおしゃべりが長い"],
    "カップル自撮りモビー": ["二人が盛れる角度を知ってる", "記念日は写真で残す", "アルバムを何度も見返す"],
    "放課後即レスモビー": ["チャイムと同時に通知を見る", "好きな人の返信は最優先", "短い会話も長く続けたい"],
    "クラスアルバム映えモビー": ["集合写真の並びに気を配る", "友達の笑顔を引き出す", "ベストショットを厳選"],
    "図書室まったりモビー": ["窓際の席がお気に入り", "同じ本を回し読みする", "無言でも居心地がいい"],
    "ストーリー匂わせモビー": ["写真の端にヒントを残す", "曲選びにも意味がある", "見てほしい人の足跡を探す"],
    "ロッカー手紙モビー": ["便箋選びから真剣", "言葉は何度も書き直す", "渡す瞬間はちょっと照れる"],
    "ストーリー撮影班モビー": ["遊びながら動画を回す", "友達の名場面を逃さない", "帰り道には編集が済んでる"],
    "ネイルこだわりモビー": ["小さな違いが気になる", "色の組み合わせを考える", "好きなものを指先にのせる"],
    "匂わせプリクラモビー": ["全部は見せないのが好き", "切り取り方にこだわる", "気づく人だけ気づいてほしい"],
    "放課後こっそり通話モビー": ["帰宅後が二人の時間", "声を聞くだけで落ち着く", "おやすみからもう十分話す"],
    "余裕ぶっこきモビー": ["返信待ちでも趣味に集中", "一人の休日も楽しい", "切り替えが早いと言われる"],
    "メンタル紙モビー": ["平気な顔は得意", "小さな一言を思い出す", "安心できる言葉を覚えてる"],
    "病みスト即消しモビー": ["勢いで投稿してしまう", "見てほしいけど恥ずかしい", "朝には消えてるストーリー"],
    "黒背景ポエムモビー": ["夜になると言葉が浮かぶ", "選曲に気持ちを込める", "昔の投稿はちょっと照れる"],
    "即レス命モビー": ["通知音にすぐ反応", "会話のテンポが大切", "既読がつくとうれしい"],
    "返信こないと死モビー": ["送った時間を覚えてる", "忙しいのかなと考える", "一言の返信でほっとする"],
    "量産型メンヘラモビー": ["おそろいに弱い", "好きな人の話が止まらない", "かわいい写真で愛情表現"],
    "共依存沼モビー": ["次の約束をすぐ立てたい", "同じ趣味がどんどん増える", "二人の習慣を大切にする"],
    "情緒ジェットコースターモビー": ["一言で気分が急上昇", "考えすぎて急ブレーキ", "一人の時間で元気を戻す"],
    "闇堕ちモビー": ["好きなほど素直になれない", "下書きがどんどん増える", "本音は安心してから話したい"],
    "メンヘラ発動モビー": ["ふとした変化に気づく", "本音を隠しきれない日も", "仲直りすると笑顔が戻る"],
    "好きすぎて滅モビー": ["好きな場面を脳内再生", "小さな約束も忘れない", "会った直後にもう会いたい"],
    "独占欲バグモビー": ["一番に教えてほしい", "二人だけの呼び方が好き", "特別扱いにめっぽう弱い"],
    "イカ焼きモビー": ["ちょっとした話にもやきもち", "気になるのに平気なふり", "好きの一言がよく効く"],
    "情緒バグモビー": ["短い返信にも意味を探す", "一喜一憂が顔に出る", "会うと悩みを忘れがち"],
    "恋愛ゾンビモビー": ["思い出の曲で記憶が戻る", "もう平気と言った後に揺れる", "好きだった時間を忘れない"],
    "花束の主人公モビー": ["うれしい気持ちはすぐ伝える", "記念日の演出が好き", "二人の思い出を形にする"],
    "秘密の星モビー": ["好きな気持ちを胸にしまう", "目が合った瞬間を覚えてる", "二人だけの合図がうれしい"],
    "ひなたの愛され人モビー": ["笑顔につられて笑う", "小さな親切にも気づく", "一緒にいるだけで満足"],
    "雨宿りの待ち人モビー": ["相手のペースを待てる", "静かに隣にいてほしい", "帰り際の一言を覚えてる"],
    "風まかせの小悪魔モビー": ["思いつきでデートに誘う", "予定外の寄り道が好き", "追われると少し照れる"],
    "月影のミューズモビー": ["言葉より雰囲気で伝える", "夜の散歩で本音が出る", "一人の時間も大切"],
    "晴れ間の本命モビー": ["普段の会話で距離を縮める", "一緒に笑える人に弱い", "会える日は朝からご機嫌"],
    "静かな灯モビー": ["さりげなく相手を支える", "何気ない習慣を大事にする", "穏やかな時間が好き"],
    "恋に旗を振る人モビー": ["好きなら自分から誘う", "二人の予定を考えるのが好き", "背中を押す言葉が得意"],
    "胸奥のロマンモビー": ["理想の場面を想像する", "大事な言葉ほど慎重", "思い出の品を取っておく"],
    "陽だまりを分ける人モビー": ["いいことはすぐ共有", "相手の喜ぶ顔が見たい", "疲れた日ほど優しくしたい"],
    "毛布をかける守り人モビー": ["寒くないか気になる", "疲れた顔にすぐ気づく", "言葉より行動で支える"],
    "地図を広げる冒険家モビー": ["行きたい場所が増えていく", "初めての体験を共有したい", "迷い道も思い出にする"],
    "夜風のロマンチストモビー": ["夜景を見ると話が弾む", "帰り道に本音がこぼれる", "余韻をゆっくり楽しむ"],
    "余白を飾る演出家モビー": ["小さなサプライズが好き", "相手の好みを覚えてる", "予定を詰めすぎない"],
    "静かな港の相棒モビー": ["別々のことをしても心地いい", "いつもの場所に安心する", "長い目で二人を考える"]
};

function short(text,max=22){
    const first=String(text||'').split(/[。！]/)[0];
    return first.length<=max?first:first.slice(0,max-1)+'…';
}
function enhance(cta){
    const info=JSON.parse(decodeURIComponent(cta.dataset.card));
    const {source,resultName:displayName,resultId:code,sourceLabel:label}=JSON.parse(decodeURIComponent(cta.dataset.diagnosis));
    const preview=source==='16renai',school=source==='16school';
    const hero=preview?cta.previousElementSibling:cta.parentElement;
    const target=hero.querySelector(preview?'.love-result-hero__media':'.char-image-placeholder');
    const img=target.querySelector('img');
    const panel=document.querySelector('#resultProductPanelAcrylic');
    const product=panel?.parentElement||document.querySelector('.love-keyholder-card');
    const stories=captions[displayName]||info.axes.slice(0,3).map(a=>a.leftPct>=50?a.left:a.right);
    const site='mobby.online/'+source;
    const data={...info,hero,target,cta,displayName,code,stories,site,label,
        axisDisplay:Object.fromEntries(info.axes.map(a=>[a.key,a])),
        topic:(school?'学校':preview?'恋愛':'メンヘラ')+'あるある',
        footerTitle:school?'学校での強み':preview?'相性がいい相手':'心の傾向',
        footer:short(info.footer||stories[2]),line:short(info.line||stories[0]),
        xIntentUrl:'https://twitter.com/intent/tweet?text='+encodeURIComponent(label+'の結果は「'+displayName+'」でした！')+'&url='+encodeURIComponent('https://www.'+site+'/')};
    const cleanup=[];
    if(img){
        img.loading='eager';
        try{cleanup.push(ResultCard.mount(data));}catch(e){console.warn('Result card',e);}
    }
    if(product&&img){
        const buy=product.querySelector('a[data-stripe-product-type]');
        const samples=Array.from(product.querySelectorAll('img'),im=>im.src);
        const root=document.createElement('section');
        root.id='keyStudio';
        product.before(root);
        const backup=buy.cloneNode(true);
        const holder=buy.parentNode;
        const original=buy.innerHTML;
        try{
            const front=preview?[0,0,1,1]:info.male?[.21,.32,.565,.54]:[.212,.364,.553,.54];
            cleanup.push(ResultKey.mount({...data,buy,samples,preview,imgPath:img.src,
                crops:[front,[.21,.36,.55,.54]],keyFrontPath:preview?img.src:samples[0],keyBackPath:samples[1]}));
            product.hidden=true;
        }catch(e){
            root.remove();
            buy.className=backup.className;buy.style.cssText=backup.style.cssText;buy.innerHTML=original;
            holder.append(buy);console.warn('Key studio',e);
        }
    }
    return ()=>{for(const stop of cleanup)stop?.();StanSave.close();};
}
let current,dispose;
function sync(){
    const next=document.querySelector('[data-card][data-line-ai-mobby-cta]');
    if(next===current)return;
    current=next;dispose?.();dispose=null;
    if(next)dispose=enhance(next);
}
new MutationObserver(sync).observe(document.body,{subtree:true,childList:true});
sync();
})();
