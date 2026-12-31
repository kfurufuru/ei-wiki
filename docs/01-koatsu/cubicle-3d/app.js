{
const $=s=>document.querySelector(s),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* ---------- 機器の説明 ---------- */
const D={
pas:{n:'PAS',j:'高圧気中負荷開閉器（柱上）',e:'Pole-mounted Air Switch',v:'pole',r:'構内の入口にある開閉器です。構内で地絡が起きると自動で開き、近所を巻き込む停電（波及事故）を防ぎます。',l:'電柱の上の金属箱です。引込線がここに入り、下へ高圧ケーブルが降ります。地絡を見つける ZCT（零相変流器）と ZPD（零相電圧検出器）を内蔵するものが多くあります。',t:'短絡電流は切れません。短絡のときは開かずに待ち、配電線が停電してから開きます（SOG 方式）。'},
dgr:{n:'DGR',j:'地絡方向継電器',e:'Directional Ground Relay',v:'pole',r:'ZCT の零相電流と、ZPD の零相電圧を比べて地絡の向きを判断し、構内の地絡のときだけ PAS に「開け」と命令します。',l:'電柱の手が届く高さにある小さな箱（SOG 制御箱）です。',t:'向きは、ZCT の電流だけでは分かりません。基準になる電圧（ZPD）が要ります。ZCT だけの GR は、構外の地絡でも動くことがあります。'},
cable:{n:'CVT',j:'高圧ケーブル',e:'High-voltage Cable',v:'pole',r:'電柱からキュービクルまで 6,600 V を運びます。3本をより合わせたものです。',l:'電柱を下り、地中を通って盤の底から入ります。',t:'波及事故の起点になりやすい所です。水が入ると絶縁が劣化するので、点検で絶縁を測ります。'},
ch:{n:'CH',j:'ケーブルヘッド',e:'Cable Head',v:'in',r:'ケーブルの端末です。遮へい層を切った端に電界が集中するのを和らげ、水の侵入も防ぎます。',l:'1本のケーブルが3本に分かれる所です。屋外側の端には笠（ひだ）が付きます。',t:'ただの「つなぎ目」ではありません。端末処理が悪いと、ここから絶縁破壊します。'},
vct:{n:'VCT',j:'電力需給用計器用変成器',e:'Voltage & Current Transformer',v:'in',r:'電圧と電流を小さくして電力量計へ渡します。電気料金を計るための機器です。',l:'灰色の金属箱です。棚の上に載り、「50A」などの定格が大きく書いてあります。',t:'保護には使いません。保護用は、この先の VT と CT です。'},
whm:{n:'WHM',j:'電力量計',e:'Watt-hour Meter',v:'in',r:'使った電力量を計ります。VCT の二次側につながります。',l:'検針窓のある計器です。外箱の表や、別の箱に付くことも多くあります。',t:'高圧は直接入っていません。VCT で小さくした電圧と電流が入ります。'},
ds:{n:'DS',j:'断路器',e:'Disconnecting Switch',v:'rx',r:'点検のとき、回路を目に見える形で切り離します。',l:'むき出しの刃が3枚あります。開くと切れ目が目で見えます。フック棒で操作します。',t:'負荷電流を切れません。必ず VCB を先に開きます。電流が流れたまま開くとアークが出ます。'},
la:{n:'LA',j:'避雷器',e:'Lightning Arrester',v:'rx',r:'雷などの異常に高い電圧を大地へ逃がし、機器の絶縁を守ります。',l:'笠の付いた碍子（がいし）が3本あります。下から接地線が出ます。電柱側や PAS の中に付くこともあります。',t:'接地があって初めて働きます。高圧・特別高圧の避雷器には A 種接地をします。'},
vt:{n:'VT',j:'計器用変圧器',e:'Voltage Transformer',v:'rx',r:'6,600 V を 110 V に下げ、電圧計や継電器に渡します。',l:'樹脂で固めた小さな塊に、細いヒューズが付きます。2台一組が多く見られます。',t:'二次側を短絡しません。過大な電流で焼けます。CT とは逆なので混同しやすい所です。'},
ocr:{n:'OCR',j:'過電流継電器',e:'Over Current Relay',v:'rx',r:'CT からの電流が設定値を超えると、VCB に「開け」と命令します。',l:'四角い計器のような箱です。盤の扉や表板に並びます。',t:'自分では電流を切りません。検出は CT、判断は OCR、切るのは VCB です。'},
vcb:{n:'VCB',j:'真空遮断器',e:'Vacuum Circuit Breaker',v:'rx',r:'この箱の主役です。ふだんの開閉も、短絡電流の遮断もできます。',l:'表に「入・切」の表示がある箱です。接点は真空の筒の中にあり、外から見えません。',t:'接点が見えないので、開いた後に断路器でも切り離します。これが DS の要る理由です。'},
ct:{n:'CT',j:'変流器',e:'Current Transformer',v:'rx',r:'大きな電流を 5 A などに変え、電流計と OCR に渡します。',l:'導体が貫く輪や、樹脂の塊です。2台のことが多くあります。',t:'電気が流れている間は、二次側を開きません。高い電圧が出て危険です。VT とは逆です。'},
bus:{n:'母線',j:'高圧母線',e:'Busbar',v:'rx',r:'VCB を通った電気を、コンデンサと各変圧器へ分ける共通の通り道です。',l:'盤の天井近くを横に走る導体です。',t:'ここの短絡は VCB が切り、建物全体が停電します。'},
lbs:{n:'LBS＋PF',j:'限流ヒューズ付き高圧交流負荷開閉器',e:'Load Break Switch + Power Fuse',v:'sc',r:'負荷電流の開閉は LBS、短絡電流の遮断は PF（限流ヒューズ）が受け持ちます。',l:'白い筒が3本と、相の間の黄色い絶縁板が目印です。',t:'LBS だけでは短絡電流を切れません。小さい設備ではこれを主遮断装置にします（PF・S 形、300 kVA 以下が目安）。'},
sr:{n:'SR',j:'直列リアクトル',e:'Series Reactor',v:'sc',r:'コンデンサに高調波電流が流れ込むのを抑え、投入時の突入電流も小さくします。',l:'コンデンサの手前（電源側）にある箱です。',t:'標準は 6 % です。コンデンサと直列に入ります。並列ではありません。'},
sc:{n:'SC',j:'進相コンデンサ',e:'Static Capacitor',v:'sc',r:'遅れの無効電力をその場で補い、力率を良くします。',l:'薄い箱の上に碍子が3本あります。フィンはありません。',t:'電源を切っても電荷が残ります。触る前に、検電と放電が要ります。'},
pc3:{n:'PC×3',j:'高圧カットアウト（三相用）',e:'Primary Cutout Switch',v:'t3',r:'変圧器の一次側の開閉器です。中のヒューズが、変圧器の回路の大きな過電流を切ります。',l:'筒形の碍子が3本あります。下のフタを開けるとヒューズ筒が抜けます。',t:'小さい過負荷は確実には切れず、切れる短絡電流にも上限があります。使えるのは変圧器 300 kVA 以下、コンデンサ 50 kvar 以下が目安です。超えると LBS などにします。'},
t3:{n:'三相変圧器',j:'動力用',e:'Three-phase Transformer',v:'t3',r:'6,600 V を三相 200 V 級に下げ、モーターや空調へ送ります。',l:'大きな箱に放熱フィンが付きます。一次側の碍子は3本です。',t:'低圧側には B 種接地をします。高圧と低圧が混触したとき、低圧の電位が上がるのを抑えるためです。'},
pc1:{n:'PC×2',j:'高圧カットアウト（単相用）',e:'Primary Cutout Switch',v:'t1',r:'単相変圧器の一次側の開閉器です。',l:'単相は線が2本なので、筒も2本です。',t:'筒の本数が、三相と単相の見分けになります。'},
t1:{n:'単相変圧器',j:'電灯用',e:'Single-phase Transformer',v:'t1',r:'6,600 V を単相3線式 100/200 V に下げ、照明やコンセントへ送ります。',l:'一次側の碍子は2本、低圧側は3本です。',t:'三相の線のうち2本だけにつなぎます。どの2本に載せるかで、三相の釣り合いが変わります。'},
mccb:{n:'MCCB',j:'配線用遮断器',e:'Molded Case Circuit Breaker',v:'lv',r:'低圧の各回路を、過負荷と短絡から守ります。',l:'レバーの付いた樹脂の箱です。家庭のブレーカーの大型版です。',t:'地絡（漏電）は守備範囲の外です。漏電には漏電遮断器（ELCB）などを使います。'},
met:{n:'V・A',j:'電圧計・電流計',e:'Volt / Ammeter',v:'lv',r:'低圧側の電圧と電流を見ます。日常の巡視で読む値です。',l:'盤の上部に並ぶ角形の計器です。',t:'値だけでなく、いつもとの違いを見ます。'},
earth:{n:'接地',j:'接地線・接地端子',e:'Earthing',v:'t3',r:'漏電や混触のとき、金属箱や低圧側の電位が上がるのを抑えます。避雷器の電流の逃げ道にもなります。',l:'緑色の線と、盤の底の銅の棒（接地端子）です。',t:'高圧機器の金属箱は A 種、変圧器の低圧側は B 種です。目的が違うので混ぜて覚えないでください。'}};
const V={all:{n:'全体',t:[-.75,1.75,0],w:8.7,h:4.6,az:.16,el:.16},pole:{n:'電柱の引込み',t:[-4.6,2.55,0],w:2.6,h:5.5,az:.2,el:.08},in:{n:'引込み・計量',t:[-2.75,1.15,0],w:1.35,h:2.5,az:.18,el:.1},rx:{n:'受電盤',t:[-1.75,1.15,0],w:1.5,h:2.5,az:.18,el:.1},sc:{n:'コンデンサ盤',t:[-.7,1.15,0],w:1.4,h:2.5,az:.2,el:.12},t3:{n:'三相変圧器',t:[.45,1.15,0],w:1.6,h:2.5,az:.2,el:.14},t1:{n:'単相変圧器',t:[1.65,1.15,0],w:1.5,h:2.5,az:.2,el:.14},lv:{n:'低圧配電盤',t:[2.7,1.15,0],w:1.4,h:2.5,az:-.15,el:.1}};
/* ---------- 状態 ---------- */
let S,mode='look',view='all',sel=null,note=null,fq=0,fdone=null,qz=null,doorsOpen=true,G=null,F2=null,lost=0,sp=null,spT=0;
const G_l={};
const fresh=()=>({grid:1,pas:1,ds:1,vcb:1,lbs:1,pc3:1,pc1:1,m3:1,m1:1,test:0,dis:0,gnd:0,lock:0,re:0,done:0,qc:1,qs:1});S=fresh();
const live=()=>{const a=S.grid,b=a&&S.pas,c=b&&S.ds,d=c&&S.vcb,e=d&&S.pc3,f=d&&S.pc1;return{src:a,cab:b,ds2:c,bus:d,scl:d&&S.lbs,h3:e,h1:f,l3:e,l1:f,o3:e&&S.m3,o1:f&&S.m1}};
const chg=()=>{const l=live(),o=mode=='op';const c=o&&S.qc&&!l.cab,s=o&&S.qs&&!l.scl,b=s&&S.lbs&&!l.bus;return{cab:c,ds2:c&&S.ds,scl:s,bus:b,h3:b&&S.pc3,h1:b&&S.pc1}};
/* ---------- 単線結線図 ---------- */
const DN={pas:'cab',ds:'ds2',vcb:'bus',lbs:'scl',pc3:'h3',pc1:'h1',m3:'o3',m1:'o1'};
const SW={pas:[90,30],ds:[90,152],vcb:[90,262],lbs:[62,378],pc3:[190,378],pc1:[312,378],m3:[190,490],m1:[312,490]};
const sw=(k,m)=>{const[x,y]=SW[k];return`<path class="s" data-sw="${k}"/>`+(m=='o'?`<circle class="k" cx="${x}" cy="${y-1}" r="4"/>`:m=='x'?`<path class="k" d="M${x-5} ${y-5}l10 10m0-10l-10 10"/>`:m=='-'?`<path class="k" d="M${x-7} ${y}h14"/>`:'')+(k=='lbs'||k=='pc3'||k=='pc1'?`<rect class="k" data-fz="${k}" x="${x-4}" y="${y+7}" width="8" height="14"/>`:'')};
const L=(s,d)=>`<path class="s" data-s="${s}" d="${d}"/>`,T=(x,y,t,a='start')=>`<text x="${x}" y="${y}" text-anchor="${a}">${t}</text>`,
BX={},B=(id,x,y,w,h,inn)=>(BX[id]=[x,y,w,h],`<g data-id="${id}" tabindex="0" role="button" aria-label="${D[id].n} ${D[id].j}"><rect class="hl" x="${x}" y="${y}" width="${w}" height="${h}" rx="5"/>${inn}</g>`);
$('#sld').innerHTML=`<svg viewBox="0 0 400 570" role="group" aria-label="単線結線図"><rect id="zone" rx="8"/>
${L('src','M90 6V30')}${L('cab','M90 56V152')}${L('ds2','M90 178V262M90 198H34V212M90 222H150')}${L('bus','M90 288V356M36 356H336M62 356V378M190 356V378M312 356V378')}
${L('scl','M62 404V420M62 442V464')}${L('h3','M190 404V420')}${L('h1','M312 404V420')}${L('l3','M190 456V490')}${L('l1','M312 456V490')}${L('o3','M190 516V540l-5-7m5 7l5-7')}${L('o1','M312 516V540l-5-7m5 7l5-7')}
<g id="flow">${Object.entries({src:'M90 6V30',cab:'M90 56V152',ds2:'M90 178V262',bus:'M90 288V356H62V378M90 356H190V378M190 356H312V378',scl:'M62 404V420M62 442V464',h3:'M190 404V420',h1:'M312 404V420',l3:'M190 456V490',l1:'M312 456V490',o3:'M190 516V540',o1:'M312 516V540'}).map(([k,d])=>`<path data-fl="${k}" d="${d}"/>`).join('')}</g>
${B('pas',66,20,200,32,sw('pas','o')+`<circle class="k" cx="90" cy="65" r="7"/>`+T(106,44,'PAS（ZCT・ZPD 内蔵）'))}
${B('dgr',208,52,60,26,`<path class="det" d="M97 65H212"/><path class="cmd" d="M250 55V24H97"/><path class="det" d="M104 20l-7 4l7 4"/><rect class="k" x="212" y="55" width="48" height="20"/>`+T(236,70,'DGR','middle'))}
${B('cable',36,76,48,24,T(80,92,'CVT','end'))}${B('ch',76,78,62,20,`<path class="k" d="M83 84h14l-7 10z"/>`+T(106,95,'CH'))}
${B('vct',66,106,84,32,`<rect class="k" x="76" y="110" width="28" height="24"/>`+T(112,127,'VCT'))}${B('whm',168,108,62,28,`<path class="k ex" d="M104 122H150"/><path class="k" d="M150 122H174"/><rect class="k" x="174" y="112" width="48" height="20"/>`+T(198,127,'WHM','middle'))}
${B('ds',66,146,66,36,sw('ds','-')+T(106,170,'DS'))}
${B('la',2,206,56,62,`<rect class="k" x="26" y="212" width="16" height="26"/><path class="k" d="M34 216v14m-4-5l4 6l4-6M34 238v8M25 246h18m-15 4h12m-9 4h6"/>`+T(22,232,'LA','end'))}
${B('vt',144,208,64,28,`<circle class="k" cx="157" cy="222" r="7"/><circle class="k" cx="167" cy="222" r="7"/>`+T(180,227,'VT'))}
${B('vcb',66,254,74,38,sw('vcb','x')+T(106,282,'VCB'))}
${B('ct',66,308,58,36,`<circle class="k" cx="90" cy="322" r="8"/>`+T(103,341,'CT'))}${B('ocr',156,306,66,32,`<path class="det" d="M98 322H164"/><path class="cmd" d="M188 312V276H142"/><path class="cmd ex" d="M142 276H98"/><path class="det" d="M149 272l-7 4l7 4"/><rect class="k" x="164" y="312" width="48" height="20"/>`+T(188,327,'OCR','middle'))}
${B('bus',338,346,58,20,T(342,361,'母線'))}
${B('lbs',40,370,82,44,sw('lbs','o')+T(74,394,'LBS')+T(74,409,'＋PF'))}
${B('sr',18,416,64,28,`<path class="k" d="M62 420a6 5.5 0 0 1 0 11a6 5.5 0 0 1 0 11"/>`+T(42,436,'SR','end'))}${B('sc',18,458,64,34,`<path class="k" d="M50 464h24M50 471h24M62 471v8M53 479h18m-15 4h12"/>`+T(42,476,'SC','end'))}
${B('pc3',166,370,62,38,sw('pc3','')+T(204,398,'PC'))}${B('pc1',288,370,62,38,sw('pc1','')+T(326,398,'PC'))}
${B('t3',172,416,86,44,`<circle class="k" cx="190" cy="431" r="11"/><circle class="k" cx="190" cy="445" r="11"/>`+T(206,443,'三相 T'))}${B('t1',294,416,86,44,`<circle class="k" cx="312" cy="431" r="11"/><circle class="k" cx="312" cy="445" r="11"/>`+T(328,443,'単相 T'))}
${B('mccb',166,480,166,42,sw('m3','x')+sw('m1','x')+T(248,508,'MCCB','middle'))}
<g id="sldgnd" style="display:none"><path class="g" d="M90 143H44v7M34 150h20m-16 5h12m-8 5h4"/>${T(44,176,'短絡接地','middle')}</g>${T(190,560,'動力 200 V','middle')}${T(318,560,'電灯 100/200 V','middle')}<g id="mk"></g></svg>`;
function drawSld(){const l=live(),c=chg();document.querySelectorAll('#sld [data-s]').forEach(p=>{p.classList.toggle('live',!!l[p.dataset.s]);p.classList.toggle('chg',!!c[p.dataset.s])});$('#sldgnd').style.display=S.gnd?'':'none';$('#kchg').hidden=mode!='op';
document.querySelectorAll('#sld [data-sw]').forEach(p=>{const k=p.dataset.sw,[x,y]=SW[k];p.setAttribute('d',S[k]?`M${x} ${y}V${y+26}`:`M${x} ${y+26}L${x-14} ${y+5}`);p.classList.toggle('live',!!l[DN[k]]);p.classList.toggle('chg',!!c[DN[k]])});
document.querySelectorAll('#sld [data-fz]').forEach(r=>{const[x,y]=SW[r.dataset.fz];r.setAttribute('transform',S[r.dataset.fz]?'':`rotate(-34 ${x} ${y+26})`)});
document.querySelectorAll('#sld [data-id]').forEach(g=>g.classList.toggle('on',g.dataset.id===sel));
const ask=asking();
 $('#sld svg').classList.toggle('ask',ask);
 document.querySelectorAll('#sld g[data-id]').forEach((g,i)=>g.setAttribute('aria-label',ask&&g.dataset.id!=sel?`記号 ${i+1}`:`${D[g.dataset.id].n} ${D[g.dataset.id].j}`));
if(F2)flat2()}
/* ---------- 操作 ---------- */
const NG='ng',OK='ok';
const OPS={
mccb:{n:()=>S.m3?'MCCB を切る':'MCCB を入れる',f(){if(S.m3){S.m3=S.m1=0;return[OK,'負荷を落としました','変圧器までは、まだ電圧がかかっています。']}if(!S.vcb)return[NG,'まだ早いです','MCCB は最後に入れます。先に入れておくと、VCB を入れた瞬間に全部の負荷へ一度に電気が流れ込みます。'];S.m3=S.m1=1;return S.done?[OK,'復電が終わりました','電気が負荷まで届きました。開閉器を入れる順は、切る順のちょうど逆になっています。']:[OK,'負荷へ送りました','まだ停電作業の準備まで進んでいません。もう一度、切るところから始めます。']}},
vcb:{n:()=>S.vcb?'VCB を開く':'VCB を入れる',f(){if(S.vcb){if(S.m3)return[NG,'先に負荷を落とします','VCB は負荷電流を切れます。それでも手順では、先に MCCB で負荷を減らし、遮断器と機器への負担を小さくします。'];S.vcb=0;return[OK,'高圧の電流が止まりました','変圧器とコンデンサは切り離されました。VCB の電源側には、まだ 6,600 V があります。']}if(S.gnd)return[NG,'接地が付いたままです','短絡接地器具を外してから操作します。'];if(S.lock)return[NG,'禁止札が付いています','札が付いている間は、どの開閉器も入れません。作業者が離れたことを確かめ、札と錠を外すのが先です。'];if(!S.ds||!S.pas)return[NG,'順番が逆です','VCB を先に入れると、後から DS を閉じるときに電流が流れてアークが出ます。PAS、DS、VCB の順に入れます。'];S.vcb=S.qs=1;return[OK,'変圧器に電圧がかかりました','電流を流し始める役は、必ず VCB が受け持ちます。']}},
ds:{n:()=>S.ds?'DS を開く':'DS を閉じる',f(){if(S.lock&&!S.ds)return[NG,'禁止札が付いています','札が付いている間は、誰も開閉器を入れません。それが札の役目です。'];if(S.gnd&&!S.ds)return[NG,'接地が付いたままです','短絡接地器具を外してから操作します。'];if(S.vcb)return[NG,'アーク発生。最も危険な誤操作です','VCB が入ったままなので、DS に電流が流れています。DS にはアークを消す力がなく、開くと短絡や大やけどにつながります。先に VCB を開きます。'];S.ds=S.ds?0:1;return S.ds?[OK,'DS を閉じました','VCB が開いているので、負荷電流は流れません。']:[OK,'切れ目が目で見えるようになりました',S.pas?'ただし DS の電源側、VCT、高圧ケーブルは、まだ 6,600 V が生きています。箱の中は安全ではありません。':'PAS も開いているので、電源からの電圧は来ていません。次は施錠して禁止札を付けます。']}},
pas:{n:()=>S.pas?'PAS を開く':'PAS を入れる',f(){if(S.pas){if(S.vcb)return[NG,'先に VCB を開きます','PAS は負荷電流を切れます。それでも手順では、VCB で電流を止め、DS を開いてから PAS を開きます。'];if(S.ds)return[NG,'先に DS を開きます','この練習では、箱の中を先に切り離してから、入口の PAS を開きます。'];S.pas=0;return[OK,'構内の高圧が止まりました','PAS の電源側（電柱の上）は生きたままです。他の人が知らずに入れないように、次は施錠して禁止札を付けます。']}if(S.gnd)return[NG,'三相短絡事故になります','短絡接地器具が付いたまま送電すると、その場で三相短絡になります。先に器具を外します。'];if(S.lock)return[NG,'禁止札が付いています','作業者が離れたことを確かめ、札と錠を外してから入れます。'];if(S.ds||S.vcb)return[NG,'下流が開いていません','DS と VCB が開いていることを確かめてから、PAS を入れます。'];S.pas=S.qc=1;S.test=S.dis=S.re=0;return[OK,'箱の入口まで電圧が来ました','次に DS、続いて VCB を入れます。']}},
lock:{n:()=>S.lock?'禁止札と錠を外す':'施錠し禁止札を付ける',f(){if(S.lock){if(S.gnd)return[NG,'先に短絡接地を外します','接地器具が残ったまま札を外すと、誰かが送電して短絡事故になります。'];S.lock=S.test=S.dis=S.re=0;return[OK,'送電してよい状態になりました','外す前に、作業者が全員離れたことと、接地器具が残っていないことを確かめます。錠は、付けた本人が外します。']}if(S.pas||S.ds)return[NG,'まだ開いていません','DS と PAS を開いた後に付けます。'];S.lock=1;return[OK,'誤って入れられない状態になりました','停電作業の事故には、他の人が知らずに入れて起きるものがあります。法令は、施錠、禁止の表示、監視人のどれかを求めています。ここでは施錠と表示の両方をします。']}},
test:{n:()=>'検電する',f(){if(S.pas)return[NG,'検電器が鳴りました',S.ds?'箱の中の高圧部に電圧があります。':'DS の電源側に 6,600 V があります。DS を開いただけでは、箱の入口は止まっていません。'];if(!S.lock)return[NG,'先に施錠します','施錠しないまま検電や接地に入ると、誰かが入れたときに、充電部のそばにいることになります。'];if(S.dis){S.re=1;return[OK,'もう一度、電圧がないことを確かめました','放電が済んだことを、検電で確かめてから短絡接地へ進みます。この練習では1回にまとめていますが、実際は、作業する場所の3相すべてで確かめます。']}S.test=1;return[OK,'電源からの電圧は来ていません','ただし、ケーブルとコンデンサの電荷は、まだ残っているおそれがあります。検電器は、使う前と後に、正常に鳴ることを確かめます。鳴らない原因が故障かもしれないためです。']}},
dis:{n:()=>'残った電荷を放電',f(){if(!S.test)return[NG,'先に検電します','電圧が来ていないことを確かめる前に、充電部へ近づきません。'];S.dis=1;S.re=S.qc=S.qs=0;return[OK,'放電しました','ケーブルとコンデンサは、電源を切っても電荷をためています。だから検電の後に放電が要ります。放電が済んだことは、もう一度検電して確かめます。']}},
gnd:{n:()=>S.gnd?'短絡接地を外す':'短絡接地を付ける',f(){if(S.gnd){S.gnd=0;return[OK,'器具を外しました','電路側を先に、接地側を最後に外します。外し忘れは送電時の短絡事故になるので、本数を数えます。次に作業者の退避を確かめて、札を外します。']}if(S.pas)return[NG,'まだ付けられません','PAS を開き、検電して放電した後に付けます。電圧があるまま付けると短絡事故になります。'];if(S.ds)return[NG,'DS が閉じています','目に見える切れ目がありません。DS を開いてから付けます。'];if(!S.lock)return[NG,'誰かが入れるかもしれません','開いた開閉器に施錠し、禁止札を付けて、検電と放電をしてから、短絡接地を付けます。'];if(!S.test||!S.dis)return[NG,'検電と放電が先です','無電圧を確かめ、残った電荷を抜いてから付けます。'];if(!S.re)return[NG,'放電の後に、もう一度検電します','放電が足りないと、電荷が残っています。電圧がないことを確かめ直してから付けます。'];S.gnd=S.done=1;return[OK,'受電点側の短絡接地まで終わりました','接地側を先に、電路側を後に付けます。付けたのは DS の電源側なので、PAS の誤投入に備えられます。DS より先は、この接地につながっていないので、そこで作業するなら、その場所でも検電・放電・短絡接地が要ります。発電機などによる低圧側からの逆充電には備えられないので、接地する箇所は、作業する場所に合わせて手順書で決めます。続けて復電にも挑戦できます。']}}};
/* ---------- 事故 ---------- */
const CH={mccb:'MCCB',pf:'LBS の PF（溶断）',vcb:'VCB',pas:'PAS',sub:'配電用変電所の遮断器',no:'構内では何も開かない'};
const F=[
{q:'動力の低圧回路（MCCB の先）で短絡しました。最初に開くのはどれですか？',a:'mccb',s:'mccb',v:'lv',at:[2.62,.5,.2],set:{m3:0},x:'MCCB が自分で検出して切ります。停電するのは、その回路だけで済みます。（図では動力の MCCB をまとめて開いて描いています）',c:'検出・判断・遮断を1台でこなします'},
{q:'コンデンサ回路の、LBS と SR の間で短絡しました。最初に開くのはどれですか？',a:'pf',s:'lbs',v:'sc',at:[-.82,1.12,.02],set:{lbs:0},x:'白い筒の限流ヒューズが溶けて切ります。VCB より先に切れるように選ぶので、変圧器は動き続けます。LBS 本体は短絡電流を切れません。SR より先の短絡は、SR が電流を抑えるので、ヒューズがすぐ切れるとは限りません。',c:'PF の溶断に連動して、LBS が開く方式があります'},
{q:'高圧母線で短絡しました。最初に開くのはどれですか？',a:'vcb',s:'vcb',v:'rx',at:[-1.25,2.12,-.36],set:{vcb:0},x:'CT が電流を拾い、OCR が判断し、VCB が切ります。建物は全停電します。変電所の遮断器より先に切れるように設定するので、近所は停電しません。',c:'CT → OCR → VCB'},
{q:'構内の高圧ケーブルが地絡しました。最初に開くのはどれですか？',a:'pas',s:'pas',v:'pole',at:[-4.6,.9,.12],set:{pas:0},x:'ZCT の零相電流と ZPD の零相電圧から、DGR が「構内側」と判断し、PAS を開きます。地絡電流は短絡電流よりずっと小さいので、PAS で切れます。VCB は故障点より下流なので、開いても止まりません。',c:'ZCT ＋ ZPD → DGR → PAS'},
{q:'近所の別の工場で地絡しました。自分の構内ではどうなりますか？',a:'no',s:'dgr',v:'pole',at:[-5.55,4.97,-.05],set:{},x:'DGR は向きを見て「構外」と判断し、PAS を開かせません。向きを見ない GR だと、自分のケーブルの充電電流で誤って開くことがあります（もらい事故）。配電線側の保護で停電することはあります。',c:'方向を見る理由がこれです'},
{q:'VCT で短絡しました（VCB より電源側）。最初に開くのはどれですか？',a:'sub',s:'vct',v:'in',at:[-2.98,1.46,.17],set:{pas:0},x:'故障点が VCB と CT より電源側なので、OCR は電流を拾えません。PAS は短絡電流を切れず、待ちます。結局、変電所の遮断器が切り、近所も停電します。停電中に PAS が開いて故障点を切り離すので、配電線は送電を再開できます。',c:'波及事故です。入口の機器の点検が大切な理由です'}];
/* ---------- 画面 ---------- */
const P=$('#panel');
function dev(id){const d=D[id];return`<h2>${d.n}　${d.j}</h2><div class="en">${d.e}</div><p>${d.r}</p><dl><dt>見分け方</dt><dd>${d.l}</dd></dl><div class="trap"><b>つまずきやすい点</b><br>${d.t}</div>`}
function panel(){
 if(mode=='look'){P.innerHTML=sel?dev(sel):`<h2>${F2?'上から下へ':'左から右へ'}、電気の順に並びます</h2><p>電柱で受け、<b>計る → 守る → 分ける → 下げる → 配る</b>の順に進みます。機器をタップするか、上のボタンで盤を選んでください。${F2?'':'3D はドラッグで回ります。'}</p>`;return}
 if(mode=='op'){P.innerHTML=`<h2>順番を考えて操作する</h2><p>${S.gnd?'次は復電です。作業が終わったら、何から始めますか？':S.m3?'受電点を停電させ、短絡接地を付けるところまで進めてください。':'次の一手を選んでください。赤い線が、まだ生きている所です。黄色と灰色の線にも、作業する場所の検電・放電・短絡接地が済むまで触りません。'}</p>${note?`<div class="say ${note[0]}"><b>${note[1]}</b><br>${note[2]}</div>`:'<div class="say">間違えても大丈夫です。なぜ危ないかが出ます。</div>'}<div class="btns">${['test','vcb','pas','gnd','mccb','lock','dis','ds'].map(k=>`<button data-op="${k}">${OPS[k].n()}</button>`).join('')}<button data-op="reset">最初に戻す</button></div>`;return}
 if(mode=='fault'){const f=F[fq];P.innerHTML=`<h2>${f.q}</h2><p class="en">${fq+1} / ${F.length} 問。故障点は${F2?'図の「！」の印':' 3D の赤い球'}です。</p>${fdone?`<div class="say ${fdone==f.a?OK:NG}"><b>${fdone==f.a?'正解':'正解は「'+CH[f.a]+'」'}</b><br>${f.x}<br><span class="en">${f.c}</span></div><button data-nx="1">${fq<F.length-1?'次の事故へ':'最初の事故へ'}</button>`:''}<div class="btns">${Object.keys(CH).map(k=>`<button data-an="${k}" ${fdone?'disabled':''} class="${fdone?(k==f.a?'good':k==fdone?'bad':''):''}">${CH[k]}</button>`).join('')}</div>`;return}
 if(qz.i>=qz.o.length){P.innerHTML=`<h2>${qz.o.length} 問中 ${qz.ok} 問、1回で正解</h2>${qz.miss.length?`<p>見直す機器を押すと、場所と説明が出ます。</p><div class="btns">${qz.miss.map(k=>`<button data-go="${k}">${D[k].n}　${D[k].j}</button>`).join('')}</div>`:'<p>全部、役割から場所を言えました。次は「事故でどれが開く」へ進みます。</p>'}<button data-qz="1">もう一度</button>`;return}
 const d=D[qz.o[qz.i]];P.innerHTML=`<h2 style="font-size:19px">${d.r}</h2><p class="en">${qz.i+1} / ${qz.o.length} 問。この役目の機器を、${F2?'図の中でタップしてください。名前は隠してあります。図記号と、つながり方から探します。<span class="nar">図は上下に動かせます。</span>':'3D の中でタップしてください。'}</p>${qz.msg?`<div class="say ${qz.msg[0]}"><b>${qz.msg[1]}</b><br>${qz.msg[2]}</div>`:''}${qz.done?'<button data-qn="1">次へ</button>':'<button data-qh="1">答えを見る</button>'}`;
}
function newQuiz(){const a=['vct','ds','vcb','la','ct','vt','lbs','sr','sc','pc3','t1','mccb','pas','ocr'];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}qz={o:a.slice(0,8),i:0,ok:0,miss:[],tried:0,done:0,msg:null}}
const asking=()=>mode=='quiz'&&qz.i<qz.o.length;
function all(byView){panel();drawSld();document.querySelectorAll('#tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.m==mode));document.querySelectorAll('#views button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==view));$('#sldbox').hidden=asking()||!!F2;$('#door').textContent=doorsOpen?'扉を閉める':'扉を開ける';G&&G.sync();aim(byView)}
function go(v){view=v;G&&G.look(V[v])}
function pick(id){
 if(asking()){if(qz.done)return;const w=qz.o[qz.i];if(id==w||(w=='pc3'&&id=='pc1')){qz.done=1;if(!qz.tried)qz.ok++;sel=w;qz.msg=[OK,`正解：${D[w].n}（${D[w].j}）`,D[w].l]}else{if(!qz.tried)qz.miss.push(w);qz.tried=1;qz.msg=[NG,`それは ${D[id].n}（${D[id].j}）`,D[id].r]}all();return}
 if(mode=='op'||mode=='fault')return;
 mode='look';sel=id;if(view!=D[id].v)go(D[id].v);all()}
function setMode(m){mode=m;S=fresh();sel=null;note=null;fdone=null;if(m=='quiz')newQuiz();if(m=='fault'){fq=0;go(F[0].v)}else go('all');all()}
$('#views').innerHTML=Object.entries(V).map(([k,v])=>`<button data-v="${k}">${v.n}</button>`).join('');
$('#tabs').onclick=e=>{const b=e.target.closest('button');b&&setMode(b.dataset.m)};
$('#views').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(mode=='look')sel=null;go(b.dataset.v);all(1)};
P.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.op=='reset'){S=fresh();note=null;sel=null}
 else if(d.op){note=OPS[d.op].f();sel=D[d.op]?d.op:null;go({mccb:'lv',vcb:'rx',ds:'rx',pas:'pole',test:'rx',dis:'sc',gnd:'rx',lock:'pole'}[d.op]);const k=/^(アーク|三相短絡)/.test(note[1])?d.op:null;G&&!F2&&G.spark(k);clearTimeout(spT);sp=k;if(k)spT=setTimeout(()=>{sp=null;F2&&flat2()},1600)}
 else if(d.an){fdone=d.an;Object.assign(S,F[fq].set);sel=F[fq].s}
 else if(d.nx){fq=(fq+1)%F.length;fdone=null;sel=null;S=fresh();go(F[fq].v)}
 else if(d.qn){qz.i++;qz.done=qz.tried=0;qz.msg=null;sel=null}
 else if(d.qz){newQuiz();sel=null;go('all')}
 else if(d.qh){const w=qz.o[qz.i];if(!qz.tried)qz.miss.push(w);qz.done=1;sel=w;qz.msg=[OK,`${D[w].n}（${D[w].j}）`,D[w].l];go(D[w].v)}
 else if(d.go){mode='look';sel=d.go;go(D[sel].v)}
 all()};
