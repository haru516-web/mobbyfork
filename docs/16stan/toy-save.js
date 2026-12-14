/* Use a fresh tap for Web Share on iOS; the preview stays long-pressable in WebViews. */
window.StanSave=(() => {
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
            try{await navigator.share({files:[file],title:'推し活モビー診断'});}
            catch(e){if(e.name!=='AbortError')message.textContent='画像を長押しして保存してください。';}
        };
        all.forEach(b=>b.onclick=()=>select(b));select(all[0]);exit.focus({preventScroll:true});
    }
    return {close,exportMenu,sheet,label,gradient,rounded,sparkle};
})();
