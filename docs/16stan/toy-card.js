/* CSS perspective + two canvas faces. The same artwork is painted again for high-res PNG. */
window.StanCard=(()=>{
    'use strict';
    const {icon,escape,observeVisible,drag}=StanPlay;
    const {rounded:box,label,gradient,sparkle,sheet,exportMenu}=StanSave;
    const {clamp,reduced,eco}=StanToy;
    const stories={
        こなはひ:['当落の日は朝からそわそわ','双眼鏡の先はずっと自担','終演直後の第一声は「無理」'],
        こなはみ:['会場に着く前に交換の約束','全員の見せ場でペンラを振る','帰り道はみんなの名場面大会'],
        こなしひ:['チケットは迷わず単番','予定表には推しの予定が先','拍手にありったけの愛を込める'],
        こなしみ:['見逃せないのは一瞬の目配せ','昨日と違うアドリブに気づく','帰り道は静かに余韻に浸る'],
        こうはひ:['公式の通知は最優先','配信のコメント欄が最前列','毎日の投票も欠かさない'],
        こうはみ:['推しの交友関係まで詳しい','気づけば布教用の相関図が完成','「わかる！」のリプがごほうび'],
        こうしひ:['見る専アカでそっと応援','家で推しを眺める時間が好き','グッズは自分が欲しいものだけ'],
        こうしみ:['画像フォルダは細かく分類','共演者の発言もチェック','名場面は秒数まで覚えてる'],
        まなはひ:['初日になると急に投稿が増える','告知と同時に宿を探す','帰りの電車で感想が止まらない'],
        まなはみ:['帰り道にセトリを復元','週末はイベントに全力','打ち上げは演出の答え合わせ'],
        まなしひ:['本命の公演だけは譲れない','ひとりでじっくり開演待ち','あの一瞬は自分だけの宝物'],
        まなしみ:['久々の現場で成長に感動','昔の映像を見返してまた涙','脇を固める仲間にも注目'],
        まうはひ:['週末の夜に配信を一気見','10秒戻して、もう一回','遅れてきた感想が長文になる'],
        まうはみ:['平日は静か、週末に本領発揮','気になる話は出典まで追う','「保存したよ」の一言に弱い'],
        まうしひ:['感想は心の中でじっくり','同じ場面を何度もリピート','新着より好きな作品を優先'],
        まうしみ:['休日はお茶とお菓子と推し','公式のお知らせをそっと確認','推しの仲間まで好きになる']
    };
    const foil=['#ffd1dc','#e7b0ed','#aff4ff','#ffffce','#fda2d4','#c4adff','#92f0ff','#fff1ac','#ffbfdf'];
    const ink='#4d2e52',violet='#7042aa',berry='#a32c70';
    function paintFace(canvas,data,photo,back,w=800) {
        const {code,displayName,ch,axisDisplay,meter}=data;
        const number=String(StanPieces.artCode.indexOf(code)+1).padStart(2,'0');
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
            c.drawImage(photo,36,74,428,428);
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
            const line=meter?.line||ch.catch.replace(/[「」]/g,'');
            txt(line,250,581,22,418,berry,700);
            box(c,40,608,420,47,23,gradient(c,40,610,460,650,['#fae4ed','#ebdefa']));
            txt(code,129,632,22,123,violet);
            c.fillStyle='#c69cb9';c.fillRect(205,619,1.6,24);
            txt(meter?'推し活依存度  '+meter.score+'%':'推し活モビー診断',327,632,20,208,berry);
        } else {
            txt(displayName,250,101,29,418);
            c.fillStyle='#e6cedf';c.fillRect(44,131,412,2);
            const A=Object.values(AXES);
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
            txt('推し活あるある',250,398,21,320,berry);
            stories[code].forEach((s,i)=>{
                sparkle(c,65,434+36*i,9,'#d77bba');
                txt(s,86,434+36*i,21,355,ink,700,'left');
            });
            const friend=CH[ch.compatibility.good.code];
            txt('相性ぴったりの推し活仲間',250,568,19,414,violet);
            txt(friend.displayName,250,604,25,420);
            sparkle(c,95,650,8,'#d188d9');sparkle(c,405,650,8,'#d188d9');
            txt('mobby.online/16stan',250,650,20,300,berry);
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
            label(ctx,'推し活モビー診断',540,150,52,960,berry);
            one(540,907,900,false,-.034);
            label(ctx,data.meter?.comparison||data.displayName,540,1640,43,962,violet);
            label(ctx,'#推し活モビー診断    mobby.online/16stan',540,1775,36,952,ink,700);
        }
        return canvas;
    }
    function mount(data){
        const {app,code,ch,displayName,xIntentUrl}=data;
        const hero=app.querySelector('.result-hero');
        const target=hero.querySelector('.char-image-placeholder');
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
            <a class="tc-room-link" href="#toyRoom">あなたの推し活部屋へ ${icon('down')}</a>`;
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
                    area.hidden=false;hero.classList.add('tc-ready');target.hidden=true;
                    press.setAttribute('aria-describedby','tcDescription');
                    announce();
                    idleStart=performance.now();schedule();
                }
            }catch(_){target.hidden=false;area.hidden=true;hero.classList.remove('tc-ready');}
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
                Object.values(AXES).map(a=>a.left+data.axisDisplay[a.key].leftPct+'%、'+a.right+data.axisDisplay[a.key].rightPct+'%').join('。')+'。'+stories[code].join('。')+'。相性ぴったりは'+CH[ch.compatibility.good.code].displayName:
                displayName+'、'+(data.meter?.line||ch.catch);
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