$('#sld').onclick=e=>{const g=e.target.closest('[data-id]');g&&pick(g.dataset.id)};
$('#sld').onkeydown=e=>{const g=e.target.closest('[data-id]');if(g&&(e.key=='Enter'||e.key==' ')){e.preventDefault();pick(g.dataset.id)}};
$('#door').onclick=()=>{doorsOpen=!doorsOpen;all()};
/* ---------- 2D の系統図: 3D を出せない時は自動で、出せる時は釦で切り替わる ----------
   単線結線図（#sld）を 3D の場所へ移し、故障点・火花・禁止札・流れの向きを足して使う。状態 S・問題・採点は 3D と同じ物 */
const FP=[[190,530],[62,412],[126,356],[90,78],[30,12],[90,122]];
const zone=v=>{const b=Object.keys(BX).filter(k=>k!='bus'&&D[k].v==v).map(k=>BX[k]);if(!b.length)return null;const x=Math.min(...b.map(r=>r[0])),y=Math.min(...b.map(r=>r[1]));return[x,y,Math.max(...b.map(r=>r[0]+r[2]))-x,Math.max(...b.map(r=>r[1]+r[3]))-y]};
function flat2(){const l=live(),z=(mode!='fault'||view!=F[fq].v)&&view!='all'&&zone(view),Z=$('#zone');
 document.querySelectorAll('#flow path').forEach(p=>p.style.display=l[p.dataset.fl]?'':'none');
 Z.style.display=z?'':'none';if(z)['x','y','width','height'].forEach((a,i)=>Z.setAttribute(a,z[i]));
 const f=mode=='fault'&&FP[fq],s=sp&&(sp=='pas'?[90,43]:[90,165]);
 $('#mk').innerHTML=(S.lock?`<g class="ban"><rect x="1" y="34" width="62" height="19" rx="2"/>${T(32,48,'投入禁止','middle')}</g>`:'')+(f?(fq==4?`<path class="s live" d="M90 12H30"/>${T(2,34,'近所の工場')}`:'')+`<g class="pt" transform="translate(${f})"><circle class="ring" r="8"/><circle r="8"/><path d="M0-4.5V1M0 4.2V4.3"/></g>`:'')+(s?`<path class="arc" transform="translate(${s})" d="M0-22L5-7L20-10L9 2L18 15L3 9L-5 22L-7 7L-21 6L-9-3L-15-17L-3-9Z"/>`:'');
 $('#more').hidden=mode!='look';document.querySelectorAll('#more button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id==sel))}
/* 狭い画面では図が枠より長い。いま見る所が枠の外にあれば、そこまで送る。
   ブラウザの behavior:'smooth' は、途中で行き先を変えると前の送りが残ることがあるので使わない。送りは常に1つだけ動かし、人が手で送り始めたら止める */
let was='',an=0;const halt=()=>{cancelAnimationFrame(an);an=0};
['wheel','touchstart','pointerdown','keydown'].forEach(t=>$('#flat').addEventListener(t,halt,{passive:true}));
function slide(f,top){halt();if(still){f.scrollTop=top;return}const a=f.scrollTop,z=Math.max(0,Math.min(top,f.scrollHeight-f.clientHeight)),t0=performance.now();
 const step=t=>{const k=Math.max(0,Math.min(1,(t-t0)/350));f.scrollTop=a+(z-a)*k*(2-k);an=k<1?requestAnimationFrame(step):0};an=requestAnimationFrame(step)}
function aim(byView){if(!F2)return;const f=$('#flat'),at=mode+view,r=byView?zone(view):mode=='fault'&&!fdone?[0,FP[fq][1]-20,0,40]:sel&&BX[sel]||zone(view),moved=at!=was;was=at;
 if(!r){if(moved||byView)slide(f,0);return}if(asking()&&!sel&&!moved)return;
 const b=$('#sld svg').getBoundingClientRect(),k=b.width/400,y=b.top-f.getBoundingClientRect().top+f.scrollTop+r[1]*k,h=r[3]*k;
 if(an||y<f.scrollTop+4||y+h>f.scrollTop+f.clientHeight-4)slide(f,y+h/2-f.clientHeight/2)}/* 送っている途中(an)は、見えていても通り過ぎる所かもしれないので送り直す */
$('#more').innerHTML=Object.keys(D).filter(k=>!BX[k]).map(k=>`<button data-id="${k}">${D[k].n}　${D[k].j}</button>`).join('');
$('#more').onclick=e=>{const b=e.target.closest('button');b&&pick(b.dataset.id)};
function flatOn(why,auto){$('#why').textContent=why;$('#to3').hidden=!G||!!lost;if(F2)return;const a=document.activeElement;F2={auto,used:0};was='';G&&G.spark(null);
 $('#fs').append($('#sldbox h3'),$('.key'),$('#sld'));$('#stage').classList.add('f2');$('#flat').hidden=false;all();if(a.id=='to2')$('#flat').focus({preventScroll:true});else if($('#sld').contains(a))a.focus({preventScroll:true})}
function flatOff(){if(!F2)return;const a=document.activeElement;F2=null;$('#sldbox').append($('#fs h3'),$('.key'),$('#sld'));$('#stage').classList.remove('f2');$('#flat').hidden=true;go(view);all();if(a.id=='to3'||a.id=='flat')$('#to2').focus({preventScroll:true});else if($('#sld').contains(a))a.focus({preventScroll:true})}
/* 3D が使えるようになった時。自動で 2D にした人が、まだ何も押していなければ戻す。それ以外は釦だけ出す */
function back(){if(!F2)return;if(F2.auto&&!F2.used)return flatOff();$('#to3').hidden=false;$('#why').textContent='3D の用意ができました。釦で切り替わります。'}
$('#to2').onclick=()=>flatOn('2D の系統図です。3D と同じ計算で動きます。',0);$('#to3').onclick=flatOff;
['click','pointerdown','keydown','wheel'].forEach(t=>document.addEventListener(t,e=>{if(F2&&e.target.closest&&e.target.closest('#side,#flat,#tabs,#views')&&!e.target.closest('#to3'))F2.used=1},{capture:true,passive:true}));
/* ---------- 3D ---------- */
function build(){
const T3=THREE,scene=new T3.Scene(),cam=new T3.PerspectiveCamera(34,1,.05,80),st=$('#stage'),rn=new T3.WebGLRenderer({antialias:true,alpha:true});
rn.setPixelRatio(Math.min(devicePixelRatio||1,2));rn.outputEncoding=T3.sRGBEncoding;st.insertBefore(rn.domElement,$('#labs'));$('#wait').remove();
rn.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=1;flatOn('3D の表示が止まったので、2D の系統図に切り替えました。続きから進められます。',1)});rn.domElement.addEventListener('webglcontextrestored',()=>{lost=0;back()});
scene.add(new T3.HemisphereLight(0xffffff,0x9a9a8a,1.05));const sun=new T3.DirectionalLight(0xffffff,.75);sun.position.set(-3,6,8);scene.add(sun);
const mats={},M=(c,o={})=>{const k=c+JSON.stringify(o);return mats[k]||(mats[k]=new T3.MeshStandardMaterial({color:c,roughness:.6,metalness:.05,...o}))};
const add=(g,geo,m,x,y,z)=>{const o=new T3.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o};
const box=(g,m,x,y,z,w,h,d)=>add(g,new T3.BoxGeometry(w,h,d),m,x,y,z),cyl=(g,m,x,y,z,r,h,r2=r)=>add(g,new T3.CylinderGeometry(r2,r,h,20),m,x,y,z);
const IV=0xd8d3c3,GR=0x8f979b,DK=0x2b2e31,WH=0xf3f1ea,CU=0xc07a45,EG=0x2f9a4c,EB=0x1590a8,parts={},pickable=[],plates=[];
const dv=id=>{const g=new T3.Group();g.userData.id=id;scene.add(g);(parts[id]=parts[id]||[]).push(g);pickable.push(g);return g};
const ins=(g,x,y,z,h,r=.035,m=M(WH))=>{cyl(g,m,x,y+h/2,z,r*.6,h);const n=Math.max(2,Math.round(h/.05));for(let i=0;i<n;i++)cyl(g,m,x,y+(i+.5)*h/n,z,r*1.15,.014,r*.8)};
const txt=(g,s,x,y,z,w,h,fg='#1b1c1e',bg='#fff')=>{const c=document.createElement('canvas');c.width=256;c.height=Math.round(256*h/w);const k=c.getContext('2d');k.fillStyle=bg;k.fillRect(0,0,c.width,c.height);k.fillStyle=fg;k.textAlign='center';k.textBaseline='middle';let f=c.height*.7;k.font=`900 ${f}px sans-serif`;const mw=k.measureText(s).width;if(mw>236){f*=236/mw;k.font=`900 ${f}px sans-serif`}k.fillText(s,128,c.height/2);const t=new T3.CanvasTexture(c);t.encoding=T3.sRGBEncoding;const q=add(g,new T3.PlaneGeometry(w,h),new T3.MeshBasicMaterial({map:t}),x,y,z);if(/PAS|SOG|OCR|VCB|SR|SC|相|種/.test(s))plates.push(q);return q};
/* 電路 */
const secM={},dots=[],SEC=s=>secM[s]||(secM[s]=new T3.MeshStandardMaterial({color:0x777777,roughness:.5}));
const dotG=new T3.SphereGeometry(.022,10,8),dotM=new T3.MeshBasicMaterial({color:0xfff2a8});
const wire=(s,pts,r=.012,g=scene,dot=true)=>{const c=new T3.CatmullRomCurve3(pts.map(p=>new T3.Vector3(...p)),false,'catmullrom',.08);const m=new T3.Mesh(new T3.TubeGeometry(c,pts.length*8,r,8),typeof s=='string'?SEC(s):s);g.add(m);if(dot&&typeof s=='string'){const len=c.getLength(),n=Math.max(1,Math.round(len/.7));for(let i=0;i<n;i++){const o=new T3.Mesh(dotG,dotM);scene.add(o);dots.push({c,s,o,p:i/n,v:.45/len})}}return m};
const O=[-.15,0,.15];
/* 地面・箱 */
box(scene,M(0x86a193),-.6,-.17,.2,13,.02,5);box(scene,M(0xb9b7ae),0,-.09,0,6.7,.15,1.45);
const shell=new T3.MeshStandardMaterial({color:IV,roughness:.55,transparent:true});
box(scene,M(0xe4e0d3),0,1.15,-.6,6.4,2.3,.03);box(scene,M(0xbdb8a8),0,.01,0,6.4,.04,1.2);
box(scene,shell,0,2.34,0,6.6,.07,1.4);box(scene,shell,-3.2,1.15,0,.03,2.3,1.2);box(scene,shell,3.2,1.15,0,.03,2.3,1.2);
const X=[-3.2,-2.3,-1.2,-.2,1.1,2.2,3.2],part=new T3.MeshStandardMaterial({color:0xcfcaba,transparent:true,opacity:.3,depthWrite:false});
for(let i=1;i<6;i++)box(scene,part,X[i],1.15,-.02,.02,2.26,1.12);
for(const x of X)box(scene,M(IV),x,1.15,.6,.05,2.3,.04);box(scene,M(IV),0,2.27,.6,6.4,.06,.04);box(scene,M(IV),0,.05,.6,6.4,.08,.04);
const doorM=new T3.MeshStandardMaterial({color:IV,roughness:.5,transparent:true}),ventM=new T3.MeshStandardMaterial({color:0x8d897b,transparent:true}),doors=[];
for(let i=0;i<6;i++){const w=(X[i+1]-X[i]-.05)/2;[1,-1].forEach(s=>{const h=new T3.Group();h.position.set(s>0?X[i]+.025:X[i+1]-.025,0,.64);box(h,doorM,s*w/2,1.16,0,w-.01,2.12,.03);for(let k=0;k<5;k++)box(h,ventM,s*w/2,.25+k*.04,.018,w*.6,.012,.006);if(s>0)box(h,ventM,w-.05,1.15,.03,.03,.16,.03);scene.add(h);doors.push([h,s])})}
/* 電柱 */
const PX=-4.6;cyl(scene,M(0xb5b2a8),PX,2.4,-.12,.13,5.2,.1);box(scene,M(0x777d80),PX,4.75,-.05,1.3,.07,.07);
[-.5,0,.5].forEach(o=>{ins(scene,PX+o,4.79,-.05,.14,.045);wire('src',[[-7.4,4.98,-.05+o*.3],[PX+o,4.95,-.05]],.012);wire('src',[[PX+o,4.95,-.05],[PX+o*.44,4.65,.2],[PX+o*.44,4.43,.28]],.012,scene,false)});
{const g=dv('pas');box(g,M(0xb9bfc2,{metalness:.3}),PX,4.1,.28,.8,.36,.42);box(g,M(0x9aa1a5),PX,4.3,.28,.86,.04,.48);O.forEach(o=>{ins(g,PX+o*1.45,4.31,.28,.12,.035,M(0x6b7074));ins(g,PX+o*1.45,3.78,.28,.14,.035,M(0x6b7074))});txt(g,'PAS',PX-.18,4.1,.495,.26,.13);const lv=box(g,M(0xc4161f),PX+.22,4.1,.51,.05,.2,.03);G_l.pas=o=>{lv.rotation.z=o?0:1.57}}
{const g=dv('dgr');box(g,M(0xd9d9d4),PX,1.55,.12,.3,.4,.18);txt(g,'SOG',PX,1.64,.212,.2,.08);cyl(g,M(EG),PX-.06,1.48,.215,.018,.01).rotation.x=Math.PI/2;cyl(g,M(0xc4161f),PX+.06,1.48,.215,.018,.01).rotation.x=Math.PI/2;wire(M(0x55595c),[[PX+.12,1.75,.1],[PX+.17,2.6,.04],[PX+.17,3.7,.05],[PX+.3,3.95,.2]],.012,scene,false)}
{const g=dv('cable');O.forEach(o=>wire('cab',[[PX+o*1.45,3.8,.28],[PX+o*.6,3.45,.2],[PX-.19+o*.1,3.1,.06]],.016,g,false));wire(M(DK),[[PX-.19,3.12,.06],[PX-.19,2,.06],[PX-.19,.3,.06],[PX-.05,-.07,.1],[-3.4,-.07,.1],[-3,-.06,.1],[-2.95,.3,.1]],.045,g,false);wire('cab',[[PX-.19,3.1,.112],[PX-.19,.3,.112],[PX-.05,-.02,.15],[-3.4,-.02,.15]],.01,g)}
/* 引込み・計量 */
{const g=dv('ch');cyl(g,M(DK),-2.95,.33,.1,.055,.12);O.forEach(o=>wire(M(0x7a2f2a),[[-2.95,.38,.1],[-2.95+o*.5,.5,.1],[-2.95+o*.75,.72,.1]],.02,g,false))}
O.forEach(o=>wire('cab',[[-2.95+o*.75,.72,.1],[-3.08+o*.2,.95,.05+o],[-3.1,1.35,.02+o],[-3.02,1.44,.02+o]],.013));
const side=(g,x,y,z)=>{for(let i=-1;i<2;i++)cyl(g,M(WH),x+i*.03,y,z,.045,.014).rotation.z=Math.PI/2;cyl(g,M(WH),x,y,z,.025,.12).rotation.z=Math.PI/2};
{const g=dv('vct');box(g,M(0xaaa693),-2.72,.97,0,.78,.03,.7);box(g,M(0x93999b,{metalness:.2}),-2.75,1.24,.02,.38,.5,.46);box(g,M(0x868c8f),-2.75,1.52,.02,.42,.06,.5);box(g,M(0xa7adaf),-2.75,1.36,.28,.2,.2,.06);O.forEach(o=>{side(g,-2.98,1.44,.02+o);side(g,-2.52,1.44,.02+o)});txt(g,'50A',-2.75,1.1,.255,.22,.1,'#ffffff','#7d8487')}
{const g=dv('whm');box(g,M(0xeceae2),-2.75,2,.3,.24,.3,.12);box(g,M(DK),-2.75,2.06,.365,.16,.07,.01);txt(g,'12345',-2.75,2.06,.372,.14,.05,'#c8f7c0','#23262a');wire(M(0x9a9a92),[[-2.75,1.86,.3],[-2.72,1.7,.32],[-2.75,1.46,.3]],.01,g,false)}
/* 受電盤 */
const RX=-1.75;O.forEach(o=>wire('cab',[[-2.46,1.44,.02+o],[-2.4,1.6,-.1+o*.6],[-2.36,2.12,-.1+o*.6],[RX+o*1.3,2.17,-.05],[RX+o*1.3,2.05,.08]],.013));
{const g=dv('ds'),bl=[];box(g,M(0xbab6a6),RX,1.93,-.1,.66,.05,.05);O.forEach(o=>{const x=RX+o*1.3,h=new T3.Group();[2.02,1.8].forEach(y=>{cyl(g,M(WH),x,y,-.0,.032,.14).rotation.x=Math.PI/2;box(g,M(CU,{metalness:.5}),x,y,.1,.03,.05,.08)});h.position.set(x,1.8,.13);box(h,M(0xd98f55,{metalness:.5}),0,.11,0,.024,.26,.02);cyl(h,M(CU),0,.24,.03,.02,.02).rotation.x=Math.PI/2;g.add(h);bl.push(h)});G_l.ds=o=>bl.forEach(b=>b.rotation.x=o?0:1.05)}
O.forEach(o=>wire('ds2',[[RX+o*1.3,1.79,.1],[RX+o*1.3,1.6,.02],[RX+o,1.4,0]],.013));
{const g=dv('ocr');box(g,M(0xc9c4b4),RX+.02,1.57,.34,.62,.22,.02);[-.2,.02,.22].forEach((o,i)=>{box(g,M(DK),RX+o,1.57,.37,.16,.17,.05);txt(g,['OCR','OCR','A'][i],RX+o,1.6,.397,.12,.06,'#1b1c1e','#f5f3ea')})}
{const g=dv('vcb');box(g,M(0x6f7a80,{metalness:.2}),RX,1.18,.12,.56,.42,.4);box(g,M(0xdedbd0),RX,1.18,.325,.5,.36,.02);const on=txt(g,'入',RX-.13,1.24,.338,.13,.11,'#fff','#c4161f'),of=txt(g,'切',RX-.13,1.24,.339,.13,.11,'#fff','#1f7a3d');txt(g,'VCB 7.2kV',RX,1.06,.338,.34,.07);cyl(g,M(DK),RX+.12,1.25,.34,.03,.03).rotation.x=Math.PI/2;G_l.vcb=o=>{on.visible=!!o;of.visible=!o}}
O.forEach(o=>wire('bus',[[RX+o,.98,.06],[RX+o,.66,.06],[RX+o+.1,.6,-.3],[-1.28,.62,-.42+o*.3],[-1.28,2.0,-.42+o*.3],[-1.2,2.1,-.4+o*.7]],.013));
{const g=dv('ct');[-.15,.15].forEach(o=>{add(g,new T3.TorusGeometry(.055,.032,12,24),M(0x7b4a33),RX+o,.82,.06).rotation.x=Math.PI/2;box(g,M(0x7b4a33),RX+o,.82,-.03,.1,.09,.06)});box(g,M(0xbab6a6),RX,.82,-.08,.5,.04,.03)}
{const g=dv('la');[0,1,2].forEach(i=>{const x=-1.6+i*.13;ins(g,x,.2,.2,.24,.042,M(0x9b5b45));cyl(g,M(GR),x,.17,.2,.03,.06)});box(g,M(0xaaa693),-1.47,.13,.2,.42,.03,.14)}
{const g=dv('vt');[0,1].forEach(i=>{const x=-2.12+i*.2;box(g,M(0x7b4a33),x,.24,.2,.15,.24,.2);[-.04,.04].forEach(q=>cyl(g,M(WH),x+q,.42,.2,.016,.12))});box(g,M(0xaaa693),-2.02,.1,.2,.42,.03,.28)}
[[0,-2.16],[1,-2.08],[1,-1.96],[2,-1.88]].forEach(([i,x])=>wire('ds2',[[RX+O[i]*1.3,1.62,.02],[-2.23+i*.03,1.55,-.2],[-2.23+i*.03,.72,-.1],[x,.6+i*.03,.2],[x,.48,.2]],.007,scene,false));
O.forEach((o,i)=>wire('ds2',[[RX+o*1.3,1.62,.02],[-1.36+i*.02,1.55,-.2],[-1.36+i*.02,.68,-.05],[-1.6+i*.13,.58,.2],[-1.6+i*.13,.44,.2]],.009,scene,false));
/* 母線 */
{const g=dv('bus');O.forEach(o=>wire('bus',[[-1.2,2.1,-.4+o*.7],[0,2.1,-.4+o*.7],[1.95,2.1,-.4+o*.7]],.017,g));[-1.0,.95,1.95].forEach(x=>box(g,M(WH),x,2.15,-.4,.03,.05,.32))}
/* コンデンサ盤 */
const CX=-.7;O.forEach(o=>wire('bus',[[CX+o*1.5,2.1,-.4+o*.7],[CX+o*1.5,2.08,-.1],[CX+o*1.5,1.94,.05]],.012,scene,false));
{const g=dv('lbs'),bl=[];box(g,M(0xbab6a6),CX,1.92,-.09,.78,.05,.06);box(g,M(0xbab6a6),CX,1.42,-.09,.78,.05,.06);O.forEach(o=>{const x=CX+o*1.5,h=new T3.Group();h.position.set(x,1.45,.1);cyl(h,M(WH),0,.21,0,.036,.34);[.03,.4].forEach(y=>cyl(h,M(GR),0,y,0,.038,.04));[.18,.26].forEach(y=>cyl(h,M(0xc4161f),0,y,0,.0372,.03));g.add(h);bl.push(h);[1.92,1.45].forEach(y=>cyl(g,M(WH),x,y,0,.03,.14).rotation.x=Math.PI/2);box(g,M(CU),x,1.89,.08,.03,.08,.04)});[-.335,-.112,.112,.335].forEach(o=>box(g,M(0xe0a91c,{transparent:true,opacity:.75}),CX+o,1.68,.08,.012,.62,.3));G_l.lbs=o=>bl.forEach(b=>b.rotation.x=o?0:.6)}
O.forEach(o=>wire('scl',[[CX+o*1.5,1.44,.08],[CX+o*1.5,1.2,.05],[-.97+o*.6,1.02,-.08],[-.97+o*.6,.84,-.08]],.012));
{const g=dv('sr');box(g,M(0x9aa1a4),-.97,.4,0,.32,.56,.42);for(let i=0;i<6;i++)box(g,M(0x868d90),-1.1+i*.052,.4,.22,.012,.48,.03);O.forEach(o=>{ins(g,-.97+o*.6,.68,-.08,.14,.026);ins(g,-.97+o*.6,.68,.1,.1,.026)});txt(g,'SR',-.97,.5,.238,.14,.08)}
O.forEach(o=>wire('scl',[[-.97+o*.6,.78,.1],[-.97+o*.6,.92,.14],[-.45+o*.85,.96,.1],[-.45+o*.85,.84,.02]],.011));
{const g=dv('sc');box(g,M(0xcbc8bb),-.45,.36,.02,.4,.48,.2);O.forEach(o=>{ins(g,-.45+o*.85,.6,.02,.16,.036);cyl(g,M(0xa3201f),-.45+o*.85,.79,.02,.034,.07,.016)});txt(g,'SC',-.45,.46,.123,.14,.08)}
/* 変圧器 */
const eg=dv('earth');
const tr=(id,pid,cx,w,h,d,n,hv,nm)=>{const pg=dv(pid),bl=[],xs=n==3?O.map(o=>cx+o*1.6):[cx-.15,cx+.15];
 box(pg,M(0xbab6a6),cx,1.86,-.08,.8,.05,.05);
 xs.forEach((x,i)=>{const hx=cx+(n==3?O[i]*1.7:(i?.14:-.14));
  wire('bus',[[x,2.1,-.4+O[i]*.7],[x,2.08,-.1],[x,2.0,.02]],.012,scene,false);
  cyl(pg,M(WH),x,1.88,.02,.055,.26,.05);for(let k=0;k<3;k++)cyl(pg,M(WH),x,1.93+k*.03,.02,.066,.012);
  const c=new T3.Group();c.position.set(x,1.74,.02);cyl(c,M(0x3b3f43),0,0,0,.05,.05);cyl(c,M(0xb98c52),0,.07,0,.018,.12);pg.add(c);bl.push(c);
  wire(hv,[[x,1.8,-.03],[x,1.55,-.12],[hx,1.3,-.14],[hx,h+.24,-.14]],.012)});
 G_l[pid]=o=>bl.forEach(c=>{c.position.y=o?1.74:1.56});
 const g=dv(id),c=M(0x8b9396,{metalness:.15});box(g,c,cx,h/2+.08,0,w*.8,h,d*.72);box(g,M(0x7b8386),cx,h+.09,0,w*.86,.04,d*.8);const k=Math.round(w*.76/.045);for(let i=0;i<k;i++)[1,-1].forEach(s=>box(g,M(0x9aa2a5),cx-w*.38+(i+.5)*w*.76/k,h/2+.08,s*d*.43,.014,h*.78,d*.16));
 xs.forEach((x,i)=>ins(g,cx+(n==3?O[i]*1.7:(i?.14:-.14)),h+.11,-.14,.16,.036));for(let i=0;i<3;i++)cyl(g,M(WH),cx+(i-1)*.15,h+.15,.14,.026,.08);
 box(g,M(0xaaa693),cx,.05,0,w*.9,.06,.3);txt(g,nm,cx,h*.72+.08,d*.52,w*.62,.1);
 wire(M(EB),[[cx,h+.17,.17],[cx-w*.47,h+.13,.3],[cx-w*.47,.14,.42],[cx-w*.44,.1,.55],[.77,.1,.55]],.011,eg,false);wire(M(EG),[[cx+w*.36,.16,.3],[cx+w*.36,.07,.47]],.011,eg,false);
 return h+.19};
const y3=tr('t3','pc3',.45,1.05,.78,.72,3,'h3','三相 6600/210 V'),y1=tr('t1','pc1',1.65,.85,.66,.64,2,'h1','単相 6600/210-105 V');
const LB3=[1.70,1.725,1.75],LB1=[1.155,1.18,1.205];
for(let i=0;i<3;i++){const z=(i-1)*.15;wire('l3',[[.45+z,y3,.14],[.45+z,1.29+i*.04,.2],[1,1.29+i*.04,.36],[2.28,1.29+i*.04,.36],[2.31,1.5,.22],[2.34,LB3[i],.08],[3.04,LB3[i],.08]],.011);
 wire('l1',[[1.65+z,y1,.14],[1.65+z,1.06+i*.035,.2],[2.1,1.06+i*.035,.3],[2.3,1.1+i*.03,.14],[2.34,LB1[i],.08],[3.04,LB1[i],.08]],.011)}
/* 低圧盤 */
box(scene,M(0xcfcaba),2.72,1.2,.03,.84,1.7,.03);
{const g=dv('met');[-.18,.18].forEach((o,i)=>{box(g,M(DK),2.7+o,1.93,.07,.22,.2,.05);txt(g,i?'A':'V',2.7+o,1.94,.098,.18,.14,'#1b1c1e','#faf8ef')})}
{const g=dv('mccb'),hs=[];[1.52,.98].forEach((y,r)=>[-.25,0,.25].forEach(o=>{box(g,M(0x34383c),2.7+o,y,.11,.17,.3,.12);box(g,M(0xe8e5da),2.7+o,y+.09,.173,.13,.07,.006);hs.push([box(g,M(0xf0efe9),2.7+o,y-.02,.19,.05,.06,.05),r,y]);
 [0,1,2].forEach(i=>{const q=2.7+o+(i-1)*.045;wire(r?'l1':'l3',[[q,(r?LB1:LB3)[i],.08],[q,y+.17,.1],[q,y+.14,.11]],.007,scene,false);
  if(r)wire('o1',[[q,y-.14,.11],[q,y-.24,.12],[2.7+o+(i-1)*.02,.7,.1],[2.7+o*.8+(i-1)*.02,.05,.05]],.008,scene,i==1);
  else wire('o3',[[q,y-.14,.11],[q,y-.19,.13],[2.825+o+(i-1)*.02,y-.26,.2],[2.825+o+(i-1)*.02,.72,.2],[2.8+o*.8+(i-1)*.02,.05,.12]],.008,scene,i==1)})}));
 txt(g,'動力 200 V',2.7,1.795,.05,.4,.055);txt(g,'電灯 100/200 V',2.7,1.262,.23,.42,.05);const f=()=>hs.forEach(([h,r,y])=>h.position.y=y+((r?S.m1:S.m3)?.01:-.07));G_l.m3=f;G_l.m1=f}
box(scene,M(DK),2.74,.035,.08,.76,.012,.2);
/* 接地: A 種と B 種を分ける */
[[1.65,'A種',EG],[.77,'B種',EB]].forEach(([x,s,c])=>{box(eg,M(CU,{metalness:.4}),x,.1,.55,.34,.045,.02);txt(eg,s,x,.17,.555,.15,.07);wire(M(c),[[x,.1,.56],[x,.02,.66],[x,-.16,.76]],.012,eg,false)});
[[[-2.56,1.0,.2],[-2.38,.95,.4],[-2.38,.07,.47],[.2,.07,.47],[2.0,.07,.47]],[[1.65,.07,.47],[1.65,.1,.55]],[[-1.47,.13,.2],[-1.47,.07,.47]],[[-1.48,1.0,.25],[-1.26,.95,.42],[-1.26,.07,.47]],[[-.97,.15,.21],[-.97,.07,.47]],[[-.45,.15,.12],[-.45,.07,.47]]].forEach(p=>wire(M(EG),p,.011,eg,false));
/* 短絡接地・故障点・火花 */
const tag=new T3.Group();scene.add(tag);box(tag,M(0xc4161f),PX,1.14,.2,.36,.2,.01);txt(tag,'投入禁止',PX,1.14,.207,.33,.17,'#fff','#c4161f');const gnd=new T3.Group();scene.add(gnd);O.forEach(o=>{wire(M(EG),[[RX+o*1.3,2.08,.14],[RX+o*1.3+.03,1.95,.3],[RX+.38,1.75,.44]],.014,gnd,false);box(gnd,M(0xe0a91c),RX+o*1.3,2.08,.13,.05,.05,.05)});wire(M(EG),[[RX+.38,1.75,.44],[-1.27,1.2,.5],[-1.27,.1,.48]],.016,gnd,false);
const glow=(geo,c)=>{const m=new T3.Mesh(geo,new T3.MeshBasicMaterial({color:c,transparent:true,opacity:.85,depthTest:false}));m.renderOrder=9;m.visible=false;scene.add(m);return m};
const ball=glow(new T3.SphereGeometry(.075,20,14),0xe0101c),arc=glow(new T3.OctahedronGeometry(.13,0),0xfff6b0);let arcT=0;
const hl=new T3.Box3Helper(new T3.Box3(),0xd0101c);hl.material.depthTest=false;hl.renderOrder=8;hl.visible=false;scene.add(hl);
const boxOf=id=>{const b=new T3.Box3();parts[id].forEach(g=>b.expandByObject(g));return b};
/* 名札 */
const labs=$('#labs'),LB={},mk=(k,t,p)=>{const b=document.createElement('b');b.textContent=t;labs.append(b);LB[k]={b,p,w:b.offsetWidth}};
const seen=new Set(Object.values(secM));scene.traverse(o=>{const m=o.material;if(m&&m.color&&!m.map&&!seen.has(m)){seen.add(m);m.color.convertSRGBToLinear()}});
scene.updateMatrixWorld(true);
const at={earth:[1.0,.2,.57],bus:[-1.28,2.16,-.2],cable:[PX-.19,2.5,.1],pas:[PX,4.35,.5],vct:[-2.75,1.25,.3],lbs:[CX,1.36,.2],pc3:[.45,1.7,.1],pc1:[1.65,1.7,.1],ds:[RX,1.74,.2],met:[2.7,2.09,.1],mccb:[2.7,.9,.2],whm:[-2.75,1.87,.37],vt:[-2.02,.24,.31],la:[-1.47,.3,.3],t3:[.45,.25,.4],t1:[1.65,.25,.4],sr:[-.97,.25,.24],sc:[-.45,.25,.13],vcb:[RX,1.14,.34]};
for(const id in D){const b=boxOf(id),c=b.getCenter(new T3.Vector3());mk(id,D[id].n,at[id]?new T3.Vector3(...at[id]):new T3.Vector3(c.x,c.y,b.max.z))}
for(const v in V)if(v!='all'&&v!='pole')mk('v_'+v,V[v].n,new T3.Vector3(V[v].t[0],2.52,.5));
/* カメラ */
const cur={x:0,y:1.6,z:0,d:12,az:.5,el:.2};let tgt={...cur},W=1,H=1;
const look=v=>{const vf=cam.fov*Math.PI/360,hf=Math.atan(Math.tan(vf)*W/H);tgt={x:v.t[0],y:v.t[1],z:v.t[2],d:Math.max(v.w/2/Math.tan(hf),v.h/2/Math.tan(vf))+.6,az:v.az,el:v.el};if(still)Object.assign(cur,tgt)};
const size=()=>{W=st.clientWidth;H=st.clientHeight;rn.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();look(V[view])};
const zoom=k=>{tgt.d=Math.min(22,Math.max(1.2,tgt.d*k))};$('#zin').onclick=()=>zoom(.8);$('#zout').onclick=()=>zoom(1.25);
const el=rn.domElement;let dn=null,mv=0;
el.onpointerdown=e=>{dn=[e.clientX,e.clientY];mv=0;el.setPointerCapture(e.pointerId)};
el.onpointermove=e=>{if(!dn)return;const dx=e.clientX-dn[0],dy=e.clientY-dn[1];mv+=Math.abs(dx)+Math.abs(dy);dn=[e.clientX,e.clientY];if(mv>6){tgt.az=Math.max(-1.35,Math.min(1.35,tgt.az-dx*.006));if(e.pointerType=='mouse')tgt.el=Math.max(-.02,Math.min(1.1,tgt.el+dy*.005))}};
el.onpointercancel=()=>dn=null;
el.onpointerup=e=>{if(!dn)return;dn=null;if(mv>6)return;const r=el.getBoundingClientRect(),rc=new T3.Raycaster();rc.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2},cam);
 if(!doorsOpen&&rc.intersectObjects(doors.map(d=>d[0]),true).length){doorsOpen=true;all();return}
 const h=rc.intersectObjects(pickable,true);let id=null;if(h.length){let o=h[0].object;while(o&&!o.userData.id)o=o.parent;id=o.userData.id}
 if(!h.length||/^(earth|cable|bus)$/.test(id)){let best=h.length?h[0].distance:1e9;const q=new T3.Vector3();for(const k in parts)if(!/^(earth|cable|bus)$/.test(k)&&rc.ray.intersectBox(boxOf(k).expandByScalar(.03),q)){const d=q.distanceTo(rc.ray.origin);if(d<best){best=d;id=k}}}
 if(id)pick(id)};
