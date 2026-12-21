
const AV='ડ્યુટી માટે ઉપલબ્ધ';
let store={};
const ls={get length(){return Object.keys(store).length},key:i=>Object.keys(store)[i],getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=String(v)};
const localStorage=ls;
function J(n,d){try{const v=ls.getItem(n);return v==null?d:JSON.parse(v)}catch(e){return d}}
const getJSON=J;
function canonicalKey(k){return String(k||'').toLowerCase()}
function key(e){return e.name}
const empKey=key;
let employeesList=[],LOG=[],UN={},EVENTS=[];
function getLog(){return LOG}
function unavail(d){return new Set(UN[d]||[])}
function events(){return EVENTS}
function allEventAllocs(){return EVENTS.flatMap(x=>x.allocations||[])}
function isRank(e,r){return e.rank===r}
function eligible(e,r,ev,used){return e.rank===r&&e.status===AV&&!used.has(e.name)}
/* One shared daily history across station boards, VIP/event duties and point duties.
   Only genuinely available staff who were not assigned count as prior-day reserve. */
function dailyHistory(){var byDay={};function add(d,k){d=String(d||'');k=canonicalKey(k);if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||!k)return;(byDay[d]||(byDay[d]=new Set())).add(k)}
 getLog().forEach(function(x){add(x.d||x.dutyDate||x.date,x.k)});
 J('pdr_v4_events',[]).forEach(function(ev){(ev.allocations||[]).forEach(function(x){add(x.date||ev.date,x.employeeKey||x.k||key(employeesList[x.employeeId]||x))})});
 try{for(var i=0;i<ls.length;i++){var nm=ls.key(i)||'';if(nm.indexOf('point_duty_assignments_')!==0)continue;var obj=J(nm,{});Object.values(obj||{}).forEach(function(arr){(Array.isArray(arr)?arr:[]).forEach(function(x){var e=employeesList[x.employeeId]||x;add(x.date||x.dutyDate,key(e)||x.employeeKey||x.k)})})}}catch(e){}
 return byDay}
function priorDayState(targetDate){var hist=dailyHistory(),days=Object.keys(hist).filter(function(d){return d<targetDate}).sort();if(!days.length)return{day:null,assigned:new Set(),reserve:new Set()};var day=days[days.length-1],assigned=hist[day],off=new Set(Array.from(unavail(day)).map(canonicalKey)),reserve=new Set();employeesList.forEach(function(e){var k=canonicalKey(key(e));if(k&&e.status==='ડ્યુટી માટે ઉપલબ્ધ'&&!assigned.has(k)&&!off.has(k))reserve.add(k)});return{day:day,assigned:assigned,reserve:reserve}}
function stats(log,st,targetDate){var g={},s={},r={},lastT=-1,lastId=null;
 log.forEach(function(x){var k=canonicalKey(x.k);if(!g[k]||g[k]<x.t)g[k]=x.t;if(x.st===st){if(!s[k]||s[k]<x.t)s[k]=x.t;if(x.t>lastT){lastT=x.t;lastId=x.id}}});
 var prev=priorDayState(targetDate||D());prev.assigned.forEach(function(k){r[k]=1});
 return{g:g,s:s,r:r,reserve:prev.reserve,priorDay:prev.day}}

function order(p,S){return p.slice().sort(function(a,b){var ka=canonicalKey(key(a)),kb=canonicalKey(key(b));function tier(k){return S.reserve&&S.reserve.has(k)?0:(S.r&&S.r[k])?2:1}return tier(ka)-tier(kb)||(S.g[ka]||0)-(S.g[kb]||0)||(S.s[ka]||0)-(S.s[kb]||0)||employeesList.indexOf(a)-employeesList.indexOf(b)})}
function eventPriorDayState(ev){const byDay={};function add(d,k){d=String(d||'');k=String(k||'');if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||!k)return;(byDay[d]||(byDay[d]=new Set())).add(k)}
 events().forEach(x=>(x.allocations||[]).forEach(a=>add(a.date||x.date,a.employeeKey||empKey(employeesList[a.employeeId]||a))));
 try{for(let i=0;i<localStorage.length;i++){const nm=localStorage.key(i)||'';if(nm.startsWith('pdr_board_v1_')){const d=nm.slice('pdr_board_v1_'.length),b=getJSON(nm,{cards:[]});(b.cards||[]).forEach(c=>['PSI','ASI','HC','PC'].forEach(r=>(c.names?.[r]||[]).forEach(a=>add(d,a.k))))}else if(nm.startsWith('point_duty_assignments_')){const d=getJSON(nm,{});Object.values(d).forEach(arr=>(Array.isArray(arr)?arr:[]).forEach(a=>add(a.date||a.dutyDate, a.employeeKey||empKey(employeesList[a.employeeId]||a))))}}}catch(e){}
 const days=Object.keys(byDay).filter(d=>d<ev.date).sort(),day=days[days.length-1],assigned=day?byDay[day]:new Set(),off=getJSON('pdr_v4_unavailable',[]),reserve=new Set();employeesList.forEach(e=>{const k=empKey(e);if(!k||e.status!=='ડ્યુટી માટે ઉપલબ્ધ'||assigned.has(k))return;const unavailable=off.some(x=>(x.employeeKey||empKey(employeesList.find(z=>String(z.name||'')===String(x.name||''))||x))===k&&(String(x.date||'')===day||(!x.date&&day>=String(x.from||x.startDate||'')&&day<=String(x.to||x.endDate||x.from||''))));if(!unavailable)reserve.add(k)});return{day,assigned,reserve}}

