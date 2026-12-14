/* Room interactions and rendering. The points for the explanations stay in world coordinates. */
window.StanRoom=(()=>{
    'use strict';
    const {pose,camera,clamp,turn,reduced}=StanToy;
    const {drag,icon,escape}=StanPlay;
    const {sheet,sparkle,label,rounded,exportMenu}=StanSave;
    const furniture={
        こ:['カレンダー','毎日チェックの卓上カレンダー','朝の通知チェックも、寝る前のひと巡りも。推しの予定がひとつ入ると、何でもない火曜日が楽しみになる。'],
        ま:['お楽しみ箱','週末のお楽しみボックス','「あとで見る」にためた配信と新作。週末、飲み物もお菓子もそろえて、一気に推しの世界へ。'],
        な:['遠征セット','いつでも出発、遠征セット','当落はまだ先なのに、もう会場から駅までの道を調べてる。双眼鏡のピント合わせもお手のもの。'],
        う:['大画面','最前列はおうちの特等席','巻き戻しボタンまでがライブの一部。さっきの表情をもう一回、もう一回だけ。'],
        は:['撮影デスク','布教のための撮影デスク','アクスタに自分が映り込まない角度を探して、気づけば写真が30枚。最高の1枚で推しの魅力を伝えたい。'],
        し:['秘密の手帳','推しと私の秘密の手帳','投稿しなかった感想ほど、実は長文。あの瞬間の気持ちは、私だけのページにしまっておく。'],
        ひ:['特等席','ひとりじめの特等席','全員集合の写真でも、ピンポイントで推しを見つける速さは誰にも負けない。一番いい場所は当然、推しの席。'],
        み:['ぬい棚','ぎゅっと集合、仲良しぬい棚','この2人は隣同士、こっちはあの日の並び。ぬいの置き方だけで、関係性をひと晩語れちゃう。']
    };
    function describe({axisDisplay,code}){
        return Object.values(AXES).map((a,i)=>{
            const [short,name,text]=furniture[code[i]],left=code[i]===a.leftCode;
            const pct=axisDisplay[a.key][left?'leftPct':'rightPct'];
            return {short,name,text,side:left?a.left:a.right,pct,key:a.name};
        });
    }
    function poster(view,format,data,items,night){
        const story=format==='story',h=story?1920:1350;
        const {ctx:c,canvas}=sheet(1080,h,night);
        const ink=night?'#fff5ec':'#482747',hot=night?'#ffb4e3':'#aa3279';
        const offset=story?236:0;
        rounded(c,33,33,1014,h-66,57,null,night?'#fff1ff65':'#ffffffce',4);
        const text=(s,y,size,color=ink)=>label(c,s,540,y,size,930,color);
        text('M O B B Y    /    M Y   R O O M',offset+91,24,hot);
        text(data.displayName+'の部屋',offset+157,53);
        sparkle(c,213,offset+92,21,hot);sparkle(c,867,offset+92,21,hot);
        c.save();rounded(c,43,offset+197,994,949,53);c.clip();
        c.shadowColor=night?'#08011e88':'#73326246';
        c.shadowBlur=36;c.shadowOffsetY=25;
        view.snapshot(c,43,offset+197,994,949);c.restore();
        items.forEach(({side,pct},i)=>{
            const x=88+229*i,y=offset+1157;
            rounded(c,x,y,215,67,34,night?'#ffffff22':'#ffffffc6');
            label(c,side+' '+pct+'%',x+107.5,y+34,29,194,i%2?ink:hot);
        });
        text('#推し活モビー診断    mobby.online/16stan',offset+1274,29,hot);
        return canvas;
    }
    function mount(data){
        const host=data.app.querySelector('#toyRoom');
        if(!host||!StanDiorama)return;
        const items=describe(data),lookup=q=>host.querySelector(q);
        const keys=items.map((item,i)=>`<button type="button" data-spot="${i}" aria-pressed="false">${item.short}</button>`).join('');
        const pins=items.map((item,i)=>`<span class="tr-star" data-pin="${i}">✦</span>`).join('');
        host.innerHTML=`
            <section class="panel tr-panel" aria-labelledby="tr-title">
                <span class="tr-cap">MY ROOM　/　${escape(data.code)}</span>
                <h2 id="tr-title">あなたの推し活部屋</h2>
                <p class="tr-byline">24問の答えから、モビーの部屋ができたよ。</p>
                <div class="tr-scene">
                    <div class="tr-viewport" tabindex="0" role="group" aria-label="立体の推し活部屋。左右にドラッグまたは矢印キーで回転。下のボタンで家具を選べます">
                        <div class="tr-draw"></div>
                        <div class="tr-pins" aria-hidden="true">${pins}</div>
                    </div>
                    <div class="tr-ambient" aria-hidden="true"></div>
                    <button type="button" class="toy-control tr-light" aria-pressed="false">${icon('night')} 夜にする</button>
                    <div class="tr-zoom toy-controls">
                        <button type="button" class="tr-plus" aria-label="拡大">${icon('plus')}</button>
                        <button type="button" class="tr-minus" aria-label="縮小">${icon('minus')}</button>
                    </div>
                    <button type="button" class="toy-control tr-reset" aria-label="最初の角度と大きさに戻す">${icon('home')} 元に戻す</button>
                    <span class="tr-rotate">${icon('spin')} 360°</span>
                </div>
                <p class="tr-hint">左右にスワイプで回転。<b>✦</b> をタップでのぞいてみてね。</p>
                <div class="tr-keys" aria-label="気になるアイテムを選ぶ">${keys}</div>
                <div class="tr-about" aria-live="polite" aria-atomic="true"></div>
                <button type="button" class="primary tr-save">${icon('save')} この角度で部屋を保存</button>
            </section>`;
        const panel=lookup('.tr-panel'),scene=lookup('.tr-scene'),stage=lookup('.tr-viewport'),draw=lookup('.tr-draw'),
              pinsList=Array.from(host.querySelectorAll('.tr-star')),buttons=Array.from(host.querySelectorAll('[data-spot]')),
              about=lookup('.tr-about'),light=lookup('.tr-light'),save=lookup('.tr-save');
        let model,view,watcher,dead=false,selected=-1,tapped=-2000,born,
            night=false,pressed=false,angle=.751,from=0,speed=0,oldDx=0,lastMove=0,
            zoom=1,goal=1,n=0,prev=0,point=[0,1.42,0],target=point.slice(),spotXY=[],lastTap=0;
        const home=[0,1.42,0],baseYaw=.751;
        const ease=x=>1-(1-x)**3;
        function frame(time,ratio,lite,cpu,snap){
            const {left,right,floor,pieces,actor}=model;
            if(born===undefined)born=time;
            const dt=clamp(time-prev,0,68);prev=time;
            const still=lite||snap||reduced();
            const since=still?3000:time-born;
            const intro=clamp(since/1100);
            if(!pressed&&Math.abs(speed)>.00006&&!snap){
                if(lite)speed=0;
                else{angle+=speed*dt;speed*=Math.exp(-dt/150);}
            }
            let more=false;
            const mix=(a,b)=>{
                if(still||Math.abs(b-a)<.002)return b;
                more=true;return a+(b-a)*(1-Math.exp(-dt/85));
            };
            if(snap){
                // Saving immediately after a tap always uses the selected light.
                n=night?1:0;
            }else{
                for(let i=0;i<3;i++)point[i]=mix(point[i],target[i]);
                zoom=mix(zoom,goal);n=mix(n,night?1:0);
            }
            const yaw=angle-.158*(1-ease(intro));
            const cam=camera(yaw,.566,Math.max(9.48,8.51*ratio)/zoom,...point,ratio,n);
            const parts=[pose(floor)];
            // Fade the near wall, then cull it, so shelves stay accessible at every angle.
            const wall=(obj,x,z,rotation,amount)=>{
                const alpha=clamp((amount+.071)/.36),k=.12+.88*ease(clamp(since/400));
                if(alpha>.005)parts.push(pose(obj,x,0,z,rotation,1,0,0,cpu?Math.round(alpha):alpha,k));
            };
            wall(left,-3.009,0,Math.PI/2,Math.sin(yaw));
            wall(right,0,-3.009,0,Math.cos(yaw));
            const pr=clamp((time-tapped)/496);
            const width=draw.clientWidth,height=draw.clientHeight;
            spotXY=[];
            pieces.forEach(({x,z,height:h,yaw:r,model:m},i)=>{
                const a=clamp((since-190-i*122)/365);
                const b=selected===i&&!still?Math.sin(pr*Math.PI)*.225:0;
                const k=ease(a)+.068*Math.sin(Math.PI*a);
                if(a>0)parts.push(pose(m,x,.014+(1-a)**3*1.046+b,z,r,k,b*.32));
                if(snap)return;
                const pin=pinsList[i],hit=cam.project([x,h+(i===0?.01:i===3?.87:.757)+b,z]),center=cam.project([x,h*.51,z]);
                const X=hit[0]*width+(i===0?.064*width:0),Y=hit[1]*height;
                spotXY.push([X,Y,center[0]*width,center[1]*height]);
                pin.style.transform='translate3d('+X.toFixed(1)+'px,'+Y.toFixed(1)+'px,0)';
                pin.style.opacity=(a<.92||X<7||X>width-7||Y<9||Y>height-8)?0:selected===i?1:selected>=0?.58:1;
            });
            const a=clamp((since-699)/493),jump=(1-a)**3*2.38+.143*Math.sin(a*Math.PI*2)**2;
            const hello=still?0:Math.sin(clamp((since-908)/1140)*Math.PI);
            const wave=hello*(1.11+.36*Math.sin(since/60));
            if(a>0)parts.push(...StanPieces.character(actor,-.028,.084,.422,.747,.813*ease(a),{
                wave,jump,roll:.048*hello,tall:1-.075*Math.sin(a*Math.PI*2)
            }));
            return {cam,parts,next:more||(!still&&(since<2100||pr<1||Math.abs(speed)>.00006))};
        }
        function show(id){
            if(id<0){
                about.innerHTML='<strong>'+escape(data.displayName)+'の部屋</strong><p>家具はあなたの推し方を映すヒント。どれがいちばん自分らしい？</p>';
            }else{
                const {side,pct,key,name,text}=items[id];
                about.innerHTML=`<span class="tr-tag">${key}　${side} ${pct}%</span><strong>${name}</strong><p>${text}</p>`;
            }
            buttons.forEach((b,i)=>{
                b.setAttribute('aria-pressed',String(id===i));
                pinsList[i].classList.toggle('is-current',id===i);
            });
        }
        function start(){
            if(view||dead)return;
            watcher?.disconnect();
            try{
                model=StanDiorama.build(data.code);
                view=StanToy.mount(draw,'room',frame);
            }catch(_){
                panel.classList.add('tr-text');
                lookup('.tr-hint').textContent='家具の名前をタップすると、あなたの推し方がわかるよ。';
                save.hidden=true;
            }
        }
        function zoomTo(value){
            goal=clamp(value,1,2.2);
            if(goal<=1){
                target=home.slice();selected=-1;show(-1);
            }
            lookup('.tr-minus').disabled=goal<=1;
            lookup('.tr-plus').disabled=goal>=2.2;
            view?.request();
        }
        function focus(id){
            start();
            if(selected===id)id=-1;
            selected=id;show(id);speed=0;tapped=performance.now();
            if(id<0){zoomTo(1);return;}
            if(!model)return;
            const piece=model.pieces[id];
            target=[piece.x*.76,.54*piece.height+.23,piece.z*.76];
            const diff=piece.yaw-angle;
            angle+=Math.atan2(Math.sin(diff),Math.cos(diff))*.28;
            zoomTo(1.68);
        }
        function reset(){
            speed=0;angle=baseYaw;zoomTo(1);
        }
        buttons.forEach((b,i)=>b.onclick=()=>focus(i));
        lookup('.tr-plus').onclick=()=>{start();zoomTo(goal+.3);};
        lookup('.tr-minus').onclick=()=>{start();zoomTo(goal-.3);};
        lookup('.tr-reset').onclick=()=>{start();reset();};
        light.onclick=()=>{
            start();night=!night;
            light.innerHTML=night?icon('sun')+' 昼にする':icon('night')+' 夜にする';
            light.setAttribute('aria-pressed',String(night));
            scene.classList.toggle('tr-dark',night);view?.request();
        };
        save.onclick=()=>{
            start();if(!view)return;
            speed=0;
            exportMenu(save,'推し活部屋を保存',[['post','投稿 4:5'],['story','縦 9:16']],
                format=>poster(view,format,data,items,night),'mobby-room-'+data.code);
        };
        let lastX=0,lastY=0,pinch=0,wasPinch=false;
        const cancel=drag(stage,{
            start(){
                start();pressed=true;from=angle;oldDx=0;speed=0;lastMove=performance.now();
                stage.classList.add('turning');
            },
            move(dx){
                if(pinch||!view)return;
                const now=performance.now(),k=turn*.613/stage.clientWidth;
                angle=from-dx*k;
                speed=clamp(.49*speed-.51*(dx-oldDx)*k/Math.max(9,now-lastMove),-.009,.009);
                lastMove=now;oldDx=dx;view.request();
            },
            end(cancelled){
                pressed=false;stage.classList.remove('turning');
                if(cancelled||performance.now()-lastMove>97||view?.lite())speed=0;
                view?.request();
            },
            tap(e){
                if(pinch||wasPinch)return;
                start();
                const box=stage.getBoundingClientRect(),x=e.clientX-box.left,y=e.clientY-box.top;
                const now=performance.now();
                if(now-lastTap<295&&Math.hypot(x-lastX,y-lastY)<26){lastTap=0;zoomTo(goal>1.3?1:1.78);return;}
                lastTap=now;lastX=x;lastY=y;
                let best=-1,distance=Infinity;
                spotXY.forEach(([a,b,c,d],i)=>{
                    const dot=Math.hypot(a-x,b-y),item=Math.hypot(c-x,d-y);
                    const dist=dot<23?dot:23+item;
                    if(dist<distance&&(dot<23||item<Math.min(80,box.width*.123*zoom))){
                        best=i;distance=dist;
                    }
                });
                if(best>=0||selected>=0)focus(best);
            }
        });
        // Keep vertical scrolling native. Only a two-finger gesture beginning inside uses room zoom.
        const distance=touch=>Math.hypot(touch[0].clientX-touch[1].clientX,touch[0].clientY-touch[1].clientY);
        stage.addEventListener('touchstart',e=>{
            if(e.touches.length===1){wasPinch=false;speed=0;}
            if(e.touches.length!==2)return;
            start();cancel();speed=0;pressed=false;wasPinch=true;
            stage.classList.remove('turning');
            pinch=distance(e.touches)/goal;
        },{passive:true});
        stage.addEventListener('touchmove',e=>{
            if(e.touches.length!==2||!pinch)return;
            if(e.cancelable)e.preventDefault();
            zoomTo(distance(e.touches)/pinch);
        },{passive:false});
        for(const key of ['touchend','touchcancel'])stage.addEventListener(key,e=>{
            if(e.touches.length<2)pinch=0;
        },{passive:true});
        stage.addEventListener('keydown',e=>{
            if(!['ArrowRight','ArrowLeft','+','-','Home','Escape'].includes(e.key))return;
            e.preventDefault();start();speed=0;
            if(e.key==='Home'||e.key==='Escape')reset();
            else if(e.key==='+'||e.key==='-')zoomTo(goal+(e.key==='+'?.3:-.3));
            else angle+=e.key==='ArrowRight'?-.28:.28;
            view?.request();
        });
        show(-1);zoomTo(1);
        if('IntersectionObserver' in window){
            watcher=new IntersectionObserver(entries=>{
                if(entries.some(e=>e.isIntersecting))start();
            },{rootMargin:'180px 0px'});
            watcher.observe(scene);
        }else start();
        const link=data.app.querySelector('.tc-room-link');
        if(link)link.onclick=e=>{
            e.preventDefault();start();
            host.scrollIntoView({block:'start',behavior:reduced()?'instant':'smooth'});
        };
        return ()=>{
            dead=true;watcher?.disconnect();view?.dispose();
            if(view)StanToy.clear();model=null;
        };
    }
    return {mount};
})();