el.addEventListener('wheel',e=>{if(e.ctrlKey){e.preventDefault();zoom(e.deltaY>0?1.1:.9)}},{passive:false});
let da=1.9,t0=0;const v3=new T3.Vector3();
const sync=()=>{const l=live(),c=chg();plates.forEach(p=>p.visible=!asking());for(const s in secM){secM[s].color.set(l[s]?0xe04a10:c[s]?0xe0b000:0x6d7276).convertSRGBToLinear();secM[s].emissive.set(l[s]?0x5a1500:0)}dots.forEach(d=>d.on=!!l[d.s]);for(const k in G_l)G_l[k](S[k]);gnd.visible=!!S.gnd;tag.visible=!!S.lock;ball.visible=mode=='fault';if(ball.visible)ball.position.set(...F[fq].at);hl.visible=!!sel;if(sel)hl.box.copy(boxOf(sel)).expandByScalar(.02)};
function labels(){const put=[],order=Object.keys(LB).sort((a,b)=>(b==sel)-(a==sel));for(const k of order){const o=LB[k],isV=k.startsWith('v_');
 let show=isV?view=='all':view=='all'?(k=='pas'||k=='dgr'):D[k].v==view||((view=='t3'||view=='t1')&&k=='earth');
 if(asking())show=isV&&view=='all'||(k==sel&&!!qz.done);else if(k==sel)show=true;
 if(!doorsOpen&&!isV&&D[k].v!='pole')show=false;
 if(show){v3.copy(o.p).project(cam);const w=o.w;let x=(v3.x+1)/2*W-w/2,y=(1-v3.y)/2*H-11;if(x<-w||x>W||y<-12||y>H)show=false;else{x=Math.max(4,Math.min(W-w-4,x));y=Math.max(4,y);for(let i=0;i<6;i++){const c=put.find(p=>x<p[0]+p[2]+3&&x+w+3>p[0]&&Math.abs(y-p[1])<23);if(!c)break;y=c[1]+(isV?-24:24)}put.push([x,y,w]);o.b.style.transform=`translate(${x}px,${y}px)`}}
 o.b.hidden=!show;o.b.classList.toggle('on',k==sel)}}
