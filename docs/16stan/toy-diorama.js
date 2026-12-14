/* The room is assembled only when it approaches the viewport. One mesh per furniture group. */
window.StanDiorama=(()=>{
    'use strict';
    const {mesh,turn}=StanToy;
    const {pink,purple,berry,white,gold,wood,ink,mint,artCode,colors,suits,
        mini,pillow,phone,mug,book,pen,suitcase,calendar,notebook,headphones,stand,mobby}=StanPieces;
    const birch='ffd6ab',cream='fff1ce',orchid='d6b5fc',rose='ff9da8',leaf='45b58f',aqua='84e3db';
    const confetti=[pink,gold,aqua,orchid,'ff776a','b9cce9'];
    function plant(g,x,y,z,s) {
        g.part(x,y,z,0,s,g=>{
            g.cyl(0,.16,0,.16,.32,'e88462',12,false,0,.206);
            g.cyl(0,.286,0,.22,.08,birch,12);
            for(let i=0;i<5;i++){
                g.part(0,.3,0,i*turn/5,1,g=>{
                    g.part(.13,.142,0,0,1,g=>g.ball(0,0,0,.101,.237,.052,i%2?leaf:'86daa7',8),-.48-i*.086);
                });
            }
        });
    }
    function clock(g,x,y,z){
        g.cyl(x,y,z,.433,.14,'af72a9',24,true);
        g.cyl(x,y,z+.08,.382,.031,white,24,true,.3);
        for(let j=0;j<4;j++){
            g.cyl(x+.305*Math.sin(j*turn/4),y+.305*Math.cos(j*turn/4),z+.108,.032,.022,purple,6,true);
        }
        g.part(x,y,z+.118,0,1,g=>g.box(0,.106,0,.037,.232,.03,ink),-.66);
        g.part(x,y,z+.12,0,1,g=>g.box(0,.07,0,.042,.18,.03,ink),1.28);
        g.cyl(x,y,z+.127,.043,.036,gold,7,true);
    }
    function wallpaper(g,left,base,stripe) {
        g.box(0,1.73,0,6.14,3.56,.169,base,.052);
        for(let i=-7;i<=7;i++) g.box(.404*i,1.72,.086,.182,3.42,.009,stripe);
        g.box(0,3.478,0,6.23,.157,.236,white,.048);
        g.box(0,.118,.106,6.11,.23,.085,birch);
        g.box(left?-3.007:3.007,1.74,0,.168,3.485,.228,white,.03);
        // String lights, with a gently scalloped cord.
        const y=x=>3.369-.294*Math.abs(Math.cos((x+1.5)*Math.PI/3));
        for(let i=0;i<18;i++){
            const x=-2.94+i*.327,b=y(x+.327),a=y(x);
            g.part(x+.163,(a+b)*.5,.159,0,1,
                g=>g.box(0,0,0,Math.hypot(.327,b-a)+.008,.024,.029,'ba799c'),Math.atan2(b-a,.327));
            if(i%3===2)g.star(x,a-.11,.196,.111,'ffc544',.92);
            else g.ball(x,a-.072,.193,.068,.089,.065,[pink,'fff497',aqua,'ffd09e'][i%4],8,.98);
        }
    }
    function shell(code,accent){
        const daily=code[0]==='こ',away=code[1]==='な',post=code[2]==='は',one=code[3]==='ひ';
        const floor=mesh(g=>{
            g.box(0,-.296,0,6.32,.396,6.32,post?'ce72ad':'a68adc',.119);
            g.box(0,-.19,0,6.346,.057,6.346,'ffde9d',.026);
            g.box(0,-.104,0,6.35,.137,6.35,white,.047);
            for(let i=0;i<12;i++){
                const z=(i-5.5)*.516;
                g.box(0,-.032,z,6.19,.063,.51,(daily?['f9ceaa','ffe1bb','ffddb9']:['f1c9ad','fbe0c7','ffe5d5'])[i%3]);
                for(let k=0;k<3;k++){
                    const x=-2.5+k*1.95+.53*(i%3);
                    g.box(x,.001,z+.146,.24,.007,.016,'eeb99e');
                    g.box(x+.096,.001,z+.197,.194,.006,.014,'eeb99e');
                }
            }
            const edge=one?'f784a7':'72cdbd';
            g.cyl(.109,.012,.31,1.753,.039,edge,48);
            g.cyl(.109,.036,.31,1.675,.02,white,48);
            g.cyl(.109,.047,.31,1.575,.02,one?'ffc6cc':'b7ebdf',48);
            for(let i=0;i<22;i++){
                const a=i*turn/22;
                g.cyl(.109+Math.cos(a)*1.437,.062,.31+Math.sin(a)*1.437,.054,.014,white,6);
            }
            g.shade(-.028,.076,.41,1.01,.66,.42);
            // Anchors touching the floor, including contact under the movable props.
            g.shade(-2.09,.016,.93,.80,1.46,.28);
            g.shade(1.51,.019,-2.12,1.39,.81,.32);
            g.shade(-1.37,.019,-1.99,1.11,.86,.32);
            g.shade(2.013,.024,1.489,1.12,.88,.3);
            plant(g,2.471,.007,-.536,1.46);
            g.shade(2.47,.007,-.54,.465,.265,.28);
            // Guest seat and stitched velvet cushion.
            g.part(-.495,.006,2.277,-.16,1,g=>{
                g.shade(0,.018,0,.67,.491,.35);
                g.cyl(0,.133,0,.492,.266,away?'bb7dc9':'da7194',20);
                pillow(g,0,.342,0,1.095,.326,1.043,away?orchid:rose,14);
                g.cyl(0,.507,0,.046,.02,white,10);
            });
        });
        const left=mesh(g=>{
            wallpaper(g,true,daily?'ffd2de':'fce4c4',daily?'ffdee4':'ffedda');
            // A recessed window with raised trim and tied curtains.
            g.part(.605,2.134,.123,0,1,g=>{
                g.box(0,0,0,2.179,1.396,.097,'c58a86');
                g.box(0,0,.05,2.08,1.31,.046,'95cfe8',0,.11);
                for(let i=0;i<3;i++)g.ball(.354+i*.246,.122+(i%2)*.147,.073,.24,.136,.046,'fff6fb',8);
                g.cyl(-.627,.285,.086,.218,.025,'ffd06e',16,true,.6);
                for(let i=-1;i<=1;i++){
                    g.box(i*1.055,0,.118,.066,1.37,.087,white);
                    g.box(0,i*.683,.123,2.171,.072,.085,white);
                }
                g.box(0,-.743,.134,2.437,.116,.425,birch,.038);
                for(const k of [-1,1]){
                    for(let j=-1;j<=1;j++){
                        g.cyl(k*(1.065+.103*j),.255,.233,.088,.862,j?'ed779b':'ff9cb2',8,false,0,.147);
                        g.cyl(k*(1.065+.095*j),-.418,.242,.13,.493,j?'ed779b':'ff9cb2',8,false,0,.073);
                    }
                    g.box(k*1.064,-.163,.243,.433,.1,.291,'ffe493',.04);
                }
                plant(g,.627,-.689,.198,.764);
            });
            clock(g,-1.776,2.497,.175);
            g.box(-1.715,1.55,.24,1.694,.129,.443,white,.04);
            for(let i=0;i<6;i++)book(g,-2.335+i*.151,1.859,.259,.126,.49,.277,confetti[i]);
            mini(g,-1.295,1.615,.287,accent,1.18);
        });
        const right=mesh(g=>{
            wallpaper(g,false,post?'e3c8ff':'cdebe7',post?'ecd7ff':'d8f4f0');
            g.part(-1.409,2.268,.134,0,1,g=>{
                g.box(0,0,0,1.58,1.389,.135,white,.05);
                g.box(0,0,.074,1.408,1.231,.024,one?'fa86ac':'a477dd',0,.12);
                g.star(0,.127,.097,.549,one?'ffe394':'adf0df',.33);
                g.box(0,-.461,.094,.834,.058,.019,white);
                for(const k of [-1,1])g.star(k*.527,.197,.107,.091,'fff5ea',.87);
            });
            for(let i=0;i<3;i++){
                g.part(.35+i*.85,2.567-.14*Math.sin(i*2),.152,0,1,g=>{
                    g.box(0,0,0,.738,.781,.075,white);
                    g.box(0,.053,.042,.622,.536,.017,[orchid,pink,aqua][i]);
                    g.star(.111,.144,.054,.113,cream,.76);
                    g.cyl(-.103,.048,.057,.158,.012,confetti[i],12,true);
                    g.box(0,.388,.054,.158,.177,.045,gold);
                },[.14,-.096,.096][i]);
            }
        });
        return {floor,left,right};
    }
    function drawer(g,x,y,z,w,h,d,tint){
        g.box(x,y+h*.5,z,w,h,d,white,.063);
        for(let i=-1;i<=1;i+=2){
            g.box(x+i*w*.241,y+h*.48,z+d*.495,w*.451,h*.71,.056,tint,.027);
            g.cyl(x+i*w*.241,y+h*.559,z+d*.558,.057,.094,gold,9,true);
        }
        g.box(x,y+h,z,w+.059,.102,d+.058,birch,.043);
    }
    function rhythm(g,daily,accent){
        if(daily) {
            for(const k of [-1,1])for(const j of [-1,1])
                g.cyl(k*.534,.278,j*.274,.066,.542,wood,9,false,0,.09);
            g.box(0,.569,0,1.606,.168,1.141,birch,.082);
            g.box(0,.653,0,1.544,.047,1.113,white,.021);
            calendar(g,-.188,.674,-.197,.88);
            mug(g,.425,.674,.072,.879,accent);
            g.part(-.237,.72,.289,.174,.625,g=>notebook(g,0,-.472,0,1),0,-Math.PI/2);
        }else {
            drawer(g,0,0,0,1.665,.538,.942,orchid);
            for(let i=0;i<6;i++) book(g,-.646+.141*i,.94,-.079,.128,.586+.04*(i%2),.491,confetti[i]);
            g.box(.437,.672,.034,.613,.138,.618,pink,.034);
            g.box(.437,.84,.01,.627,.15,.594,mint,.034);
            g.box(.437,1.015,.04,.588,.166,.619,rose,.034);
            g.box(.437,1.103,.04,.197,.021,.61,white);
            g.box(.437,1.035,.348,.194,.149,.014,white);
            g.star(.437,1.221,.161,.197,gold,.67);
        }
    }
    function connection(g,away,accent){
        if(away) {
            suitcase(g,-.43,.025,.056,1.231,accent);
            g.cyl(.535,.317,-.105,.35,.636,cream,16);
            g.cyl(.535,.565,-.105,.363,.125,pink,16);
            g.star(.535,.299,.246,.155,berry);
            for(let i=0;i<3;i++)pen(g,.453+i*.103,.458,-.196+i*.108,.48-.453*i,[aqua,pink,purple][i],1.52-.08*i);
            g.cyl(.51,1.401,-.134,.039,1.356,white,7);
            g.cyl(.51,2.027,-.134,.454,.097,berry,22,true);
            g.cyl(.51,2.027,-.076,.402,.024,'4d2c58',22,true);
            g.star(.51,2.027,-.046,.322,'ffe857',1);
            for(const k of [-1,1]){
                g.cyl(.419+k*.201,.226,.563,.19,.485,'46365a',12,true);
                g.cyl(.419+k*.201,.226,.816,.147,.047,purple,12,true);
                g.cyl(.419+k*.201,.226,.85,.084,.033,ink,12,true);
                g.cyl(.376+k*.201,.286,.886,.041,.013,white,7,true);
            }
            g.box(.419,.232,.532,.411,.145,.262,ink);
        } else {
            g.box(0,.084,-.12,2.312,.155,.86,birch,.038);
            g.box(0,.744,-.12,2.325,.138,.875,white,.044);
            for(const k of [-1,0,1])g.box(k*1.075,.411,-.12,.107,.592,.836,white);
            for(let i=0;i<7;i++)book(g,-.948+.127*i,.411,.038,.111,.48,.492,confetti[i%6]);
            g.box(.499,.334,-.024,.793,.342,.658,'aa86cc',.033);
            g.box(.499,.374,.31,.226,.052,.034,white);
            g.box(0,.897,-.184,.957,.158,.41,ink,.04);
            g.box(0,1.579,-.178,2.228,1.317,.14,ink,.058);
            g.box(0,1.585,-.097,2.084,1.16,.023,'65398d',0,.86);
            for(let j=-2;j<=2;j++)
                g.part(.412*j,1.719,-.077,0,1,g=>g.box(0,0,0,.083,.935,.027,confetti[j+2],0,.95),j*.213);
            mini(g,0,1.103,.006,rose,1.48);
            for(let i=0;i<13;i++)
                g.box(-.953+i*.157,1.151,.021,.053,.214+.096*(i%2),.064,confetti[i%6],0,1);
            g.box(0,1.075,.11,2.01,.055,.042,white,0,.8);
            headphones(g,.588,.016,.587,.938,accent);
        }
    }
    function expression(g,post,accent){
        if(post){
            for(const k of [-1,1]){
                g.box(.943*k,.529,-.051,.183,1.058,.789,birch,.041);
                g.box(.943*k,.144,-.051,.211,.151,.817,accent);
            }
            g.box(0,1.07,0,2.311,.186,1.126,white,.061);
            g.box(-.421,1.626,-.253,1.189,.863,.103,ink,.043);
            g.box(-.421,1.621,-.192,1.064,.726,.032,'663d88',0,.83);
            g.box(-.421,1.227,.069,1.181,.103,.654,'b8a6d0',.034);
            g.box(-.421,1.289,.038,1.01,.029,.335,'5a466a');
            g.box(-.601,1.699,-.162,.607,.432,.031,'b396d6',0,.8);
            g.star(-.615,1.688,-.133,.183,'ffed9c',.96);
            for(let j=0;j<4;j++){
                g.box(-.108,1.565+j*.083,-.154,.249,.054,.035,confetti[j],0,.95);
                g.box(-.786+j*.247,1.397,-.15,.211,.082,.035,confetti[j],0,1);
            }
            g.cyl(.597,1.202,.024,.299,.086,purple,16);
            g.cyl(.597,1.512,.024,.041,.648,ink,8);
            g.ring(.597,1.963,.002,.469,.088,berry,24);
            g.ring(.597,1.963,.057,.468,.062,'fff6c2',24,1);
            phone(g,.597,1.948,.143,.598);
            pillow(g,-.246,.531,.932,.849,.259,.687,accent,12);
            g.cyl(-.246,.21,.932,.079,.42,wood,9);g.cyl(-.246,.059,.932,.311,.109,wood,14);
        } else {
            drawer(g,0,0,-.038,2.24,.802,1.068,'e5c1dc');
            g.box(-.373,1.201,-.208,1.385,.749,.407,orchid,.039);
            g.box(-.373,1.554,-.135,1.49,.102,.628,cream,.034);
            for(let i=0;i<3;i++){
                mini(g,-.835+i*.45,1.604,-.129,[pink,mint,gold][i],.799);
                mini(g,-.835+i*.45,.852,.296,[orchid,rose,aqua][i],.733);
            }
            notebook(g,.69,.858,.34,.598);
            g.cyl(.732,1.257,-.152,.046,.833,wood,10);
            g.cyl(.732,1.728,-.152,.37,.436,'ffd3a0',14,false,.922,.228);
            g.ball(.732,1.52,-.152,.149,.164,.15,'fff6ba',8,1);
        }
    }
    function focus(g,solo,accent){
        drawer(g,0,0,0,1.716,.721,1.067,solo?'fa96a8':'8edecf');
        if(solo){
            g.cyl(0,.859,0,.708,.193,pink,24);
            g.cyl(0,.979,0,.65,.079,white,24);
            stand(g,0,1.012,0,1.411,accent);
            for(const k of [-1,1])pen(g,.62*k,.826,.173,k*-.12,k>0?mint:pink,1.077);
        }else{
            g.box(0,1.023,-.222,1.687,.487,.535,orchid,.056);
            for(let j=0;j<2;j++)for(let i=0;i<3;i++)
                mini(g,(i-1)*.551,j?1.271:.772,j?-.213:.285,[pink,mint,gold,rose,accent,orchid][j*3+i],1.01);
        }
    }
    function build(code){
        const id=artCode.indexOf(code),accent=suits[id],body=colors[id];
        const pieces=[
            [rhythm,2.013,1.489,.745,1.42,code[0]==='こ',accent],
            [connection,-2.102,.913,1.341,2.27,code[1]==='な',code[1]==='な'?'fa79a2':accent],
            [expression,1.412,-2.152,.186,2.326,code[2]==='は',accent],
            [focus,-1.383,-1.935,.612,2.04,code[3]==='ひ',body]
        ].map(([make,x,z,yaw,height,choice,c])=>({x,z,yaw,height,model:mesh(g=>make(g,choice,c))}));
        return {...shell(code,accent),pieces,actor:mobby(code)};
    }
    return {build};
})();
