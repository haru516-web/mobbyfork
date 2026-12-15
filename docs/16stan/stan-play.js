/* 16stan enhancement lifecycle. The quiz always owns input, validation and scoring. */
window.StanPlay = (() => {
    'use strict';
    const {pose,camera,mount,clamp,turn,reduced}=StanToy;
    const {character,stageKit}=StanPieces;
    const axes=['A','B','C','D'];
    const props={こ:'手帳',ま:'キャリー',な:'ペンライト',う:'ヘッドホン',は:'スマホ',し:'ノート',ひ:'アクスタ',み:'ぬいコレ'};
    const chapter=['モビーと出会った！','グッズが増えてきた！','ライト、点灯！','コーデが決まってきた！','ラストスパート！','もうすぐ完成！'];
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
    let live=null, kit,mini=false;
    try{mini=sessionStorage.getItem('stan-mini')==='1';}catch(_){}
    function leave(){
        live?.dispose();live=null;
        document.body.classList.remove('stan-playing','stan-revealed');
        document.querySelectorAll('.toy-comet').forEach(p=>p.remove());
    }
    function flight(from,to,color) {
        if(!from||!from.animate||reduced())return;
        const a=from.getBoundingClientRect(),b=to.getBoundingClientRect();
        const x=a.left+a.width/2,y=a.top+a.height/2,tx=b.left+b.width/2-x,ty=b.top+b.height*.51-y;
        const mote=document.createElement('span');
        mote.className='toy-comet';
        Object.assign(mote.style,{left:x+'px',top:y+'px',color});
        document.body.append(mote);
        const go=mote.animate([{transform:'scale(.6)'},{transform:'translate('+tx*.31+'px,'+ty*.59+'px) scale(1.2)'},{transform:'translate('+tx+'px,'+ty+'px) scale(.18)',opacity:.35}],{duration:340,easing:'ease-in'});
        go.onfinish=go.oncancel=()=>mote.remove();
    }

    function intro(host) {
        if(!host)return;
        kit=kit||stageKit();
        let start=performance.now(), direction=0, origin=0;
        const btn=host.querySelector('button');
        const view=mount(btn,'stage',(now,ratio,lite,cpu)=>{
            const age=(now-start)/1000;
            const t=reduced()||cpu?5:age,b=clamp(1-t/1.04);
            const spin=.08+direction+.13*Math.sin(t*2.9)*b;
            const hop=Math.max(0,Math.sin(t*5.4))*b;
            const parts=[pose(kit.podium,0,0,0,0,1.03),
                ...character(kit.actor,0,.024,0,spin,1.24,{wave:1.05+hop*.9,roll:-.075+b*.21,jump:hop*.28}),
                pose(kit.props['な'],-1.98,.37+.11*Math.sin(t*3),-.06,.48,.94,.185),
                pose(kit.props['は'],1.93,.382+.105*Math.cos(t*3),.06,-.28,1.05,-.17),
                pose(kit.props['ひ'],-1.67,1.77+.07*Math.cos(t*3),-.38,.22,.64,-.24),
                pose(kit.props['み'],1.64,1.71+.07*Math.sin(t*3),-.38,-.32,.72,.25)];
            return {cam:camera(-.044,.19,Math.max(5.48,ratio*3.21),0,1.018,0,ratio),parts,next:t<(lite?1.2:4.7)};
        });
        drag(btn,{tap(){start=performance.now();view.request();},start(){origin=direction;},
            move(x){direction=origin+x*.018;view.request();}});
        live={dispose:view.dispose};
    }
    function quiz(panel,page,answers,result) {
        const host=panel.querySelector('.progress-wrap');
        if(!host)return;
        kit=kit||stageKit();
        document.body.classList.add('stan-playing');
        const stage=document.createElement('section');
        stage.className='m-stage';stage.dataset.page=page+1;
        stage.innerHTML=`
            <div class="m-stage-set">
                <div class="m-stage-beams" aria-hidden="true"></div>
                <button type="button" class="toy-stage-touch" aria-label="モビーにタッチ。左右ドラッグで向きを変える"></button>
                <div class="toy-burst" aria-hidden="true"></div>
            </div>
            <div class="m-stage-info">
                <span class="m-stage-step">STAGE &nbsp;0${page+1} / 06</span>
                <span class="m-stage-note" aria-live="polite"></span>
            </div>
            <button type="button" class="m-stage-toggle"></button>`;
        const h=panel.querySelector('h2');
        h.before(stage); h.classList.add('toy-sr');
        stage.append(host);
        const touch=stage.querySelector('.toy-stage-touch'),toggle=stage.querySelector('.m-stage-toggle');
        const note=stage.querySelector('.m-stage-note'),burst=stage.querySelector('.toy-burst');
        panel.querySelector('details')?.classList.add('m-glossary');
        let count=0, codes=['','','',''], switched=[0,0,0,0], feedback=-2000, energy=0,
            yaw=0, initial=0,  finale=-5000, timer=0, answerTime=0, phase=0;
        const refreshMini=()=>{
            stage.classList.toggle('mini',mini);
            toggle.setAttribute('aria-expanded',String(!mini));
            toggle.innerHTML=icon(mini?'down':'up')+(mini?'広げる':'ミニ');
        };
        refreshMini();
        toggle.onclick=()=>{
            mini=!mini;
            try{sessionStorage.setItem('stan-mini',mini?'1':'0');}catch(_){}
            refreshMini();
            view.refresh();
        };
        function status(){
            note.textContent=count===24?'推し活スタイル、完成！':count===0?'タップしてみてね':count>=20?'あと'+(24-count)+'問！':chapter[page];
        }
        function pop(strength) {
            if(reduced()||mini||view.lite()||!burst.animate)return;
            burst.replaceChildren();
            for(let i=0;i<(strength>=3?9:3);i++){
                const star=document.createElement('i');
                star.textContent=strength===0?'?':i%3?'✦':'♥';
                const angle=Math.PI*(.1+i*.8/(strength>=3?8:2)),radius=46+22*(i%2);
                star.style.color=['#fd6297','#ffae32','#8952cc'][i%3];
                burst.append(star);
                const a=star.animate([{opacity:0,transform:'translate(0,0) scale(.2)'},
                    {opacity:1,offset:.35},{opacity:0,transform:'translate('+Math.cos(angle)*radius*1.6+'px,'+(-Math.sin(angle)*radius)+'px) scale(1.16) rotate(25deg)'}],
                    {duration:590,delay:i*11,easing:'ease-out'});
                a.onfinish=()=>star.remove();
            }
        }
        function react(val,button) {
            feedback=performance.now();
            energy=Math.abs(val-4);
            if(!view.lite()&&!mini)flight(button,touch,val<=4?'#dc428c':'#8255cb');
            pop(energy);
            view.request();
        }
        function sync(values,computed,btn,val) {
            const now=performance.now(),old=count;
            const entries=Object.keys(values);
            count=entries.length;
            const changed=[];
            const next=axes.map((key,i)=>{
                const visible=entries.some(id=>id[0]===key);
                if(!visible)return '';
                const c=computed.pcts[key]===50&&count<24?'':computed.code[i];
                if(c!==codes[i]){switched[i]=now;if(c)changed.push(props[c]);}
                return c;
            });
            codes=next;
            stage.dataset.items=codes.map(c=>props[c]||'').join(' ');
            stage.dataset.mode=codes[1]==='な'?'concert':codes[1]==='う'?'cozy':'start';
            stage.dataset.aura=codes[2]==='は'?'pink':'violet';
            stage.dataset.lighting=count<8?'dawn':count<16?'show':'peak';
            stage.dataset.spot=codes[3]==='ひ'?'solo':codes[3]==='み'?'team':'open';
            stage.style.setProperty('--lit',String(Math.min(.93,.18+count*.036)));
            status();clearTimeout(timer);
            if(btn){
                if(old!==24&&count===24){
                    finale=now;
                    if(!view.lite()&&!mini)stage.classList.add('m-finale');
                }
                answerTime=now;
                note.textContent=count===24?'できあがり！':changed.length?changed[0]+'が登場！':
                    val===4?'うーん、迷うね':Math.abs(val-4)===3?'わかる…！':'なるほど！';
                timer=setTimeout(status,1500);
                react(val,btn);
            }
            view.request();
        }
        const view=mount(touch,'stage',(now,ratio,lite,cpu)=>{
            const staticMode=reduced()||cpu||mini;
            if(mini)return {cam:camera(0,0,1,0,0,0,ratio),parts:[],next:false};
            const u=staticMode?1:clamp((now-feedback)/620);
            const pulse=Math.sin(Math.PI*u);
            const bounce=energy===3?Math.pow(Math.sin(Math.PI*clamp((u-.11)/.72)),1.4):0;
            const squash=energy===3?1-.16*Math.sin(clamp(u/.21)*Math.PI)+bounce*.1-.095*Math.sin(clamp((u-.78)/.22)*Math.PI):1;
            const lean=energy===0?-.31*pulse:(energy===3?.094:.162)*pulse;
            const welcome=staticMode||lite?0:Math.sin(now*.0026)*.022;
            const spin=staticMode?1:clamp((now-finale)/890);
            const rot=spin<1?turn*(1-(1-spin)**2):0;
            const width=Math.max(7.05,ratio*2.89),size=1.07+count*.006;
            const cam=camera(.02,.142,width,0,.94+.116*bounce,0,ratio);
            const parts=[pose(kit.podium,0,0,0,0,.86)];
            if(count>=16)parts.push(pose(kit.halo,0,1.055,-.83,0,.76,now*.00012));
            const signal=(energy===0?.05:energy===3?1.94:1.7)*pulse;
            const wave=.2+signal+(energy===1||energy===2?.31*Math.sin(5*Math.PI*u)*pulse:0);
            parts.push(...character(kit.actor,0,.022,.03,yaw+.08+welcome*1.7,size,
                {wave,tall:squash+welcome,roll:lean+welcome,jump:.26*bounce}));
            let anim=u<1||spin<1;
            // Grow outwards with each axis; turning does not affect the result.
            const positions=[[-2.63,.112,.42],[1.788,.09,-.05],[-1.788,.09,-.05],[2.63,.112,.42]];
            codes.forEach((c,i)=>{
                if(!c)return;
                const [px,y,z]=positions[i];
                const progress=staticMode?1:clamp((now-switched[i])/460);
                const k=progress<1?1-Math.pow(1-progress,3)*Math.cos(5*progress):1;
                const x=px*Math.cos(rot)+z*Math.sin(rot),depth=z*Math.cos(rot)-px*Math.sin(rot);
                const lift=staticMode||lite?0:.07*Math.sin(now*.0022+2*i);
                const scale=(i===1||i===2?.935:.815)*k;
                parts.push(pose(kit.platform,x,y+lift,depth,0,scale));
                parts.push(pose(kit.props[c],x,y+lift+.014,depth,-Math.sign(px)*.23+rot+yaw*.42,scale));
                if(progress<1)anim=true;
            });
            return {cam,parts,next:anim||(!lite&&!mini&&now-Math.max(phase,answerTime)<2700)};
        });
        phase=performance.now();
        drag(touch,{
            start(){initial=yaw;},
            move(x){yaw=clamp(initial+x*.012,-1.08,1.08);view.request();},
            end(){view.request();},
            tap(){react(1,null);note.textContent='えへへ！';clearTimeout(timer);timer=setTimeout(status,1100);}
        });
        touch.addEventListener('keydown',e=>{
            if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();yaw=clamp(yaw+(e.key==='ArrowLeft'?-.3:.3),-1,1);view.request();}
        });
        sync(answers,result);
        live={sync,dispose(){view.dispose();clearTimeout(timer);}};
    }
    function answer(values,computed,btn,val){
        if(live?.sync)live.sync(values,computed,btn,val);
    }
    function result(data) {
        document.body.classList.add('stan-revealed');
        const clean=[];
        for(const enhance of [window.StanCard,window.StanRoom,window.StanKey]){
            try { if(enhance)clean.push(enhance.mount(data)); }
            catch(err){console.warn('3D enhancement unavailable',err);}
        }
        live={dispose(){for(const stop of clean)stop?.();window.StanSave?.close();}};
    }
    return {intro,quiz,answer,result,leave,drag,observeVisible,icon,escape};
})();
