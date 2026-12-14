/* Small shared orthographic renderer for the stage and the room. No runtime imports. */
window.StanToy = (() => {
    'use strict';
    const { sin, cos, PI, hypot, max, min, abs } = Math;
    const clamp = (x, lo = 0, hi = 1) => max(lo, min(hi, x));
    const turn = 2 * PI;
    const vec = (m,x,y,z) => [m[0]*x+m[3]*y+m[6]*z,m[1]*x+m[4]*y+m[7]*z,m[2]*x+m[5]*y+m[8]*z];
    const mul = (a,b) => [ ...vec(a,b[0],b[1],b[2]), ...vec(a,b[3],b[4],b[5]), ...vec(a,b[6],b[7],b[8]) ];
    function basis(y=0,z=0,x=0) {
        const c=cos(y),s=sin(y),b=cos(z),a=sin(z),u=cos(x),v=sin(x);
        return [c*b,a,-s*b, -c*a*u+s*v,b*u,s*a*u+c*v, c*a*v+s*u,-b*v,c*u-s*a*v];
    }
    const plus = (v,w) => [v[0]+w[0],v[1]+w[1],v[2]+w[2]];
    const palette = new Map();
    function rgb(hex) {
        if (!palette.has(hex)) {
            const n = parseInt(hex.replace('#',''),16);
            palette.set(hex,[(n>>16)/255,(n>>8&255)/255,(n&255)/255]);
        }
        return palette.get(hex);
    }
    // Vertex layout: position, normal, sRGB, finish. Negative finish = soft contact shadow.
    class Mesh {
        constructor() {
            this.m = basis(); this.o=[0,0,0]; this.k=1;
            this.v=[]; this.i=[]; this.tint=rgb('ffffff'); this.material=0;
        }
        part(x,y,z,ry,scale,fn,rz=0,rx=0) {
            const m=this.m,o=this.o,k=this.k;
            this.o=plus(o,vec(m,x*k,y*k,z*k)); this.m=mul(m,basis(ry,rz,rx)); this.k*=scale;
            fn(this); this.m=m; this.o=o; this.k=k;
        }
        paint(color,finish=0) { this.tint=rgb(color); this.material=finish; }
        point(x,y,z,nx,ny,nz,f=this.material) {
            const a=this.m,k=this.k,o=this.o,c=this.tint;
            const id=this.v.length/10;
            this.v.push(o[0]+(a[0]*x+a[3]*y+a[6]*z)*k,o[1]+(a[1]*x+a[4]*y+a[7]*z)*k,o[2]+(a[2]*x+a[5]*y+a[8]*z)*k,
                a[0]*nx+a[3]*ny+a[6]*nz,a[1]*nx+a[4]*ny+a[7]*nz,a[2]*nx+a[5]*ny+a[8]*nz,c[0],c[1],c[2],f);
            return id;
        }
        quad(a,b,c,d) { this.i.push(a,b,c,a,c,d); }
        // Box with shared planar regions and smoothly lit bevels.
        box(x,y,z,w,h,d,color,round=0,f=0) {
            this.paint(color,f);
            const r=min(round,w*.49,h*.49,d*.49);
            const half=[w/2,h/2,d/2],steps=r?4:2;
            for(let k=0;k<3;k++) for(const sign of [-1,1]){
                const u=(k+1)%3,v=(k+2)%3;
                const base=this.v.length/10;
                for(let j=0;j<steps;j++) for(let i=0;i<steps;i++) {
                    const n=[0,0,0],p=[0,0,0];
                    n[k]=sign;
                    n[u]=r?(i===0?-1:i===3?1:0):0;
                    n[v]=r?(j===0?-1:j===3?1:0):0;
                    const len=hypot(...n);
                    for(let a=0;a<3;a++) {
                        n[a]/=len;
                        const side=a===k?sign:((a===u?i:j)<steps/2?-1:1);
                        p[a]=(half[a]-r)*side+n[a]*r;
                    }
                    this.point(x+p[0],y+p[1],z+p[2],...n);
                    if(i&&j){const q=base+j*steps+i;this.quad(q,q-1,q-1-steps,q-steps);}
                }
            }
        }
        ball(x,y,z,rx,ry,rz,color,n=12,f=0) {
            this.paint(color,f);
            const steps=Math.max(4,Math.ceil(n*.6)),base=this.v.length/10;
            for(let j=0;j<=steps;j++) {
                const a=PI*(j/steps-.5);
                for(let i=0;i<n;i++) {
                    const u=cos(i*turn/n)*cos(a),v=sin(a),w=sin(i*turn/n)*cos(a);
                    const l=hypot(u/rx,v/ry,w/rz);
                    this.point(x+rx*u,y+ry*v,z+rz*w,u/rx/l,v/ry/l,w/rz/l);
                    const q=base+j*n+i, next=base+j*n+(i+1)%n;
                    if(j>0) { if(j>1)this.i.push(q-n,next-n,q); if(j<steps)this.i.push(q,next-n,next); }
                }
            }
        }
        // Upright tapered cylinders, or discs facing forward.
        cyl(x,y,z,r,h,color,n=16,front=false,f=0,rTop=r) {
            this.paint(color,f);
            const p=(a,b,c,u,v,w)=>front?this.point(x+a,y-c,z+b,u,-w,v):this.point(x+a,y+b,z+c,u,v,w);
            const b=p(0,-h/2,0,0,-1,0), t=p(0,h/2,0,0,1,0);
            const dy=(r-rTop)/h, l=hypot(dy,1);
            for(let i=0;i<n;i++){
                const u=cos(i*turn/n),v=sin(i*turn/n);
                const k=p(r*u,-h/2,r*v,u/l,dy/l,v/l);
                p(rTop*u,h/2,rTop*v,u/l,dy/l,v/l);
                p(r*u,-h/2,r*v,0,-1,0); p(rTop*u,h/2,rTop*v,0,1,0);
                const m=i===n-1?t+1:k+4;
                this.quad(k,m,m+1,k+1);
                this.i.push(b,k+2,m+2,t,k+3,m+3);
            }
        }
        ring(x,y,z,r,t,color,n=24,f=0) {
            this.paint(color,f);
            const base=this.v.length/10;
            for(let i=0;i<n;i++) for(let j=0;j<6;j++){
                const a=i*turn/n,b=j*turn/6;
                this.point(x+cos(a)*(r+t*cos(b)),y+sin(a)*(r+t*cos(b)),z+t*sin(b),cos(a)*cos(b),sin(a)*cos(b),sin(b));
                const k=base+i*6,m=base+(i+1)%n*6,jj=(j+1)%6;
                this.quad(k+j,k+jj,m+jj,m+j);
            }
        }
        star(x,y,z,r,color,f=0) {
            this.paint(color,f);
            const j=this.point(x,y,z+r*.24,0,0,1);
            for(let i=0;i<10;i++){
                const a=i*PI/5,w=i%2?.47:1;
                this.point(x+sin(a)*r*w,y+cos(a)*r*w,z,sin(a)*.48,cos(a)*.48,.88);
                this.i.push(j,j+1+i,j+1+(i+1)%10);
            }
        }
        shade(x,y,z,w,d,alpha=.29) {
            this.paint('531f58',-1);
            const center=this.point(x,y,z,0,1,0,-1-alpha);
            for(let i=0;i<20;i++){
                this.point(x+w*cos(i*turn/20),y,z+d*sin(i*turn/20),0,1,0,-1);
                this.i.push(center,center+1+i,center+1+(i+1)%20);
            }
        }
        done(){
            if(this.v.length/10>=65536)throw new Error("Mesh index overflow");
            return { v:new Float32Array(this.v), i:new Uint16Array(this.i) };
        }
    }
    function mesh(build) { const g=new Mesh();build(g);return g.done(); }
    // Orthographic camera. All hit targets use these very same matrices.
    function camera(yaw,pitch,size,cx,cy,cz,ratio,night=0) {
        const x=cos(yaw),z=sin(yaw),s=sin(pitch),c=cos(pitch);
        const view=[x,-s*z,c*z, 0,c,s, -z,-s*x,c*x];
        const m=view.map((v,i)=>v*(i%3===0?2/size:i%3===1?2/size*ratio:-.071));
        const o=vec(m,-cx,-cy,-cz);
        return {m,o,night,project(p){const [a,b]=plus(o,vec(m,...p));return [.5+a*.5,.5-b*.5];}};
    }
    function pose(mesh,x=0,y=0,z=0,yaw=0,k=1,roll=0,pitch=0,alpha=1,tall=1){
        const r=basis(yaw,roll,pitch);
        return {mesh,o:[x,y,z],r,alpha,m:r.map((v,i)=>v*k*(i>=3&&i<6?tall:1))};
    }
    const vs=`
    precision highp float;
    attribute vec3 p,normal,tint;
    attribute float finish;
    uniform mat3 transform,rotation;
    uniform vec3 offset,eye;
    uniform float midnight,opacity;
    varying vec4 shade;
    varying vec3 grain;
    void main() {
        vec3 n=normalize(rotation*normal);
        vec3 at=transform*p+offset;
        gl_Position=vec4(at,1.);
        float lit=max(0.,dot(n,vec3(-.441,.826,.352)));
        float rim=pow(1.-abs(dot(n,eye)),3.);
        float highlight=pow(max(0.,dot(n,normalize(eye+vec3(-.44,.826,.352)))),22.);
        vec3 soft=vec3(.97,.93,1.)*(.755+.14*n.y)+vec3(.31,.29,.215)*lit;
        vec3 day=tint*soft+vec3(.05,.024,.039)*rim+vec3((.045+.32*(finish<2.9?max(0.,finish-1.):0.))*highlight);
        vec3 night=tint*(vec3(.34,.305,.535)+.1*n.y+vec3(.38,.14,.28)*lit)
            +vec3(.037,.018,.095)+rim*vec3(.185,.06,.19)+vec3(.065,.07,.19)*max(0.,n.x);
        float glow=finish>0.&&finish<=1.?finish:0.;
        vec3 col=mix(day,night,midnight);
        col=mix(col,tint+vec3(.07,.046,.035)+vec3(.15)*midnight,glow);
        float a=opacity;
        if(finish<0.) { a*=(-1.-finish); col=tint*.69; }
        shade=vec4(col,a);
        grain=vec3(p.xy+p.z*vec2(.27,.77),step(2.9,finish));
    }`;
    const fs=`
    precision mediump float;
    varying vec4 shade;
    varying vec3 grain;
    void main(){
        vec3 c=shade.rgb;
        if(grain.z>.5){
            vec2 v=fract(floor(grain.xy*82.)*vec2(.123,.753));
            c+=.055*(fract(33.*v.x*v.y)-.5);
        }
        gl_FragColor=vec4(c*shade.a,shade.a);
    }`;
    function makeGL(canvas,eco) {
        const opts={alpha:true,antialias:!eco,premultipliedAlpha:true,powerPreference:'low-power',
            failIfMajorPerformanceCaveat:false,preserveDrawingBuffer:false};
        const gl=canvas.getContext('webgl2',opts)||canvas.getContext('webgl',opts);
        if(!gl)return null;
        const program=gl.createProgram();
        for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
            const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
            gl.attachShader(program,sh);gl.deleteShader(sh);
        }
        gl.linkProgram(program);
        if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null;
        gl.useProgram(program);
        const at=['p','normal','tint','finish'].map(k=>gl.getAttribLocation(program,k));
        at.forEach(i=>gl.enableVertexAttribArray(i));
        const uni={};
        for(const k of ['transform','rotation','offset','midnight','opacity','eye'])uni[k]=gl.getUniformLocation(program,k);
        gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
        gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
        const batches=new Map();
        function clear() {
            for(const [v,i] of batches.values()){gl.deleteBuffer(v);gl.deleteBuffer(i);}
            batches.clear();
        }
        function buffers(data) {
            if(!batches.has(data)){
                const v=gl.createBuffer(),i=gl.createBuffer();
                gl.bindBuffer(gl.ARRAY_BUFFER,v); gl.bufferData(gl.ARRAY_BUFFER,data.v,gl.STATIC_DRAW);
                gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,data.i,gl.STATIC_DRAW);
                batches.set(data,[v,i]);
            }
            return batches.get(data);
        }
        function draw(cam,parts) {
            if(gl.isContextLost())throw new Error("context lost");
            gl.viewport(0,0,canvas.width,canvas.height);
            gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
            gl.uniform1f(uni.midnight,cam.night);
            gl.uniform3f(uni.eye,cam.m[2]/-.071,cam.m[5]/-.071,cam.m[8]/-.071);
            for (const t of parts) {
                if(!t.mesh || t.alpha<.01)continue;
                gl.uniformMatrix3fv(uni.transform,false,mul(cam.m,t.m));
                gl.uniform3fv(uni.offset,plus(cam.o,vec(cam.m,...t.o)));
                gl.uniformMatrix3fv(uni.rotation,false,t.r);
                gl.uniform1f(uni.opacity,t.alpha);
                const [v,i]=buffers(t.mesh);
                gl.bindBuffer(gl.ARRAY_BUFFER,v);
                at.forEach((index,k)=>gl.vertexAttribPointer(index,k===3?1:3,gl.FLOAT,false,40,k*12));
                gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,i);
                gl.drawElements(gl.TRIANGLES,t.mesh.i.length,gl.UNSIGNED_SHORT,0);
            }
        }
        return { draw, clear, mode:'webgl' };
    }

    // No WebGL: rasterize the same small triangle batches on demand, with a z-buffer.
    // A still view at rest costs no frames. Rotation is stepped on very slow devices.
    function make2D(canvas) {
        const ctx=canvas.getContext('2d');
        let depth, img, work=new Float32Array(0);
        function clear(){depth=img=null;work=new Float32Array(0);}
        function draw(cam,parts){
            const w=canvas.width,h=canvas.height;
            if (!img||img.width!==w||img.height!==h) {
                depth=new Float32Array(w*h); img=ctx.createImageData(w,h);
            }
            const pixels=img.data; pixels.fill(0);depth.fill(10);
            const dark=cam.night;
            for (const t of parts) {
                if(!t.mesh||t.alpha<.5)continue;
                const v=t.mesh.v, idx=t.mesh.i;
                const trans=mul(cam.m,t.m),off=plus(cam.o,vec(cam.m,...t.o)),r=t.r;
                if(work.length<v.length)work=new Float32Array(v.length);
                const a=work;
                for(let i=0,p=0;i<v.length;i+=10,p+=8){
                    const x=v[i],y=v[i+1],z=v[i+2],u=v[i+3],j=v[i+4],k=v[i+5];
                    a[p]=(1+off[0]+x*trans[0]+y*trans[3]+z*trans[6])*.5*w;
                    a[p+1]=(1-off[1]-x*trans[1]-y*trans[4]-z*trans[7])*.5*h;
                    a[p+2]=off[2]+x*trans[2]+y*trans[5]+z*trans[8];
                    const nx=u*r[0]+j*r[3]+k*r[6],ny=u*r[1]+j*r[4]+k*r[7],nz=u*r[2]+j*r[5]+k*r[8];
                    const l=max(0,-.441*nx+.826*ny+.352*nz);
                    const f=v[i+9], on=f>0&&f<=1?f:0;
                    const d=(.755+.14*ny), b=.1*ny;
                    const red=dark?.34+b+.38*l:.97*d+.31*l;
                    const green=dark?.305+b+.14*l:.93*d+.29*l;
                    const blue=dark?.535+b+.28*l:d+.215*l;
                    const extra=dark?on*38:0;
                    a[p+3]=v[i+6]*255*(red+(1-red)*on)+extra+(dark?10:0);
                    a[p+4]=v[i+7]*255*(green+(1-green)*on)+extra+(dark?5:0);
                    a[p+5]=v[i+8]*255*(blue+(1-blue)*on)+extra+(dark?24:0);
                    a[p+6]=f<0?-1-f:1;
                    // A positive depth derivative points away from this camera.
                    a[p+7]=nx*cam.m[2]+ny*cam.m[5]+nz*cam.m[8];
                }
                for(let i=0;i<idx.length;i+=3){
                    const l=idx[i]*8,m=idx[i+1]*8,n=idx[i+2]*8;
                    // Cull only triangles with all three normals facing away.
                    if(a[l+7]>.002&&a[m+7]>.002&&a[n+7]>.002)continue;
                    const x=a[l],y=a[l+1],x1=a[m],y1=a[m+1],x2=a[n],y2=a[n+1];
                    const dx=x1-x,dy=y1-y,ex=x2-x,ey=y2-y,area=dx*ey-dy*ex;
                    if(abs(area)<.001)continue;
                    const L=max(0,Math.ceil(min(x,x1,x2))), R=min(w-1,Math.floor(max(x,x1,x2)));
                    const T=max(0,Math.ceil(min(y,y1,y2))), B=min(h-1,Math.floor(max(y,y1,y2)));
                    if(R<L||B<T)continue;
                    const du=ey/area,dv=-dy/area,soft=a[l+6]<1||a[m+6]<1||a[n+6]<1;
                    for(let row=T;row<=B;row++){
                        let u=du*(L-x)-(row-y)*ex/area,b=dv*(L-x)+(row-y)*dx/area;
                        for(let col=L;col<=R;col++,u+=du,b+=dv){
                            const c=1-u-b;if(u<-.0001||b<-.0001||c<-.0001)continue;
                            const zi=c*a[l+2]+u*a[m+2]+b*a[n+2],pos=row*w+col;
                            if(zi>depth[pos])continue;
                            const out=pos*4;
                            if(soft){
                                const opacity=c*a[l+6]+u*a[m+6]+b*a[n+6];
                                const factor=1-opacity;
                                pixels[out]*=factor;pixels[out+1]*=factor;pixels[out+2]*=1-opacity*.55;
                                continue;
                            }
                            depth[pos]=zi;
                            pixels[out]=c*a[l+3]+u*a[m+3]+b*a[n+3];
                            pixels[out+1]=c*a[l+4]+u*a[m+4]+b*a[n+4];
                            pixels[out+2]=c*a[l+5]+u*a[m+5]+b*a[n+5];pixels[out+3]=255;
                        }
                    }
                }
            }
            ctx.putImageData(img,0,0);
        }
        return {draw,clear,mode:'canvas'};
    }
    const query = new URLSearchParams(location.search);
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const reduced = () => motion.matches;
    const constrained = query.get('quality') === 'lite' || !!navigator.connection?.saveData ||
        (navigator.deviceMemory && navigator.deviceMemory<=2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency<=4);
    const embedded = /TikTok|musical_ly|Bytedance|Twitter|X-App|Line\/|FBAV|Instagram|; wv\)/i.test(navigator.userAgent);
    let slow = Boolean(constrained), canvas, engine, active, oldScene;
    function fallBack() {
        const next = document.createElement('canvas');
        next.setAttribute('aria-hidden','true');
        if(canvas?.parentNode)canvas.replaceWith(next);
        canvas=next; engine=make2D(canvas);
        active?.refresh();
    }
    function initialize(){
        if(engine)return;
        canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');
        if(query.get('quality')!=='2d' && !(navigator.deviceMemory && navigator.deviceMemory<2)){
            try { engine=makeGL(canvas,slow); }catch(_){}
        }
        if(!engine){fallBack();return;}
        canvas.addEventListener('webglcontextlost',e=>{
            e.preventDefault();
            if(e.target===canvas)fallBack();
        },false);
    }
    function mount(host, scene, render){
        active?.dispose();
        initialize();
        if(scene!==oldScene){engine.clear();oldScene=scene;}
        host.append(canvas);
        let raf=0,last=0,miss=0,cpuCost=21,visible=true, dirty=true,disposed=false;
        const isRoom=scene==='room';
        function lite(){return slow||engine.mode==='canvas'||reduced();}
        function resize(){
            const w=host.clientWidth,h=host.clientHeight;
            const limit=engine.mode==='canvas'?(isRoom?444:380):isRoom?1050:960;
            const dpr=min(limit/max(1,w),window.devicePixelRatio||1,lite()?1:embedded?1.35:1.5);
            const width=max(1,Math.round(dpr*w)),height=max(1,Math.round(dpr*h));
            if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
            host.dataset.engine=engine.mode;
            host.dataset.quality=lite()?'lite':'full';
        }
        function paint(now,snapshot=false){
            const frame=render(now,canvas.width/canvas.height,lite(),engine.mode==='canvas',snapshot);
            try{engine.draw(frame.cam,frame.parts);}
            catch(e) {
                if(engine.mode==='canvas')throw e;
                fallBack();resize();engine.draw(frame.cam,frame.parts);
            }
            return frame.next;
        }
        function loop(now) {
            raf=0;
            if(disposed||!visible||document.hidden||!host.isConnected)return;
            const dt=now-last;
            // A responsive 2D renderer can reach 30 fps. Leave spare time for touch and scrolling.
            const soft=engine.mode==='canvas';
            const step=soft?clamp(cpuCost*1.85,32,100):lite()?32:15;
            if(dt<step){raf=requestAnimationFrame(loop);return;}
            if(!slow&&!soft&&dt>42&&dt<180)miss++;else if(dt<=24)miss=max(0,miss-1);
            if(miss>=7&&!slow){slow=true;dirty=true;}
            if(dirty){resize();dirty=false;}
            last=now;
            const measuring=soft?performance.now():0;
            const next=paint(now);
            if(soft)cpuCost=.73*cpuCost+.27*clamp(performance.now()-measuring,2,65);
            if(next&&!raf)raf=requestAnimationFrame(loop);
        }
        function request() {
            if(!disposed&&!raf&&visible&&!document.hidden)raf=requestAnimationFrame(loop);
        }
        function refresh(){ dirty=true; request(); }
        function pause(){
            if(document.hidden||!visible){cancelAnimationFrame(raf);raf=0;}
            else refresh();
        }
        function snapshot(ctx,x,y,w,h) {
            if(disposed)return;
            const target=engine.mode==='canvas'?min(680,w):min(1152,w);
            canvas.width=target;canvas.height=Math.round(h/w*target);
            try { paint(performance.now(),true);ctx.drawImage(canvas,x,y,w,h); }
            finally { resize(); paint(performance.now()); }
        }
        const obs=window.IntersectionObserver?new IntersectionObserver(entries=>{
            visible=entries[entries.length-1].isIntersecting;pause();
        }):null;
        obs?.observe(host);
        const size=window.ResizeObserver?new ResizeObserver(refresh):null;
        size?.observe(host);
        window.addEventListener('resize',refresh);
        document.addEventListener('visibilitychange',pause);
        motion.addEventListener?.('change',refresh);
        function dispose(){
            if(disposed)return;
            disposed=true;cancelAnimationFrame(raf);raf=0;
            obs?.disconnect();size?.disconnect();
            window.removeEventListener('resize',refresh);
            document.removeEventListener('visibilitychange',pause);
            motion.removeEventListener?.('change',refresh);
            if(active?.dispose===dispose)active=null;
            if(canvas.parentElement===host)canvas.remove();
        }
        active={request,refresh,dispose,lite,snapshot};
        refresh();return active;
    }
    return {mesh,camera,pose,mount,clamp,turn,embedded,reduced,eco:()=>slow||reduced()||engine?.mode==='canvas',clear:()=>engine?.clear()};
})();