function frame(t){requestAnimationFrame(frame);if(F2){t0=t;return}const dt=Math.min(.05,(t-t0)/1000||0);t0=t;const k=still?1:1-Math.exp(-dt*5);for(const i in cur)cur[i]+=(tgt[i]-cur[i])*k;da+=((doorsOpen?1.9:0)-da)*k;doors.forEach(([h,s])=>h.rotation.y=-s*da);const q=da/1.9;doorM.opacity=ventM.opacity=1-q*.9;shell.opacity=1-q*.75;doorM.depthWrite=ventM.depthWrite=shell.depthWrite=q<.3;
 cam.position.set(cur.x+cur.d*Math.sin(cur.az)*Math.cos(cur.el),cur.y+cur.d*Math.sin(cur.el),cur.z+cur.d*Math.cos(cur.az)*Math.cos(cur.el));cam.lookAt(cur.x,cur.y,cur.z);
 dots.forEach(d=>{d.o.visible=d.on&&!still;if(d.o.visible){d.p=(d.p+d.v*dt)%1;d.c.getPointAt(d.p,d.o.position);d.o.position.z+=.008}});
 if(arcT>0){arcT-=dt;arc.visible=arcT>0;arc.rotation.set(t*.02,t*.03,0);arc.scale.setScalar(still?1:.7+Math.random()*.8)}
 rn.render(scene,cam);labels()}
