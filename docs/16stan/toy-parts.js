// Shared toy parts. Positive Z points toward the face, metres are relative to the room.
window.StanPieces=(() => {
    'use strict';
    const {mesh,turn}=StanToy;
    const {PI,cos,sin,abs,sign,hypot}=Math;
    const ink='40314d', white='fffaf1', pink='f871a8',purple='9764d3',mint='61dfd0',gold='ffbd54',berry='c33780',wood='da9274';
    const shades={こ:'ff9ab6',ま:'ffedc9',な:'fdacbd',う:'c49aec',は:'e65b85',し:'8e67ca',ひ:'ff7084',み:'48d2c5'};
    const colors=['ff9fb6','ffb3c4','97ddc9','fff0d1','ffb3bd','c7a5ec','caa6ef','ffebc9',
        'fff0d1','ffb0c6','ffeec9','83dabe','9de5cc','ffeec9','9ce1c8','a6e2d4'];
    const suits=['fc735a','28c5e0','3f8871','9dafc4','fb6799','79cda0','bf86e8','439daf',
        'c39a58','9965d9','4988ac','448e7b','e65385','40b6d8','ac86cb','e597b6'];
    const artCode=['こなはひ','こなはみ','こなしひ','こなしみ','こうはひ','こうはみ','こうしひ','こうしみ',
        'まなはひ','まなはみ','まなしひ','まなしみ','まうはひ','まうはみ','まうしひ','まうしみ'];
    function pillow(g,x,y,z,w,h,d,color,n=24) {
        g.paint(color,3);
        const base=g.v.length/10, row=n/2, e=.46;
        const pow=(v,a)=>abs(v)<1e-7?0:sign(v)*abs(v)**a;
        for(let j=0;j<=row;j++)for(let i=0;i<n;i++){
            const a=(j/row-.5)*PI,b=turn*i/n;
            const s=pow(cos(a),e),t=pow(cos(a),2-e);
            const nx=t*pow(cos(b),2-e)/w,ny=pow(sin(a),2-e)/h,nz=t*pow(sin(b),2-e)/d;
            const l=hypot(nx,ny,nz);
            const k=g.point(x+w*.5*s*pow(cos(b),e),y+h*.5*pow(sin(a),e),z+d*.5*s*pow(sin(b),e),nx/l,ny/l,nz/l);
            const q=base+j*n+(i+1)%n;
            if(j>0){if(j>1)g.i.push(k-n,q-n,k);if(j<row)g.i.push(k,q-n,q);}
        }
    }
    function mini(g,x,y,z,color,s=1) {
        g.part(x,y,z,0,s,g=>{
            g.box(0,.27,0,.52,.45,.29,color,.1);
            for(const k of [-1,1]){
                g.cyl(.106*k,.31,.147,.058,.024,k===1?'392743':'ffffff',10,true);
                g.cyl(.106*k+.008,.316,.163,k===1?.019:.032,.01,k===1?'c8a6ff':'402b42',8,true);
                g.box(.13*k,.036,0,.105,.115,.15,color);
            }
            g.box(-.1,.173,.148,.086,.033,.028,ink);
            g.box(-.1,.173,.149,.033,.088,.028,ink);
            g.cyl(.09,.177,.151,.032,.022,ink,6,true);
        });
    }
    function pen(g,x,y,z,angle,c=pink,s=1) {
        g.part(x,y,z,0,s,g=>{
            g.cyl(0,.12,0,.061,.36,'fcf6ec',10);
            g.cyl(0,.29,0,.081,.07,'b690bb',10);
            g.cyl(0,.59,0,.075,.54,c,10,false,1);
            g.cyl(0,.867,0,.072,.029,'fff0c3',10,false,1);
            g.box(-.018,.59,.074,.027,.46,.01,'fffffa',0,1);
        },angle);
    }
    function mobby(code=null,style={}) {
        const index=artCode.indexOf(code), fur=style.fur||colors[index]||'ff97b5', shirt=style.sleeve||suits[index]||fur;
        const body=mesh(g=>{
            pillow(g,0,1.005,0,1.67,1.545,1.10,fur,28);
            for(const k of [-1,1])pillow(g,.378*k,.175,.04,.355,.36,.445,fur,12);
            g.ball(-.338,1.194,.546,.238,.243,.155,'fffdf7',16,1.22);
            g.ball(-.291,1.195,.676,.121,.124,.054,'282032',12,1.5);
            g.ball(-.252,1.246,.72,.039,.039,.021,'ffffff',8,.95);
            g.cyl(.342,1.194,.568,.26,.147,'33263c',20,true,1.44);
            g.cyl(.342,1.194,.649,.216,.022,'111020',20,true);
            g.ring(.342,1.194,.671,.171,.018,'513c5c',18,1.56);
            g.ball(.342,1.194,.675,.147,.147,.056,'191527',12,1.46);
            g.ball(.386,1.24,.729,.042,.042,.02,'dbebff',8,.82);
            g.ball(.302,1.137,.725,.018,.018,.008,'977ecf',6,.6);
            g.box(-.332,.688,.536,.347,.127,.083,'403340',.026);
            g.box(-.332,.689,.538,.126,.348,.082,'403340',.026);
            g.cyl(.234,.645,.552,.082,.094,'40303c',12,true,1.32);
            g.cyl(.434,.753,.548,.082,.094,'40303c',12,true,1.32);
            for(const k of [-1,1])g.ball(.605*k,.894,.519,.097,.04,.025,'ff678a',8);
            style.decorate?.(g);
            if(code){
                // A separate sleeve and a two-tone lanyard distinguish each result.
                g.part(0,0,.56,0,1,g=>{
                    for(const k of [-1,1])g.part(k*.336,.451,-.036,0,1,g=>g.box(0,0,0,.748,.066,.05,shirt),k*.36);
                    g.box(0,.29,.018,.204,.238,.048,white,.022);
                    g.star(0,.29,.047,.083,shirt,.6);
                });
                if(code[3]==='み'){
                    for(const k of [-1,1])g.part(-.43+k*.102,1.758,.323,0,1,g=>g.ball(0,0,0,.132,.103,.075,shirt,8),.25*k);
                    g.cyl(-.43,1.758,.399,.059,.068,gold,8,true);
                }else{
                    g.star(-.5,1.596,.451,.114,'ffe69a',.75);
                }
            }
        });
        const arms=[-1,1].map(k=>mesh(g=>{
            g.ball(0,-.245,0,.14,.328,.142,shirt,10);
            g.ball(0,-.49,.036,.134,.145,.134,fur,10);
            if(code&&code[1]==='な'&&(k===1||code[2]==='は'))pen(g,.022,-.48,.143,k*.6, k===1?pink:mint,.93);
            if(code&&code[1]==='う'&&k===1)phone(g,0,-.437,.17,.49);
        }));
        return {body,arms};
    }
    function character(model,x,y,z,angle,scale,opts={}) {
        const {pose}=StanToy;
        const {roll=0,tall=1,wave=0,jump=0}=opts;
        const wide=scale/Math.sqrt(tall),sn=sin(angle),cs=cos(angle);
        const origin=y+jump;
        const parts=[pose(model.body,x,origin,z,angle,wide,roll,0,1,tall*Math.sqrt(tall))];
        for(const k of [-1,1]){
            const delta=k*.806*wide*cos(roll)-.956*scale*tall*sin(roll);
            const up=.956*scale*tall*cos(roll)+k*.806*wide*sin(roll);
            parts.push(pose(model.arms[k===1?1:0],x+cs*delta+.12*sn*scale,origin+up,z-sn*delta+.12*cs*scale,
                angle,scale,roll+k*(.27+(k===1?wave:wave*.68)),-.23));
        }
        return parts;
    }
    function phone(g,x,y,z,s=1) {
        g.part(x,y,z,0,s,g=>{
            g.box(0,0,0,.56,1.03,.118,ink,.052);
            g.box(0,0,.067,.47,.887,.02,'f279ac',0,.63);
            g.star(0,.078,.085,.167,'fff4bb',.88);
            g.box(0,-.233,.087,.318,.037,.015,white);
            g.box(-.062,-.326,.087,.197,.031,.015,white);
            g.box(0,.417,.087,.16,.033,.015,ink);
        });
    }
    function mug(g,x,y,z,s=1,color='fff5e5') {
        g.part(x,y,z,0,s,g=>{
            g.cyl(0,.21,0,.21,.407,color,16,false,0,.242);
            g.cyl(0,.415,0,.206,.01,'8b503c',16);
            g.ring(.243,.23,0,.107,.041,color,12);
            g.star(0,.226,.238,.113,pink,.25);
        });
    }
    function book(g,x,y,z,w,h,d,color){
        g.box(x,y,z,w,h,d,color);
        g.box(x,y+.29*h,z+.501*d,w*.74,.050*h,.008,white);
        g.box(x,y-.289*h,z+.502*d,w*.6,.085*h,.009,gold);
    }
    function suitcase(g,x,y,z,s=1,c=purple) {
        g.part(x,y,z,0,s,g=>{
            for(const k of [-1,1]){
                g.cyl(k*.183,1.173,0,.028,.54,ink,7);
                g.ball(k*.33,.08,.094,.088,.091,.09,ink,7);
            }
            g.box(0,1.435,0,.47,.086,.09,ink,.024);
            g.box(0,.624,0,.91,1.026,.5,c,.097);
            for(let i=-2;i<=2;i++)g.box(i*.15,.616,.245,.071,.815,.05,c,.02);
            g.part(-.095,.54,.279,0,1,g=>{
                g.box(0,0,0,.454,.226,.024,'ffefcd');
                g.box(-.078,0,.013,.045,.22,.014,pink);
                g.box(.083,0,.015,.108,.037,.014,berry);
            },-.21);
            g.star(.18,.869,.282,.164,'ffe47c',.57);
            g.star(-.228,.314,.283,.084,'92fff2',.59);
        });
    }
    function calendar(g,x,y,z,s=1){
        g.part(x,y,z,0,s,g=>{
            g.box(0,.417,0,1.1,.828,.23,berry,.046);
            g.box(0,.366,.124,1.044,.655,.04,white);
            for(const k of [-1,1])g.box(.29*k,.788,.107,.07,.21,.105,gold,.029);
            for(let j=0;j<2;j++)for(let i=0;i<4;i++)
                g.box(-.344+.228*i,.222+j*.269,.15,.13,.129,.017,(i===2&&j===0)?pink:'cebbe8');
            g.ring(.112,.222,.18,.116,.02,'eb427d',13);
        });
    }
    function notebook(g,x,y,z,s=1){
        g.part(x,y,z,0,s,g=>{
            g.box(0,.475,0,.746,.944,.202,'af82e8',.056);
            g.box(-.265,.475,.102,.062,.915,.02,berry);
            g.box(.059,.635,.108,.416,.231,.017,white);
            g.box(.055,.64,.126,.265,.043,.009,purple);
            g.star(.08,.295,.112,.108,'ffda77');
            g.part(.37,.49,.14,0,1,g=>{g.cyl(0,0,0,.053,.84,gold,8);g.cyl(0,-.47,0,.006,.144,ink,7,false,0,.052);},-.238);
        });
    }
    function headphones(g,x,y,z,s=1,c=purple){
        g.part(x,y,z,0,s,g=>{
            g.ring(0,.569,0,.45,.074,ink,18);
            for(const k of [-1,1]){
                g.box(k*.438,.288,0,.281,.51,.38,c,.106);
                g.box(k*.304,.288,0,.134,.473,.36,ink,.06);
                g.star(k*.462,.30,.20,.104,'fff7cb',.45);
            }
            g.box(0,.091,.11,.574,.15,.32,'ec88ac',.038);
            g.box(0,.202,.09,.645,.114,.35,mint,.031);
            g.cyl(0,.376,.113,.147,.042,white,14,true,.45);
            g.cyl(0,.376,.14,.046,.028,purple,10,true);
        });
    }
    function stand(g,x,y,z,s=1,c='ffa7c1'){
        g.part(x,y,z,0,s,g=>{
            g.cyl(0,.053,0,.434,.1,'f6c573',20);
            g.cyl(0,.127,0,.364,.06,white,20);
            mini(g,0,.16,0,c,1.13);
            g.star(0,.856,0,.151,'ffbf44',.82);
        });
    }
    function stageKit() {
        const props={
            'こ':mesh(g=>{calendar(g,-.053,0,-.05,.87);mug(g,.389,.008,.21,.76,'ffe391');}),
            'ま':mesh(g=>suitcase(g,0,0,0,.86,'c37aff')),
            'な':mesh(g=>{
                pen(g,-.258,.112,0,.36,pink,1.23);pen(g,.252,.112,0,-.26,mint,1.15);
                for(const k of [-1,1]){
                    g.cyl(.195*k,.199,.21,.183,.36,ink,12,true);
                    g.cyl(.195*k,.199,.411,.141,.042,'bf8cff',12,true,.6);
                    g.cyl(.195*k,.199,.444,.082,.024,'423957',10,true);
                    g.cyl(.195*k-.029,.235,.464,.034,.012,white,8,true,.8);
                }
            }),
            'う':mesh(g=>headphones(g,0,0,0,.875,'8860d2')),
            'は':mesh(g=>{
                g.part(-.053,.52,0,.11,.985,g=>phone(g,0,0,0),-.16);
                g.star(-.443,.86,.043,.117,gold,.7);
                g.cyl(.27,.905,.18,.165,.079,'ed367d',14,true,.48);
                g.box(.27,.907,.225,.042,.178,.028,white);
            }),
            'し':mesh(g=>{notebook(g,-.108,0,0,.89);mug(g,.315,.01,.152,.872,'fff1d5');}),
            'ひ':mesh(g=>stand(g,0,0,0,1.072,'ff90bc')),
            'み':mesh(g=>{
                for(const k of [-1,0,1]){
                    const c=[mint,pink,'c393ed'][k+1];
                    mini(g,k*.349,k===0?.286:.06,k===0?-.096:.1,c,k===0?1.08:.76);
                }
                g.box(0,.065,0,1.17,.116,.416,'ffbb74',.042);
                g.star(-.46,.714,.143,.113,gold,.84);
            })
        };
        const podium=mesh(g=>{
            g.cyl(0,-.237,0,1.91,.245,'b888dc',40);
            g.cyl(0,-.124,0,1.94,.062,'ff83b2',40,false,.36);
            g.cyl(0,-.065,0,1.953,.086,'ffe1d8',40);
            g.cyl(0,-.026,0,1.779,.05,'fff4df',40);
            g.shade(0,.002,0,1.26,.71,.34);
            for(let i=-4;i<=4;i++)g.ball(1.92*sin(i*.32),-.221,1.92*cos(i*.32),.047,.047,.043,'fff4ba',6,.98);
        });
        const platform=mesh(g=>{
            g.cyl(0,-.062,0,.632,.094,'ce8fd8',20);
            g.cyl(0,-.013,0,.64,.065,'fff2ed',20);
            g.shade(0,.025,0,.544,.354,.31);
        });
        const halo=mesh(g=>{
            g.ring(0,0,0,1.59,.044,'fff0a8',40,.97);
            for(let i=0;i<10;i++)g.star(1.59*sin(i*turn/10),1.59*cos(i*turn/10),.01,.105,'ffbb51',.94);
        });
        return {actor:mobby(),props,podium,platform,halo};
    }
    return {pink,purple,berry,white,gold,wood,ink,mint,artCode,colors,suits,shades,
        mini,pillow,phone,mug,book,pen,suitcase,calendar,notebook,headphones,stand,character,mobby,stageKit};
})();