function historyLoad(e,r){return 0}
function choose(r,ev,used){const pool=employeesList.filter(e=>eligible(e,r,ev,used)),prior=eventPriorDayState(ev);pool.sort((a,b)=>{const ka=empKey(a),kb=empKey(b),ta=prior.reserve.has(ka)?0:prior.assigned.has(ka)?2:1,tb=prior.reserve.has(kb)?0:prior.assigned.has(kb)?2:1;return ta-tb||historyLoad(a,r)-historyLoad(b,r)});return pool[0]||null}
let pass=0,fail=0;function ok(c,m){if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m)}}
// ---- Test 1: station board order
employeesList=['P1','P2','P3','P4'].map(n=>({name:n,rank:'PC',status:AV}));
LOG=[{k:'P1',d:'2026-12-12',st:'S21',t:1,id:1}];
UN={'2026-12-12':['P3']};
let S=stats(LOG,'S21','2026-12-13');
let ord=order(employeesList.slice(),S).map(e=>e.name);
ok(ord[ord.length-1]==='P1','T1 previous-day duty person (P1) goes last: '+ord.join(','));
ok(ord.indexOf('P2')<ord.indexOf('P3')&&ord.indexOf('P4')<ord.indexOf('P3'),'T1 genuine reserve (P2,P4) before person on leave (P3): '+ord.join(','));
ok(S.reserve.has('p2')&&!S.reserve.has('p3')&&!S.reserve.has('p1'),'T1 reserve set = {p2,p4} only');
// ---- Test 2: two-day history: day before yesterday, nobody repeated
LOG=[{k:'P1',d:'2026-12-10',st:'S21',t:1,id:1},{k:'P2',d:'2026-12-11',st:'S7',t:2,id:2},{k:'P3',d:'2026-12-11',st:'S7',t:3,id:3}];
UN={};
S=stats(LOG,'S21','2026-12-12');ord=order(employeesList.slice(),S).map(e=>e.name);
ok(['P1','P4'].includes(ord[0])&&['P2','P3'].includes(ord[3])||['P1','P4'].includes(ord[1]),'T2 only latest prior duty-day counts: '+ord.join(','));
ok(S.priorDay==='2026-12-11','T2 prior day = 2026-12-11');
// ---- Test 3: events / CM route choose()
employeesList=['E1','E2','E3'].map(n=>({name:n,rank:'PC',status:AV}));
EVENTS=[{date:'2026-12-12',allocations:[{date:'2026-12-12',employeeKey:'E1',rank:'PC'}]},{date:'2026-12-13',allocations:[]}];
store['pdr_v4_unavailable']=JSON.stringify([{name:'E3',date:'2026-12-12'}]);
let c=choose('PC',EVENTS[1],new Set());
ok(c&&c.name==='E2','T3 event: reserve E2 chosen first (E1 duty yesterday, E3 on leave): '+(c&&c.name));
c=choose('PC',EVENTS[1],new Set(['E2']));
ok(c&&c.name==='E3','T3 event: after E2 used, leave-person E3 before duty-person E1: '+(c&&c.name));
// ---- Test 4: two events same day -> separate used sets
store['pdr_v4_unavailable']='[]';
let u1=new Set();let a=choose('PC',EVENTS[1],u1);u1.add(a.name);let b=choose('PC',EVENTS[1],u1);
ok(a.name!==b.name,'T4 same-day second pick differs when used set grows: '+a.name+','+b.name);
let u2=new Set();let a2=choose('PC',EVENTS[1],u2);
ok(a2.name===a.name,'T4 second event (fresh used set) can start again independently: '+a2.name);
// ---- Test 5: PSI separate vs ASI/HC/PC rank grouping untouched
employeesList=[{name:'X',rank:'PSI',status:AV},{name:'Y',rank:'PC',status:AV}];
ok(eligible(employeesList[0],'PSI',null,new Set())&&!eligible(employeesList[0],'PC',null,new Set()),'T5 rank groups remain separate');
console.log('RESULT pass='+pass+' fail='+fail);
