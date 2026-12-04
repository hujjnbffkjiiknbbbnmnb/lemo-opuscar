/* Demo di Drivedar per Autoscuola Valenti: finti allievi, istruttori, guide, post e chat.
   Si rigenera ogni giorno rispetto alla data di oggi, così sembra sempre un'autoscuola viva.
   I nomi sono inventati: non sono persone vere. */
function demoEnsure(KEY,who){
  const pad=n=>String(n).padStart(2,"0"),iso=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
  const T0=new Date();const todayS=iso(T0);
  try{const old=JSON.parse(localStorage.getItem(KEY)||"null");if(old&&old.demoDay===todayS&&old.demoWho===who)return}catch(e){}
  let sd=20261203;const rnd=()=>{sd|=0;sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const pick=a=>a[Math.floor(rnd()*a.length)],R=(a,b)=>a+Math.floor(rnd()*(b-a+1));
  const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const now=Date.now(),DAY=864e5;
  let n=0;const id=p=>p+(++n).toString(36)+Math.floor(rnd()*1e6).toString(36);
  const F=["Luca","Sara","Giulia","Marco","Francesca","Alessandro","Chiara","Davide","Martina","Simone","Elena","Gabriele","Giorgia","Federico","Alice","Matteo","Sofia","Andrea","Aurora","Salvatore","Beatrice","Vincenzo","Ludovica","Antonio","Noemi","Giuseppe","Federica","Emanuele","Rosa","Riccardo","Valentina","Fabio","Ilaria","Claudio","Marta","Domenico","Serena","Nicola","Veronica","Pietro","Angela","Leonardo","Carlotta","Mattia","Roberta","Danilo","Silvia","Giovanni","Asia","Christian"];
  const L=["Bianchi","Verdi","Russo","Ferrari","Esposito","Romano","Colombo","Ricci","Marino","Greco","Bruno","Gallo","Conti","De Luca","Mancini","Costa","Giordano","Rizzo","Lombardo","Moretti","Barbieri","Fontana","Santoro","Mariani","Rinaldi","Caruso","Ferrara","Galli","Martini","Leone","Longo","Gentile","Martinelli","Vitale","Lombardi","Serra","Coppola","De Santis","D'Angelo","Marchetti","Parisi","Villa","Conte","Ferraro","Fabbri","Bianco","Marras","Sanna","Pace","Amato"];
  const usedLogin=new Set();const login=()=>{let s;do{s="3"+R(30,49)+String(R(1000000,9999999))}while(usedLogin.has(s));usedLogin.add(s);return s};
  const mk=(role,first,last,extra)=>{const l=login();return Object.assign({id:id("u"),role,first,last,login:l,phone:l,pw:"123456",lic:"B",age:"18+",parent:false,step:0,light:null,photo:"",priv:{showStep:true,showSchool:true},created:now-R(20,400)*DAY},extra||{})};
  const users=[];
  const gia=mk("titolare","Giacomo","Valenti");gia.login="3331112222";gia.phone="3331112222";users.push(gia);
  const ros=mk("segreteria","Rosalinda","");users.push(ros);
  const ist=[mk("istruttore","Paolo","Neri"),mk("istruttore","Marco","Gentile"),mk("istruttore","Salvatore","Lombardo"),mk("istruttore","Antonella","Greco")];ist.forEach(u=>users.push(u));
  const teo=mk("insegnante","Maria","Rizzo");users.push(teo);
  const school={id:id("s"),owner:gia.id,name:"Autoscuola Valenti",city:"Marsala",phone:"3276943462",addr:"",lic:["AM","A","B","C","D","CQC"],verified:true,bio:"Autoscuola a Marsala. Patenti AM, A, B, C, D e CQC.",hours:"Lun–Gio · 17:00–20:00",logo:"",cover:"",created:now-900*DAY,policy:{hours:24,late:"pagata"},price:35,verify:{status:"ok",code:"",link:"",ts:now-800*DAY,seen:1},regime:"8"};
  /* allievi */
  const stepPlan=[[0,6],[1,5],[2,16],[3,12],[4,10],[5,30],[6,10],[7,11]];
  const students=[];const fl=shuffle(F),ll=shuffle(L);let k=0;
  const hero=mk("allievo","Luca","Bianchi",{login:"3339998888",phone:"3339998888",step:5,light:"y",lic:"B",frIss:iso(new Date(now-130*DAY)),frTries:0});students.push(hero);
  const sara=mk("allievo","Sara","Verdi",{login:"sara@x.it",phone:"",step:6,light:"g",lic:"B",frIss:iso(new Date(now-210*DAY)),frTries:1});students.push(sara);
  stepPlan.forEach(([st,c])=>{for(let i=0;i<c;i++){
    if(students.length>=100)break;
    const lic=st>=1&&rnd()<.2?pick(["A","A","AM","C"]):"B";
    const u=mk("allievo",fl[k%fl.length],ll[(k*7+3)%ll.length],{step:st,lic});k++;
    if(st>=4){u.frIss=iso(new Date(now-R(20,330)*DAY));u.frTries=st>=6?R(0,2):0}
    if(st>=5)u.light=pick(["r","y","y","g","g",null]);
    if(st===6)u.light=pick(["y","g","g"]);
    if(st===7)u.light="g";
    students.push(u)}});
  while(students.length<100){const u=mk("allievo",pick(F),pick(L),{step:2});students.push(u)}
  students.forEach(u=>users.push(u));
  /* un paio di foglio rosa in scadenza, per far vedere gli avvisi */
  students.filter(u=>u.step===5&&u.id!==hero.id).slice(0,2).forEach((u,i)=>{u.frIss=iso(new Date(now-(345+i*8)*DAY));u.light="r"});
  const guest=mk("ospite","Mario","Russo",{login:"mario@x.it",phone:""});users.push(guest);
  /* iscrizioni */
  const members=users.filter(u=>u.role!=="ospite").map(u=>({id:id("m"),user:u.id,school:school.id,status:"ok",ts:u.created}));
  ["Giada Fiore","Yuri Sala","Irene Monti"].forEach((nm,i)=>{const [a,b]=nm.split(" ");const u=mk("allievo",a,b,{step:0});users.push(u);members.push({id:id("m"),user:u.id,school:school.id,status:"pending",ts:now-(i+1)*3600e3})});
  /* guide: solo lun–gio, 17:00–20:00 (gli orari veri della scuola) */
  const lessons=[];const busy=new Set();const slots=["17:00","18:00","19:00"];
  const dayOk=d=>{const w=d.getDay();return w>=1&&w<=4};
  const MODS=["extra","autostrada","notte","extra","autostrada","notte"];
  const freeSlot=(d,ins)=>{for(const t of shuffle(slots)){const key=iso(d)+t+ins.id;if(!busy.has(key)){busy.add(key);return t}}return null};
  const addL=(st,d,status,extra)=>{const ins=pick(ist);const t=freeSlot(d,ins);if(!t)return null;
    const l=Object.assign({id:id("l"),school:school.id,student:st.id,instructor:ins.id,type:"guida",lic:st.lic,date:iso(d),time:t,dur:60,status,paid:status==="fatta"?rnd()<.93:false,created:now-30*DAY,by:gia.id,place:""},extra||{});lessons.push(l);return l};
  students.filter(u=>u.step>=5&&u.lic!=="AM").forEach(u=>{
    const done=u.id===hero.id?4:u.step===5?R(1,7):R(8,12);
    const days=[];for(let b=1;b<=70&&days.length<done*3;b++){const d=new Date(now-b*DAY);if(dayOk(d))days.push(d)}
    const take=shuffle(days).slice(0,done).sort((a,b)=>a-b);
    take.forEach((d,i)=>{const l=addL(u,d,"fatta",{mod:u.lic==="B"&&i<6?MODS[i]:undefined});if(l&&l.mod===undefined)delete l.mod});
    if(u.step>=5&&u.id!==hero.id&&rnd()<.55){let c=0;for(let f=0;f<=21&&c<R(1,2);f++){const d=new Date(now+f*DAY);if(dayOk(d)&&rnd()<.35){if(addL(u,d,"prog"))c++}}}
  });
  /* la guida di Luca, per la Home dell'allievo */
  for(let f=0;f<=10;f++){const d=new Date(now+f*DAY);if(dayOk(d)&&(f>0||T0.getHours()<17)){const l=addL(hero,d,"prog",{});if(l){l.time="18:00";break}}}
  /* guide di oggi già fatte se l'ora è passata */
  lessons.forEach(l=>{if(l.status==="prog"){const [h]=l.time.split(":").map(Number);const dt=new Date(l.date+"T"+l.time+":00");if(dt.getTime()+l.dur*60e3<now){l.status="fatta";l.paid=rnd()<.9}}});
  /* qualche disdetta e qualche guida non ancora pagata */
  lessons.filter(l=>l.status==="fatta").slice(0,60).forEach((l,i)=>{if(i%11===3){l.status="disdetta";l.charged=false;l.paid=false;l.cancelTs=now-DAY}});
  lessons.filter(l=>l.status==="fatta"&&l.paid===false).length;
  /* lezioni di teoria: martedì e giovedì alle 18 */
  const topics=["Segnali stradali","Precedenze","Velocità e distanze","Comportamenti alla guida","Norme di circolazione","Primo soccorso","Sicurezza e ambiente"];
  for(let f=-14;f<=21;f++){const d=new Date(now+f*DAY);if(d.getDay()===2||d.getDay()===4){lessons.push({id:id("l"),school:school.id,type:"teoria",instructor:teo.id,lic:"B",date:iso(d),time:"18:00",dur:60,status:f<0||(f===0&&T0.getHours()>=19)?"fatta":"prog",topic:topics[Math.abs(f+14)%topics.length],created:now-20*DAY,by:gia.id,paid:true})}}
  /* post della scuola */
  const posts=[];const stIds=students.map(u=>u.id);
  const likes=p=>shuffle(stIds).slice(0,Math.floor(stIds.length*p));
  const cm=(by,text,ago)=>({id:id("c"),by,text,ts:now-ago*3600e3,st:"ok"});
  const S=students;
  posts.push({id:id("p"),school:school.id,by:gia.id,kind:"avviso",title:"",price:"",until:"",text:"Domani la segreteria apre alle 17:00. Portate la tessera sanitaria per iscrivervi all'esame di teoria.",ts:now-5*3600e3,bips:likes(.35),comments:[cm(S[3].id,"Ok, grazie!",3),cm(S[9].id,"Posso portare i documenti anche lunedì?",2)]});
  posts.push({id:id("p"),school:school.id,by:gia.id,kind:"promo",title:"Patente B tutto compreso",price:"€ 690",until:iso(new Date(now+20*DAY)),text:"Iscrizione, teoria, 10 guide ed esame.",ts:now-26*3600e3,bips:likes(.7),comments:[cm(S[5].id,"Vale anche per chi ha già il foglio rosa?",20),cm(S[12].id,"Preso! Grazie 🙌",18)]});
  posts.push({id:id("p"),school:school.id,by:ist[0].id,kind:"post",title:"",price:"",until:"",text:"Oggi 3 nuovi patentati! Complimenti ragazzi, buona strada 🎉",ts:now-2*DAY,bips:likes(.8),comments:[cm(sara.id,"Grandissimi! Il prossimo sono io 💪",44),cm(S[20].id,"Congratulazioni!",40),cm(S[31].id,"Che bello!",36)]});
  posts.push({id:id("p"),school:school.id,by:gia.id,kind:"promo",title:"Rinnovo patente",price:"€ 99",until:iso(new Date(now+12*DAY)),text:"Prenota dall'app, posti limitati.",ts:now-3*DAY,bips:likes(.4),comments:[]});
  posts.push({id:id("p"),school:school.id,by:ist[1].id,kind:"post",title:"",price:"",until:"",text:"Consiglio del giorno: controllate sempre specchietti e cinture prima di partire. Sembra banale, ma all'esame conta.",ts:now-4*DAY,bips:likes(.55),comments:[cm(S[2].id,"Lo dice sempre anche a me 😅",90)]});
  posts.push({id:id("p"),school:school.id,by:gia.id,kind:"post",title:"",price:"",until:"",text:"Nuova auto per le guide 🚗 Più sicura e più comoda per tutti.",ts:now-6*DAY,bips:likes(.75),comments:[cm(S[7].id,"Bellissima!",130),cm(S[14].id,"Ci faccio la guida domani!",128)]});
  posts.push({id:id("p"),school:school.id,by:gia.id,kind:"promo",title:"Patente A a rate",price:"€ 450",until:iso(new Date(now+30*DAY)),text:"Prenota la prima guida, la teoria è inclusa.",ts:now-8*DAY,bips:likes(.3),comments:[]});
  posts.push({id:id("p"),school:school.id,by:ist[2].id,kind:"post",title:"",price:"",until:"",text:"Esame di teoria: tutti promossi questa settimana! 👏",ts:now-10*DAY,bips:likes(.65),comments:[cm(S[4].id,"Grazie a tutti!",230)]});
  posts.push({id:id("p"),school:school.id,by:ros.id,kind:"post",title:"",price:"",until:"",text:"Da lunedì le iscrizioni si possono fare anche dall'app. Scrivici in chat per qualsiasi dubbio.",ts:now-12*DAY,bips:likes(.5),comments:[]});
  /* chat */
  const msgs=[];const M=(from,to,text,ago,read,extra)=>msgs.push(Object.assign({id:id("m"),from,to,kind:"text",text,ts:now-ago*60e3,read:!!read},extra||{}));
  const les=lessons.filter(l=>l.student===hero.id&&l.status==="prog")[0];
  M(ist[0].id,hero.id,"Ciao Luca! Domani ripassiamo le rotatorie.",95,false);
  if(les)msgs.push({id:id("m"),from:gia.id,to:hero.id,kind:"lesson",lesson:les.id,text:"Guida fissata",ts:now-200*60e3,read:false});
  M(hero.id,ist[0].id,"Perfetto, grazie!",90,true);
  M(sara.id,hero.id,"Ci vediamo all'esame 💪",1500,true);
  M(S[10].id,gia.id,"Buongiorno, posso spostare la guida di giovedì?",35,false);
  M(S[15].id,gia.id,"Salve, quando posso fare l'esame di teoria?",180,false);
  M(S[22].id,gia.id,"Grazie mille per oggi!",620,true);
  msgs.push({id:id("m"),from:guest.id,to:gia.id,kind:"lead",school:school.id,interest:"Patente B",text:"Quanto costa la patente B?",ts:now-45*60e3,read:false});
  msgs.push({id:id("m"),from:S[40].id,to:gia.id,kind:"lead",school:school.id,interest:"Rinnovo",text:"Il rinnovo si può fare da voi?",ts:now-300*60e3,read:true});
  /* amici */
  const friends=[];for(let i=0;i<70;i++){const a=pick(S),b=pick(S);if(a.id!==b.id&&!friends.some(f=>(f.a===a.id&&f.b===b.id)||(f.a===b.id&&f.b===a.id)))friends.push({id:id("f"),a:a.id,b:b.id,status:"ok",ts:now-R(1,200)*DAY})}
  [S[1],S[2],S[3]].forEach(s=>{if(!friends.some(f=>(f.a===hero.id&&f.b===s.id)||(f.a===s.id&&f.b===hero.id)))friends.push({id:id("f"),a:hero.id,b:s.id,status:"ok",ts:now-30*DAY})});
  const sess=who==="gest"?gia.id:hero.id;
  const db={users,schools:[school],members,lessons,msgs,posts,seen:{},fired:{},session:sess,logo:"C",friends,calls:[],accounts:[sess],notified:{},usage:{},views:{},consent:{ts:now,stats:false,v:1},admin:null,app:{theme:"classico",slogan:"La tua patente, prima di tutto",banner:"",visitorHours:2,subPrice:0,feat:{stories:true,friends:true,stickers:true}},reports:[],sig:{},seenAt:{},days:{},demoDay:todayS,demoWho:who};
  localStorage.setItem(KEY,JSON.stringify(db));
}