new ResizeObserver(size).observe(st);size();Object.assign(cur,tgt);requestAnimationFrame(frame);
G={look,sync,spark(k){if(!k){arcT=0;arc.visible=false;return}arc.position.set(...(k=='pas'?[PX,4.1,.5]:[RX,2,.2]));arcT=1.6;arc.visible=true},
 where(id){const p=boxOf(id).getCenter(v3).clone().project(cam);return[(p.x+1)/2*W,(1-p.y)/2*H]}};window.cubicle3d=G;
}
setMode('look');
{const same='操作と採点は同じです。',dead=(e,why)=>{console.error(e);G=null;document.querySelectorAll('#stage>canvas').forEach(c=>c.remove());flatOn(why+same,0)};
let gl=null;try{const c=document.createElement('canvas');gl=c.getContext('webgl2')||c.getContext('webgl');const x=gl&&gl.getExtension('WEBGL_lose_context');x&&x.loseContext()}catch(e){}
if(!gl)flatOn('この端末では 3D を表示できないので、2D の図に切り替えました。'+same,0);
else{const s=document.createElement('script'),w=setTimeout(()=>{if(!F2)flatOn('3D の読み込みに時間がかかっています。それまで 2D の系統図で進められます。',1)},8000);
s.src='three-r128.min.js';
s.onerror=e=>{clearTimeout(w);dead(e,'3D の部品を読み込めないので、2D の系統図に切り替えました。')};
s.onload=()=>{clearTimeout(w);try{build();all()}catch(e){return dead(e,'この端末では 3D を表示できないので、2D の系統図に切り替えました。')}['#door','#zin','#zout'].forEach(k=>$(k).hidden=false);back()};
document.head.append(s)}}
}
