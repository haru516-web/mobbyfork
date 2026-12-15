/* Miniatures for the four quiz worlds. Units, lights and poses match the Mobby result toys. */
window.MobbyQuizToys = (() => {
    'use strict';
    const {mesh, pose, turn, camera, clamp} = StanToy;
    const {mobby, character, mini, mug, headphones, phone} = StanPieces;
    const {sin, cos, PI} = Math;
    const cream='fff8e8', ink='3a2d51', gold='ffba43', lemon='ffdf70', red='ef456b',
          rose='ff80ad', lilac='a47ae9', mint='57d8bc', ocean='527edb';
    const pair=[-1,1];

    function heart(g,x,y,z,s,c=red){
        g.part(x,y,z,0,s,g=>{
            for(const k of pair) g.part(k*.135,0,0,0,1,g=>{
                g.ball(0,0,0,.233,.386,.155,c,12,1.42);
            },-k*.66);
            g.ball(-.20,.203,.128,.055,.039,.023,cream,8,.9);
        });
    }
    function bow(g,x,y,z,s,c){
        g.part(x,y,z,0,s,g=>{
            for(const k of pair) g.part(k*.21,0,0,0,1,g=>{
                g.cyl(0,0,0,.215,.32,c,12,false,1.2,.078);
            },k*PI/2);
            g.ball(0,0,.057,.131,.13,.114,c,10,1.4);
            g.cyl(0,0,.16,.066,.044,lemon,10,true,1.6);
        });
    }
    function flower(g,x,y,z,s,c){
        g.part(x,y,z,0,s,g=>{
            for(let i=0;i<5;i++) g.part(0,0,0,0,1,g=>{
                g.ball(0,.174,0,.129,.17,.086,c,8);
            },i*turn/5);
            g.ball(0,0,.07,.132,.132,.09,lemon,10,1.4);
        });
    }
    function gem(g,x,y,z,s,c){
        g.part(x,y,z,0,s,g=>{
            g.cyl(0,-.087,0,.015,.36,c,7,false,1.94,.42);
            g.cyl(0,.173,0,.42,.16,c,7,false,1.94,.231);
            g.star(.194,.171,.33,.121,cream,.98);
        });
    }
    function crown(g,x,y,z,s){
        g.part(x,y,z,0,s,g=>{
            g.cyl(0,.093,0,.39,.171,gold,20,false,1.8,.45);
            for(let i=0;i<7;i++) g.part(0,0,0,turn*i/7,1,g=>{
                g.cyl(0,.282,.346,.19,.338,gold,6,false,1.72,.022);
                g.ball(0,.468,.346,.062,.062,.062,lemon,8,.98);
                g.cyl(0,.128,.442,.062,.04,i%2?mint:red,7,true,1.72);
            });
            g.cyl(0,.024,0,.41,.056,lemon,20,false,1.6);
        },-.135);
    }
    function outfit(g,theme,female){
        switch(theme){
        case 'school':
            // A beret with a school pin and a folded sailor collar.
            g.part(-.18,1.74,0,0,1,g=>{
                g.cyl(0,0,0,.65,.102,'253969',24);
                g.ball(-.036,.112,0,.748,.24,.592,'405ea2',20);
                g.cyl(-.041,.353,0,.067,.079,ink,12);
                g.star(-.192,.105,.585,.141,lemon,.62);
            },.16);
            for(const k of pair)g.part(.186*k,.379,.506,0,1,g=>g.box(0,0,0,.438,.141,.053,cream,.026),k*.42);
            if(female)bow(g,0,.375,.573,.73,red);
            else{
                g.part(0,.324,.57,0,1,g=>g.box(0,0,0,.151,.151,.061,red,.02),.785);
                g.cyl(0,.168,.542,.107,.233,red,5,false,0,.047);
            }
            break;
        case 'love':
            for (const k of pair) {
                // Soft, curved ears with a contrasting inner lining.
                g.part(k*.535,1.78,0,0,1,g=>{
                    g.cyl(0,.047,0,.284,.521,ink,16,false,0,.044);
                    g.ball(0,.3,0,.049,.057,.048,ink,8);
                    g.cyl(0,.019,.106,.171,.31,'f06baf',10,false,0,.025);
                },-k*.39);
            }
            bow(g,-.566,1.628,.41,.77,'ef4288');
            g.box(0,.408,.49,1.01,.082,.062,ink,.025);
            heart(g,0,.354,.561,.43,'ff4098');
            break;
        case 'romance':
            g.part(.37,1.748,.18,0,1,g=>{
                bow(g,0,0,0,1.36,'ec4975');
                heart(g,0,0,.221,.365,'ffdd76');
            },-.24);
            flower(g,-.55,1.568,.439,.534,cream);
            for(let i=-4;i<=4;i++){
                g.ball(.135*i,.32+.009*i*i,.541-.004*i*i,.069,.07,.07,cream,8,1.6);
            }
            heart(g,0,.29,.61,.38,red);
            break;
        case 'night':
            crown(g,-.145,1.741,.03,.957);
            for(const k of pair)g.part(k*.19,.389,.498,0,1,g=>g.box(0,0,0,.44,.15,.055,ink,.024),k*.42);
            bow(g,0,.407,.581,.77,'a52b57');
            g.star(.727,1.567,.331,.144,lemon,.9);
            break;
        }
    }
    const models={
        horn(g){
            g.part(-.06,.69,.04,-.38,1,g=>{
                g.cyl(0,0,0,.148,.762,red,18,false,0,.419);
                g.cyl(0,.384,0,.445,.082,cream,18);
                g.cyl(0,.429,0,.348,.014,'a32e58',18);
                g.cyl(0,.45,0,.113,.043,lemon,14);
                g.cyl(0,-.414,0,.155,.19,ink,12);
                g.box(0,-.21,.217,.161,.22,.159,ink,.028);
            },1.13,.87);
            g.star(.427,1.04,.28,.134,lemon,.87);
        },
        books(g){
            [ocean,red,'55b396'].forEach((c,i)=>g.part(0,.137+i*.26,0,(i-1)*.245,.94,g=>{
                g.box(0,0,0,1.03,.235,.681,c,.045);
                g.box(.079,0,.029,.916,.137,.665,cream);
                g.box(-.394,0,.343,.057,.232,.01,lemon);
            }));
            g.ball(.142,.926,.044,.212,.197,.204,red,12,1.61);
            g.ball(.269,1.131,.057,.133,.05,.067,'51bb88',8);
        },
        ball(g){
            g.ball(0,.53,0,.523,.523,.523,'f88339',20,1.18);
            g.part(0,.53,0,.21,1,g=>{
                g.part(0,0,0,0,1,g=>g.ring(0,0,0,.521,.024,ink,28),0,PI/2);
                g.part(0,0,0,PI/2,1,g=>{
                    g.ring(0,0,0,.521,.022,ink,28);
                    for(const k of pair)g.ring(0,0,k*.355,.384,.021,ink,24);
                });
            },.304);
        },
        pencil(g){
            for(let i=-1;i<2;i++)g.part(.14*i,.656,0,0,1,g=>{
                g.cyl(0,0,0,.068,.86,[red,lemon,ocean][i+1],6);
                g.cyl(0,.451,0,.07,.125,cream,6,false,0,.018);
            },-.34*i);
            g.cyl(0,.321,0,.309,.642,mint,16,false,0,.376);
            g.cyl(0,.62,0,.398,.083,cream,16);
            g.star(0,.327,.364,.201,lemon,.34);
        },
        friends(g){
            mini(g,-.255,.012,.07,'fa90b5',1.08);
            mini(g,.25,.017,-.048,'69dbd3',1.13);
            heart(g,0,.848,.083,.66);
        },
        headphones(g){headphones(g,0,0,0,1.03,'9670de');},
        medal(g){
            g.box(0,.108,0,.68,.196,.5,'543662',.046);
            g.box(0,.114,.255,.386,.094,.018,lemon);
            g.cyl(0,.354,0,.104,.354,gold,12);
            for(const k of pair)g.ring(k*.342,.761,0,.208,.049,gold,16,1.64);
            g.cyl(0,.743,0,.183,.542,gold,18,false,1.76,.406);
            g.cyl(0,1.039,0,.439,.075,lemon,18,false,1.7);
            g.star(0,.804,.322,.204,cream,.79);
        },
        music(g){
            g.box(0,.53,0,.812,1.045,.375,'8567c1',.118);
            for(const [y,r] of [[.37,.292],[.838,.137]]){
                g.cyl(0,y,.18,r,.11,ink,20,true);
                g.ring(0,y,.232,r*.8,.032,mint,18,.87);
                g.cyl(0,y,.227,r*.363,.063,cream,16,true);
            }
            g.star(.434,.926,.262,.158,lemon,.95);
        },
        tea(g){mug(g,-.07,.12,.018,1.61); g.cyl(0,.066,0,.54,.097,rose,18);heart(g,.03,1.045,.032,.43);},
        cushion(g){heart(g,0,.491,0,1.37,'ec528b');g.star(.37,.93,.174,.146,lemon,.78);},
        chat(g){
            g.part(-.076,.532,0,0,1,g=>phone(g,0,0,0,.986),.15);
            g.box(.222,.912,.081,.56,.34,.154,red,.071);
            heart(g,.226,.911,.18,.382,cream);
        },
        letter(g){
            g.box(0,.422,0,1.053,.69,.187,'fff0d5',.059);
            for(const k of pair) g.part(k*.243,.553,.105,0,1,g=>g.box(0,0,0,.612,.048,.025,'ed95a1'),k*.58);
            heart(g,0,.406,.151,.568);
            g.star(-.252,.992,.029,.125,lemon,.88);
        },
        camera(g){
            g.box(0,.457,0,1.164,.782,.485,'f272a1',.097);
            g.box(0,.724,.017,1.162,.202,.495,cream,.056);
            g.box(.24,.895,.027,.263,.121,.257,ink,.039);
            g.cyl(0,.426,.257,.322,.167,ink,22,true);
            g.ring(0,.426,.345,.246,.033,cream,20);
            g.ball(0,.426,.358,.20,.20,.065,'486893',12,1.78);
            g.ball(.066,.48,.419,.062,.062,.012,cream,8);
            g.cyl(-.406,.716,.271,.053,.048,red,10,true);
            g.star(-.425,1.067,.106,.143,lemon,.87);
        },
        teddy(g){
            for(const k of pair){
                g.ball(k*.286,.955,0,.182,.172,.156,'c57949',10);
                g.ball(k*.28,.954,.082,.122,.108,.091,rose,8);
                g.ball(k*.234,.192,.088,.169,.206,.18,'eca965',10);
            }
            g.ball(0,.444,0,.309,.314,.259,'df9154',12);
            g.ball(0,.776,0,.409,.338,.269,'f4b879',14);
            for(const k of pair)g.ball(k*.156,.812,.255,.043,.06,.044,ink,8);
            g.ball(0,.701,.272,.165,.111,.051,cream,10);
            g.ball(0,.744,.32,.044,.038,.022,ink,8);
            bow(g,0,.436,.263,.619,red);
        },
        flowers(g){
            g.cyl(0,.316,0,.189,.526,'f794ae',12,false,0,.408);
            for(const k of pair)flower(g,.274*k,.731,0,.92,k<0?cream:'f94379');
            flower(g,0,.996,-.06,.805,'ffb14b');flower(g,0,.677,.142,.825,'ff58a1');
            bow(g,0,.338,.321,.674,red);
        },
        lamp(g){
            g.cyl(0,.065,0,.339,.128,'ac6384',16);
            g.cyl(0,.433,0,.067,.754,gold,12);
            g.ball(0,.588,0,.158,.151,.155,lemon,12,.89);
            g.cyl(0,.898,0,.482,.48,'ffb776',16,false,.66,.227);
            g.star(0,.895,.367,.142,cream,.74);
        },
        gift(g){
            g.box(0,.44,0,.875,.818,.761,'f2427b',.057);
            g.box(0,.774,0,.976,.205,.862,'ff84b5',.036);
            g.box(0,.469,0,.138,.896,.881,lemon,.022);
            bow(g,0,1.027,0,.861,lemon);
        },
        mic(g){
            g.cyl(0,.072,0,.38,.105,ink,18);
            g.cyl(0,.305,0,.049,.472,gold,10);
            g.part(0,.81,0,-.2,1,g=>{
                g.box(0,0,0,.565,.72,.441,'f4bf60',.142,1.84);
                for(let i=-2;i<=2;i++)g.box(0,i*.095,.221,.402,.041,.02,ink);
                g.box(0,-.33,0,.129,.164,.185,ink,.026);
            },-.18);
            g.star(.409,1.157,.075,.127,rose,.76);
        },
        scent(g){
            g.box(0,.396,0,.766,.742,.442,'d95895',.14,1.85);
            g.cyl(0,.834,0,.136,.212,gold,12);
            gem(g,0,1.083,0,.58,'91e9ef');
            g.box(0,.421,.226,.524,.363,.021,cream);
            g.star(0,.415,.249,.147,gold,.3);
        },
        ring(g){
            g.box(0,.103,0,.832,.201,.593,'88315e',.067);
            g.ring(0,.544,0,.356,.075,gold,22,1.6);
            gem(g,0,.936,0,.801,'70ebeb');
        },
        disco(g){
            g.ball(0,.53,0,.511,.511,.511,'906cdb',16,1.89);
            for(let i=-2;i<=2;i++){
                const r=.507*cos(i*.41);
                for(let j=-3;j<=3;j++)g.part(0,.53+.509*sin(i*.41),0,j*.42,1,g=>{
                    g.box(0,0,r,.372*r,.145,.021,['ffe6f6','e581bf','8ae5ff'][Math.abs(j+2*i)%3],0,.62);
                },0,-i*.41);
            }
            g.star(.354,.97,.14,.196,lemon,.96);
        },
        coins(g){
            for (const k of pair) for(let i=0;i<(k>0?7:4);i++){
                g.cyl(.225*k,.078+i*.139,-.11*k,.293,.136,i%2?gold:lemon,16,false,1.63);
            }
            g.cyl(0,.34,.312,.331,.144,gold,22,true,1.86);
            g.ring(0,.34,.392,.273,.028,lemon,20);
            g.star(0,.34,.403,.192,cream,.85);
        }
    };

    // The alternatives in each pair use the quiz's own L/R decision, never a second score.
    const themes={
        school:{
            fur:'ffd580', sleeve:'4260a6', base:'4678cf', trim:'91e1ed',
            objects:[['horn','books'],['ball','pencil'],['friends','headphones'],['medal','music']],
            girl:[['horn','books'],['flowers','scent'],['friends','letter'],['medal','music']]
        },
        love:{
            fur:'c194f5', sleeve:'48316d', base:'713bb1', trim:'ff6cae',
            objects:[['tea','cushion'],['headphones','chat'],['letter','camera'],['music','teddy']]
        },
        romance:{
            fur:'ffabb8', sleeve:'e84f75', base:'e66185', trim:'ffdb9a',
            objects:[['flowers','tea'],['friends','headphones'],['gift','lamp'],['camera','letter']]
        },
        night:{
            fur:'ecc7a3', sleeve:'43324a', base:'612353', trim:'ffc357',
            objects:[['mic','headphones'],['scent','flowers'],['ring','disco'],['coins','medal']]
        }
    };
    const names={
        horn:'メガホン',books:'本とリンゴ',ball:'バスケボール',pencil:'ペン立て',friends:'モビー仲間',
        headphones:'ヘッドホン',medal:'トロフィー',music:'スピーカー',tea:'マグカップ',cushion:'ハート',
        chat:'スマホ',letter:'ラブレター',camera:'カメラ',teddy:'くまのぬい',flowers:'花束',
        lamp:'ランプ',gift:'プレゼント',mic:'マイク',scent:'香水',ring:'指輪',disco:'ミラーボール',coins:'コイン'
    };
    function create(theme,female){
        const style=themes[theme];
        const objects=(female&&style.girl)||style.objects;
        const actor=mobby(null,{...style,decorate:g=>outfit(g,theme,female)});
        const podium=mesh(g=>{
            g.cyl(0,-.231,0,1.51,.207,style.base,40);
            g.cyl(0,-.132,0,1.527,.057,style.trim,40,false,.46);
            g.cyl(0,-.058,0,1.556,.107,cream,40);
            g.cyl(0,0,0,1.427,.016,theme==='night'?'ffc8a7':'fff6db',40);
            g.shade(0,.011,0,1.039,.569,.45);
            for(let i=-5;i<=5;i++)g.ball(1.519*sin(i*.248),-.234,1.519*cos(i*.248),.046,.046,.041,lemon,6,.97);
        });
        const plinth=mesh(g=>{
            g.cyl(0,-.074,0,.671,.115,style.base,24);
            g.cyl(0,-.003,0,.691,.057,style.trim,24,false,.45);
            g.cyl(0,.031,0,.657,.048,cream,24);
            g.shade(0,.06,0,.58,.38,.39);
        });
        const constellation=mesh(g=>{
            for(let i=0;i<12;i++)g.star(1.47*sin(turn*i/12),1.47*cos(turn*i/12),0,i%3?.07:.127,i%2?lemon:cream,.88);
        });
        const modelsById=new Map();
        const lookup=(axis,side)=>objects['ABCD'.indexOf(axis)][side==='L'?0:1];
        function item(id){
            if(!modelsById.has(id))modelsById.set(id,mesh(models[id]));
            return modelsById.get(id);
        }
        // The same atlas and renderer survive page changes. Only poses are animated.
        function render(time,ratio,lite,cpu,state){
            const still=StanToy.reduced()||cpu;
            const {yaw,energy,reacted,completed,slots,preview,count,phase}=state;
            const progress=still?1:clamp((time-reacted)/680);
            const pulse=sin(PI*progress);
            const finale=still?1:clamp((time-completed)/970);
            const spin=turn*(1-(1-finale)**3);
            const idle=still||lite?0:sin((time-phase)*.0028)*.022;
            const welcome=still||lite?0:sin(PI*clamp((time-phase)/910));
            const hop=energy===3?Math.pow(sin(PI*clamp((progress-.135)/.73)),1.45):0;
            const squash=energy===3?.091*hop-.137*sin(PI*clamp(progress/.205))-.067*sin(PI*clamp((progress-.81)/.19)):0;
            const roll=idle+pulse*(energy===0?-.21:energy===1?.127:.075);
            const wave=.14+welcome*1.39+pulse*[.135,1.4,1.72,2.11][energy]+(energy===1?.31*sin(progress*PI*5)*pulse:0);
            const width=Math.max(preview?6.65:7.32,ratio*(preview?2.98:3.16));
            const parts=[pose(podium)];
            if(count>=35&&!preview)parts.push(pose(constellation,0,1.155,-.67,0,.964,still?0:time*.00019));
            parts.push(...character(actor,0,.012,.02,.055+yaw+spin+idle,1+count*.0017,
                {roll:roll-.096*welcome,tall:1+idle+squash,wave,jump:.276*hop}));
            let live=progress<1||finale<1;
            slots.forEach(({id,since},i)=>{
                const k=i%2?1:-1, high=i>1;
                const x=k*(high?2.84:1.836),y=high?.022:.223;
                const u=still?1:clamp((time-since)/498);
                const scale=(high?.813:.902)*(1-(1-u)**3*cos(5*u));
                if(u<1)live=true;
                if(scale<.012)return;
                const lift=still||lite?0:.047*sin((time-phase)*.0026+i*1.59);
                const px=x*(preview?.907:1)+yaw*(high?-.10:.073);
                const py=y+lift+(preview&&high?.82:0), z=high?-.17:.34;
                parts.push(pose(plinth,px,py,z,0,scale));
                parts.push(pose(item(id),px,py+.057*scale,z,-k*.228+yaw*.46+spin,scale));
            });
            return {cam:camera(0,.139,width,0,1.034+hop*.144,0,ratio),parts,
                next:!still&&(live||(!lite&&time-Math.max(phase,reacted)<2600))};
        }
        return {lookup,render,names};
    }
    return {create};
})();
