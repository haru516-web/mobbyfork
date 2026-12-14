/* 16stan only. Dimensions in mm. X right, Y down, Z toward the viewer.
 * Separate context so starting the fitting room never takes the diorama's canvas.
 * No render loop or listeners in this file. StanKey drives and disposes the view. */
window.StanKeyGL = (() => {
    'use strict';
    const {sin,cos,PI,hypot}=Math, TAU=PI*2;
    const vertex=`
        attribute vec3 pos, normal;
        attribute vec2 uv;
        uniform mat3 model;
        uniform vec3 offset;
        uniform vec2 anchor, scale;
        varying vec2 tex;
        varying vec3 n, p;
        void main(){
            p=model*pos+offset;
            n=model*normal;
            tex=uv;
            vec2 xy=anchor+p.xy*scale;
            gl_Position=vec4(xy.x*2.-1.,1.-xy.y*2.,-p.z*.018,1.);
        }`;
    const fragment=`
        precision mediump float;
        varying vec2 tex;
        varying vec3 n, p;
        uniform sampler2D art;
        uniform float kind, stage, warm, shine;
        float band(float v,float a,float w){
            return 1.-smoothstep(.0,w,abs(v-a));
        }
        void main(){
            vec3 N=normalize(n);
            vec3 eye=vec3(0.,0.,1.);
            vec3 r=reflect(-eye,N);
            float k=abs(N.z);
            vec3 ice=vec3(.79,.93,1.);
            vec3 pink=vec3(1.,.77,.88);
            vec3 tint=mix(ice,pink,clamp(.3+.5*warm+.3*r.x,0.,1.));
            vec3 rim=mix(tint,vec3(.74,.41,1.),stage);
            float x=r.x*.78-r.y*.28+r.z*.29+.009*(p.x-.4*p.y);
            float line=band(x,.02,.1)+band(x,.66,.14)+band(x,-.56,.21);
            if(kind>1.5){
                // Silver: reflected softboxes, a dark studio flag and a warm floor.
                float a=r.x*.61+r.y*.77+.16*r.z+.006*p.y;
                float m=.44-.22*r.y+.4*band(a,-.67,.32)+.47*band(a,.37,.22)
                        -.35*band(a,-.02,.13)-.23*band(a,.8,.1)+.46*line;
                vec3 metal=mix(vec3(.95,.9,.86),vec3(.84,.9,1.),.5-.5*r.y);
                vec3 col=metal*clamp(m,.115,1.15)+.26*pow(1.-k,3.)*rim;
                col+=stage*vec3(.27,.05,.34)*(.6+.35*sin(x*11.));
                if(kind>2.5)col*=.53;
                gl_FragColor=vec4(col,1.);
            }else if(kind>.5){
                // Transparent cut and polished bevel. Keep the background visible through the edge.
                float f=pow(1.-k,2.);
                float light=clamp(.36+.45*line-.28*N.y+.21*N.x+.13*r.z,0.,1.);
                vec3 low=mix(vec3(.39,.38,.52),vec3(.39,.24,.63),stage);
                vec3 col=mix(low,rim,light*.95)+.34*line+.36*f;
                gl_FragColor=vec4(col,clamp(.32+.28*line+.38*f+.16*abs(N.y),.25,.94));
            }else{
                vec3 base=texture2D(art,tex).rgb;
                float d=tex.x+.46*tex.y+N.x*1.53+N.y*.9+.3*shine;
                float sweep=band(d,.16,.22)*.18+band(d,.39,.035)*.2+band(d,1.57,.14)*.16;
                float f=pow(1.-k,3.);
                vec3 col=base*mix(vec3(1.),vec3(1.,.935,1.),stage);
                col=mix(col,vec3(1.),.015+sweep+.23*f);
                col+=stage*rim*(.03+.18*band(d,.95,.19));
                gl_FragColor=vec4(col,1.);
            }
        }`;
    const unit=([x,y,z])=>{const m=hypot(x,y,z)||1;return [x/m,y/m,z/m];};
    const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d];
    const minus=(a,b)=>a.map((x,i)=>x-b[i]);
    const along=(a,b,s)=>a.map((x,i)=>x+b[i]*s);
    const rotate=(m,x,y,z)=>[m[0]*x+m[3]*y+m[6]*z,m[1]*x+m[4]*y+m[7]*z,m[2]*x+m[5]*y+m[8]*z];
    function basis(y,z,p=0){
        const c=cos(y),s=sin(y),b=cos(z),a=sin(z),u=cos(p),v=sin(p);
        return [b*c,a*c,-s, b*s*v-a*u,a*s*v+b*u,c*v, b*s*u+a*v,a*s*u-b*v,c*u];
    }
    function shape(lite){
        const v=[],i=[],parts={};
        function point(p,n,u=0,t=0){v.push(...p,...n,u,t);return v.length/8-1;}
        function part(name,fn){const start=i.length;fn();parts[name]=[i.length-start,start*2];}
        const stitch=(a,b)=>{for(let j=0;j<a.length;j++){
            const k=(j+1)%a.length;
            i.push(a[j],a[k],b[j],b[j],a[k],b[k]);
        }};
        const round=(d,r,z,nz,side=0)=>{
            const ring=[],res=lite?6:11;
            for(let j=0;j<4;j++)for(let k=0;k<=res;k++){
                const angle=(j+k/res)*PI/2, nx=cos(angle), ny=sin(angle);
                const x=(j===0||j===3?1:-1)*(d-r)+r*nx;
                const y=(j<2?1:-1)*(d-r)+r*ny;
                const l=Math.sqrt(Math.max(0,1-nz*nz));
                ring.push(point([x,y+20,z],[nx*l,ny*l,nz],.5+x*side/(2*d),.5+y/(2*d)));
            }
            return ring;
        };
        // A double-sided print inside a 40x40x3 rounded profile. Reverse only
        // the back U coordinate so the existing QR art reads in its original orientation.
        for(const side of [-1,1])part(side>0?'front':'back',()=>{
            const z=1.2*side;
            const mid=point([0,20,z],[0,0,side],.5,.5),ring=round(18.65,2.32,z,side,side);
            ring.forEach((x,j)=>i.push(mid,x,ring[(j+1)%ring.length]));
        });
        part('rim',()=>{
            let last;
            for(const args of [
                [18.55,2.22,-1.21,-.58],[18.89,2.56,-1.5,-.99],[19.54,3.21,-1.5,-1],
                [19.86,3.53,-1.34,-.71],[20,3.67,-1.0,0],[20,3.67,1.0,0],
                [19.86,3.53,1.34,.71],[19.54,3.21,1.5,1],[18.89,2.56,1.5,.99],[18.55,2.22,1.21,.58]
            ]){
                const ring=round(...args);
                if(last)stitch(last,ring);
                last=ring;
            }
        });
        // Sweep a wire profile about a sampled centreline. All hardware is procedural.
        function tube(path,r,closed=false,sides=lite?7:11){
            const L=path.length;
            let first,last;
            for(let j=0;j<L;j++){
                const tangent=unit(minus(path[j+1]||(closed?path[0]:path[j]),path[j-1]||(closed?path[L-1]:path[j])));
                const side=unit(cross(tangent,Math.abs(tangent[2])>.95?[1,0,0]:[0,0,1]));
                const up=unit(cross(tangent,side));
                const ring=[];
                for(let k=0;k<sides;k++){
                    const a=k*TAU/sides;
                    const normal=along(side.map(t=>t*cos(a)),up,sin(a));
                    ring.push(point(along(path[j],normal,typeof r==='number'?r:r[j]),normal));
                }
                if(last)stitch(last,ring);else first=ring;
                last=ring;
            }
            if(closed)stitch(last,first);
            else for(const e of [first,last])for(let k=2;k<sides;k++)i.push(e[0],e[k-1],e[k]);
        }
        const points=(count,fn)=>Array.from({length:count},(_,j)=>fn(TAU*j/count));
        const loop=(x,y,rx,ry,r,tilt=0)=>tube(points(lite?18:32,a=>[x+rx*cos(a)*cos(tilt),y+ry*sin(a),rx*cos(a)*sin(tilt)]),r,true);
        function bead(x,y,z,r){
            const count=lite?5:8;
            let last;
            for(let j=0;j<=count;j++){
                const a=j*PI/count;
                const ring=points(lite?7:12,b=>{
                    const n=[cos(b)*sin(a),sin(b)*sin(a),cos(a)];
                    return point(along([x,y,z],n,r),n);
                });
                if(last)stitch(last,ring);
                last=ring;
            }
        }
        part('hook',()=>{
            tube([[3.58,6,0],[3.75,4.45,0],[3.63,2.7,0],[2.95,1.32,0],[1.65,.38,0],[0,0,0],
                [-1.66,.25,0],[-3.02,1.08,0],[-3.89,2.58,0],[-4.12,4.2,0],[-3.88,6.2,0],
                [-3.31,8.13,0],[-2.15,10.3,0],[-1.28,11.3,0],[0,11.82,0],[1.36,11.37,0],[2.15,10.44,0]],
                [.62,.86,.94,.95,.96,1,1,1.02,1.12,1.17,1.23,1.32,1.49,1.57,1.47,1.32,1.05]);
            tube([[1.66,11,0],[2.66,9.33,0],[3.13,7.97,0],[3.62,5.59,0]],[.96,.82,.68,.57]);
            tube([[1.61,11.3,.12],[3.25,10.49,.12],[4.98,9.96,.12],[5.18,9.66,.12]],[.54,.57,.68,.54]);
            bead(1.46,10.96,.9,.51);
            tube([[0,12.38,0],[0,14.42,0]],1.32);
            tube([[0,13.62,0],[0,13.88,0],[0,14.64,0],[0,14.87,0]],[1.7,2.04,2.04,1.78]);
            loop(0,16.3,2.18,1.8,.76,.3);
        });
        part('chain',()=>{
            const beads=points(26,a=>[5.67*sin(a)*(.94+.33*cos(a)),9.58-9.58*cos(a),.4*sin(2*a)]);
            tube(beads,.26,true,5);
            for(let j=0;j<beads.length;j++)if(j!==7&&j!==8)bead(...beads[j],.86);
            tube([beads[6],beads[7],beads[8],beads[9]],[.64,1.21,1.21,.64]);
        });
        part('eye',()=>loop(0,-.57,2.62,2.58,.9));
        part('jump',()=>loop(0,20.15,3.29,3.33,.54,1.05));
        part('pin',()=>tube([[0,-.1,0],[0,.42,0]],2.64));
        return {v:new Float32Array(v),i:new Uint16Array(i),parts};
    }
    let canvas;
    function create(host,images,crops,lite,lost){
        const surface=canvas||(canvas=document.createElement('canvas'));
        surface.setAttribute('aria-hidden','true');
        const gl=surface.getContext('webgl',{alpha:true,antialias:!lite,powerPreference:'low-power',preserveDrawingBuffer:false,stencil:false});
        if(!gl||gl.isContextLost())throw Error('WebGL unavailable');
        const buffers=[],textures=[],program=gl.createProgram();
        function unload(){
            surface.removeEventListener('webglcontextlost',lost);
            surface.remove();
            if(gl.isContextLost()){canvas=null;return;}
            gl.useProgram(null);
            gl.deleteProgram(program);
            textures.forEach(t=>gl.deleteTexture(t));
            buffers.forEach(b=>gl.deleteBuffer(b));
            surface.width=surface.height=1;
        }
        try{
            const shader=(type,code)=>{
                const s=gl.createShader(type);
                gl.shaderSource(s,code);gl.compileShader(s);
                gl.attachShader(program,s);gl.deleteShader(s);
            };
            shader(gl.VERTEX_SHADER,vertex);
            shader(gl.FRAGMENT_SHADER,fragment);
            gl.linkProgram(program);
            if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Shader unavailable');
            gl.useProgram(program);
            const loc={};
            for(const name of ['model','offset','anchor','scale','kind','stage','warm','shine'])loc[name]=gl.getUniformLocation(program,name);
            const mesh=shape(lite);
            function send(target,data){
                const buffer=gl.createBuffer();buffers.push(buffer);
                gl.bindBuffer(target,buffer);gl.bufferData(target,data,gl.STATIC_DRAW);
            }
            send(gl.ARRAY_BUFFER,mesh.v);send(gl.ELEMENT_ARRAY_BUFFER,mesh.i);
            for(const [name,count,start] of [['pos',3,0],['normal',3,3],['uv',2,6]]){
                const at=gl.getAttribLocation(program,name);
                gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,count,gl.FLOAT,false,32,start*4);
            }
            // Sample only the printed rectangle, never the chain or the studio background.
            const tile=document.createElement('canvas'),ctx=tile.getContext('2d',{alpha:false});
            for(let j=0;j<2;j++){
                const im=images[j],w=im.naturalWidth,h=im.naturalHeight,[x,y,dx,dy]=crops[j];
                tile.width=tile.height=j?320:lite?512:768;
                ctx.imageSmoothingQuality='high';
                ctx.drawImage(im,w*x,h*y,w*dx,h*dy,0,0,tile.width,tile.height);
                const t=gl.createTexture();textures.push(t);
                gl.bindTexture(gl.TEXTURE_2D,t);
                for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
                gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
                gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
                gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tile);
            }
            tile.width=tile.height=1;
            if(gl.getError()!==gl.NO_ERROR)throw Error('Texture unavailable');
            gl.enable(gl.DEPTH_TEST);
            gl.depthFunc(gl.LEQUAL);
            gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
            gl.clearColor(0,0,0,0);
            surface.addEventListener('webglcontextlost',lost);
            host.appendChild(surface);
            function shade(name,kind){
                const [count,offset]=mesh.parts[name];
                gl.uniform1f(loc.kind,kind);
                gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,offset);
            }
            function draw(s){
                const w=s.width,h=s.height;
                if(surface.width!==w||surface.height!==h){
                    surface.width=w;surface.height=h;
                    gl.viewport(0,0,w,h);
                }
                gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
                gl.uniform2f(loc.scale,s.size/40,s.size/40*.8);
                gl.uniform2f(loc.anchor,s.x,s.y);
                gl.uniform1f(loc.stage,s.stage);
                gl.uniform1f(loc.warm,s.warm);
                gl.uniform1f(loc.shine,s.shine);
                gl.disable(gl.BLEND);
                const holder=basis(s.metal,s.hang);
                gl.uniform3f(loc.offset,0,0,0);
                gl.uniformMatrix3fv(loc.model,false,holder);
                shade(s.chain?'chain':'hook',2);
                gl.uniformMatrix3fv(loc.model,false,basis(s.metal*.42+s.yaw*.58,s.hang));
                shade('jump',2);
                const top=rotate(holder,0,23.4,0);
                gl.uniform3fv(loc.offset,top);
                const body=basis(s.yaw,s.roll,s.pitch);
                gl.uniformMatrix3fv(loc.model,false,body);
                shade('pin',3);shade('eye',2);
                const front=body[8]>=0;
                gl.bindTexture(gl.TEXTURE_2D,textures[front?0:1]);
                shade(front?'front':'back',0);
                gl.enable(gl.BLEND);shade('rim',1);
            }
            return {draw,unload};
        }catch(error){unload();throw error;}
    }
    return {create};
})();
