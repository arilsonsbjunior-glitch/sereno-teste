// Supabase falso, só para testar a interface localmente.
(function(){
window.DEMO={role:'psi'};const UID=()=>({psi:'u-psi',sec:'u-sec',pac:'u-pac'}[DEMO.role]);
const now=new Date(); const iso=(d)=>d.toISOString(); const day=(n,h=10)=>{const d=new Date();d.setDate(d.getDate()+n);d.setHours(h,0,0,0);return d};
const P=[['p1','Marina Alves Costa','media'],['p2','Rafael Nunes','baixa'],['p3','Júlia Prado Lima','alta']].map(([id,nome,cx],i)=>({id,nome,email:id+'@x.com',tel:'2799911223'+i,status:'ativo',complexidade:cx,valor:180,modo:i?'online':'presencial',nasc:'1990-'+String(now.getMonth()+1).padStart(2,'0')+'-1'+i,created_at:iso(day(-40)),cpf:'000.000.000-0'+i,user_id:i===0?'u-pac':null}));
const S=[];let k=0;
for(const p of P){for(let w=-6;w<=2;w++){const d=day(w*7+P.indexOf(p),9+P.indexOf(p)*2);const past=d<now;S.push({id:'s'+(k++),patient_id:p.id,tipo:'sessao',inicio:iso(d),dur:50,modo:p.modo,valor:180,status:past?(k%7?'realizada':'falta'):'agendada',pago:past&&k%4!==0,pago_em:past?iso(d):null,pag_metodo:past?'pix':null})}}
S.push({id:'shoje',patient_id:'p1',tipo:'sessao',inicio:iso(new Date(Date.now()+5*60000)),dur:50,modo:'online',valor:180,status:'agendada',pago:true,pag_metodo:'pix'});
S.push({id:'sblk',patient_id:null,tipo:'bloqueio',titulo:'Supervisão',inicio:iso(day(0,12)),dur:60,status:'agendada',valor:0});
const KEY='sereno-teste-v1';let SAVED=null;try{SAVED=JSON.parse(localStorage.getItem(KEY))}catch(_){}
const SEED={settings:[{id:1,app_nome:'Sereno',nome:'Dra. Ana Ribeiro',crp:'CRP 16/0000',cpf:'111',cidade:'Vitória',pix:'ana@pix',politica_cancel_h:24,politica_texto:'Cancelamentos com 24h.',dur_padrao:50,valor_padrao:180,disponibilidade:{1:['08:00','09:00'],3:['14:00']},tz:'America/Sao_Paulo',ics_token:'tok',resumo_diario:true,app_url:''}],
profiles:[{id:'u-psi',role:'psicologo',email:'ana@x.com'},{id:'u-sec',role:'secretaria',email:'sec@x.com'},{id:'u-pac',role:'paciente',email:'p1@x.com',patient_id:'p1'}],
patients:P,sessions:S,expenses:[{id:'e1',descr:'Aluguel',valor:900,data:iso(day(-3)).slice(0,10),categoria:'Aluguel'}],tasks:[{id:'t1',texto:'Revisar prontuários',feito:false}],
anamnese:[{patient_id:'p1',dados:{queixa:'ansiedade'},status:'solicitada'}],notes:[{id:'n1',patient_id:'p1',data:iso(day(-7)).slice(0,10),texto:'Primeira sessão',created_at:iso(day(-7)),updated_at:iso(day(-7)),deleted_at:null}],note_history:[],
mood:[...Array(12)].map((_,i)=>({id:'m'+i,patient_id:'p1',dia:iso(day(-12+i)).slice(0,10),nota:1+(i%5),tags:['ansiedade'],texto:i%3?'trabalho':'sono ruim'})),
scales:[{id:'sc1',patient_id:'p1',tipo:'phq9',titulo:'PHQ-9',status:'respondida',escore:12,respostas:[1,2,1,2,1,2,1,1,1],solicitada_em:iso(day(-20)),respondida_em:iso(day(-19))},{id:'sc2',patient_id:'p1',tipo:'phq9',status:'respondida',escore:8,respostas:[1,1,1,1,1,1,1,1,0],solicitada_em:iso(day(-5)),respondida_em:iso(day(-4))},{id:'sc3',patient_id:'p1',tipo:'gad7',status:'pendente',solicitada_em:iso(day(-1))}],
documents:[{id:'d1',patient_id:'p1',titulo:'Contrato terapêutico',texto:'CONTRATO...',compartilhado:true,created_at:iso(day(-30))}],invites:[],audit:[]};
window.DB=SAVED&&SAVED.patients?SAVED:SEED;
const SAVE=()=>{try{localStorage.setItem(KEY,JSON.stringify(DB))}catch(_){}};
window.DEMO_RESET=()=>{try{localStorage.removeItem(KEY)}catch(_){}};
SAVE();
const vis=(t,r)=>{const me=DB.profiles.find(p=>p.id===UID()); if(me.role!=='paciente')return true; if(t==='patients')return r.id===me.patient_id; if(['sessions','mood','anamnese','scales','documents'].includes(t))return r.patient_id===me.patient_id&&(t!=='documents'||r.compartilhado); return t==='profiles'?r.id===UID():false };
class QB{constructor(t){this.t=t;this.f=[];this.op='select';this.o=[];}
 select(){return this} insert(v){this.op='insert';this.v=v;return this} update(v){this.op='update';this.v=v;return this} upsert(v){this.op='upsert';this.v=v;return this} delete(){this.op='delete';return this}
 eq(k,v){this.f.push(r=>String(r[k])===String(v));return this} neq(k,v){this.f.push(r=>String(r[k])!==String(v));return this}
 in(k,a){this.f.push(r=>a.map(String).includes(String(r[k])));return this} is(k,v){this.f.push(r=>r[k]==null);return this}
 not(k,op,v){const a=v.replace(/[()]/g,'').split(',');this.f.push(r=>!a.includes(String(r[k])));return this}
 gte(k,v){this.f.push(r=>r[k]!=null&&r[k]>=v);return this} lte(k,v){this.f.push(r=>r[k]!=null&&r[k]<=v);return this} lt(k,v){this.f.push(r=>r[k]!=null&&r[k]<v);return this} gt(k,v){this.f.push(r=>r[k]>v);return this}
 order(k,o){this.o.push([k,!(o&&o.ascending===false)]);return this} limit(n){this.l=n;return this} single(){this.s=1;return this} maybeSingle(){this.m=1;return this}
 then(res,rej){try{res(this.exec())}catch(e){rej(e)}}
 exec(){const T=DB[this.t]||(DB[this.t]=[]);
  if(this.op==='insert'||this.op==='upsert'){setTimeout(SAVE,0);const a=[].concat(this.v).map(r=>({id:'n'+Math.random().toString(36).slice(2,9),created_at:new Date().toISOString(),updated_at:new Date().toISOString(),...r}));a.forEach(r=>{const ex=this.op==='upsert'&&T.find(x=>(r.patient_id&&x.patient_id===r.patient_id&&(this.t==='anamnese'||(r.dia&&x.dia===r.dia)))||(r.email&&x.email===r.email));if(ex)Object.assign(ex,r);else T.push(r)});return {data:this.s?a[0]:a,error:null}}
  let R=T.filter(r=>vis(this.t,r)&&this.f.every(f=>f(r)));
  if(this.op==='update'){R.forEach(r=>Object.assign(r,this.v));setTimeout(SAVE,0);return{data:R,error:null}}
  if(this.op==='delete'){R.forEach(r=>T.splice(T.indexOf(r),1));setTimeout(SAVE,0);return{data:null,error:null}}
  R=R.map(r=>({...r,patients:r.patient_id?DB.patients.find(p=>p.id===r.patient_id):null}));
  for(const [k,a] of this.o.slice().reverse())R.sort((x,y)=>(x[k]>y[k]?1:x[k]<y[k]?-1:0)*(a?1:-1));
  if(this.l)R=R.slice(0,this.l);
  if(this.s||this.m)return{data:R[0]||null,error:this.s&&!R[0]?{message:'not found'}:null};
  return{data:R,error:null}}}
window.supabase={createClient:()=>({from:t=>new QB(t),
 rpc:async(n,a)=>{ if(n==='public_info'){const s=DB.settings[0];return{data:{app_nome:s.app_nome,nome:s.nome,crp:s.crp,cpf:s.cpf,cidade:s.cidade,pix:s.pix,politica_cancel_h:24,politica_texto:s.politica_texto},error:null}}
   if(n==='free_slots')return{data:[1,2,3,4].flatMap(i=>[day(i,9),day(i,14)]).map(iso),error:null}; return{data:null,error:null}},
 functions:{invoke:async(n,o)=>({data:n==='notificar'?{resend:false,mercadopago:true,webhook:false,daily:false,cron:true,app_url:''}:n==='sala'?{provedor:'jitsi',url:'https://meet.jit.si/x'}:{url:'#pagamentos',enviado:true},error:null})},
 auth:{getSession:async()=>({data:{session:DEMO.out?null:{user:{id:UID()}}}}),onAuthStateChange:()=>{},signInWithOtp:async()=>({error:null}),signOut:async()=>{DEMO.out=true;return{}}}})};
})();
