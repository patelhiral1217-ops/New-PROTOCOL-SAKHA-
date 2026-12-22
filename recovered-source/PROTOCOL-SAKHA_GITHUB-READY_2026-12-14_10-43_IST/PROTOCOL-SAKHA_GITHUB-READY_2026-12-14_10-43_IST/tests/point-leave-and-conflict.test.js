
const AV='ડ્યુટી માટે ઉપલબ્ધ';
let store={};
const localStorage={get length(){return Object.keys(store).length},key:i=>Object.keys(store)[i],getItem:k=>(k in store)?store[k]:null,setItem:(k,v)=>store[k]=String(v)};
function getJSON(n,d){try{const v=localStorage.getItem(n);return v==null?d:JSON.parse(v)}catch(e){return d}}
let employeesList=[];
function getStableEmployeeKey(e){return 'NAME:'+e.name}
function empKey(e){return 'NAME:'+(e&&e.name||'')}
function getEmployeeRankKey(r){return r}
function employeeMatchesRank(e,r){return e.rank===r}
function getPointRotationHistory(){return {}}
let CUR='2026-12-13';function getCurrentDutyDate(){return CUR}
function toMin(s){const [h,m]=String(s).split(':').map(Number);return h*60+m}
let EV=[];function events(){return EV}
function overlap(a,b){return a.date===b.date && toMin(a.start)<toMin(b.end) && toMin(b.start)<toMin(a.end)}

function allEventAllocs(){const out=[];EV.forEach(ev=>(ev.allocations||[]).forEach(x=>out.push(Object.assign({eventId:ev.id,eventName:ev.name,date:ev.date,start:ev.start,end:ev.end},x))));return out}
function employeeOnLeave(e, ev){
 const key=empKey(e), unavailable=getJSON('pdr_v4_unavailable',[]);
 return unavailable.some(x=>{
   const xkey=x.employeeKey||empKey(employeesList.find(z=>String(z.name||'')===String(x.name||''))||x);
   if(xkey!==key)return false;
   // Leave is stored as one record per calendar date; also support date-range records.
   const d=String(x.date||'');
   if(d)return d===ev.date && overlap({date:d,start:x.start||'00:00',end:x.end||'23:59'},ev);
   const from=String(x.from||x.startDate||''), to=String(x.to||x.endDate||from);
   return !!from && ev.date>=from && ev.date<=to;
 });
}
function conflictsFor(e, ev, ignoreEventId){
 const key=empKey(e);
 return allEventAllocs().filter(x=>x.eventId!==ignoreEventId&&(x.employeeKey||empKey(employeesList[x.employeeId]||x))===key&&overlap(x,ev));
}

function conflictsFor(e, ev, ignoreEventId){const key=empKey(e);return allEventAllocs().filter(x=>x.eventId!==ignoreEventId&&(x.employeeKey||empKey(employeesList[x.employeeId]||x))===key&&overlap(x,ev))}
let previousDutyPriorityCache = null;
function rotationCanonicalKey(value) {
    return String(value || '').replace(/[૦-૯]/g, c => String(c.charCodeAt(0)-0x0AE6)).replace(/[\s()+.\-]/g, '').toLowerCase();
}
function getPreviousDutyDateAssignedKeys(targetDate) {
    const cacheKey = String(targetDate || '') + '|' + localStorage.length + '|' + (localStorage.getItem('pdr_v4_unavailable')||'').length;
    if(previousDutyPriorityCache && previousDutyPriorityCache.key === cacheKey) return previousDutyPriorityCache.keys;
    const rows = [], prefix = 'point_duty_assignments_';
    let latest = '';
    try {
        for(let i=0;i<localStorage.length;i++) {
            const storageKey = localStorage.key(i);
            if(!storageKey || storageKey.indexOf(prefix) !== 0) continue;
            const date = storageKey.substring(prefix.length);
            if(!/^\d{4}-\d{2}-\d{2}$/.test(date) || date >= targetDate) continue;
            let data; try { data = JSON.parse(localStorage.getItem(storageKey) || '{}') || {}; } catch(e) { continue; }
            Object.keys(data).forEach(k => { const x=data[k]; if(x && (x.employeeKey || x.name || Number.isInteger(x.employeeId))) { rows.push({date,record:x}); if(date>latest) latest=date; } });
        }
        let boardLog=[]; try { boardLog=JSON.parse(localStorage.getItem('pdr_board_log_v1')||'[]')||[]; } catch(e) {}
        boardLog.forEach(x => { const date=String(x && (x.d || x.dutyDate || x.date) || ''); if(date && date < targetDate && /^\d{4}-\d{2}-\d{2}$/.test(date) && x.k) { rows.push({date,record:{employeeKey:x.k}}); if(date>latest) latest=date; } });
    } catch(e) {}
    const keys = new Set();
    if(latest) rows.forEach(row => {
        if(row.date !== latest) return;
        const x=row.record||{};
        let k=x.employeeKey||'';
        if(!k && Number.isInteger(x.employeeId) && employeesList[x.employeeId]) k=getStableEmployeeKey(employeesList[x.employeeId]);
        if(!k && x.name) { const emp=employeesList.find(e=>String(e.name||'').trim()===String(x.name).trim()); if(emp) k=getStableEmployeeKey(emp); }
        if(k) keys.add(rotationCanonicalKey(k));
    });
    // Staff who were on leave/unavailable on that previous duty date were NOT reserve:
    // they are ranked after genuine reserve staff but before staff who actually did duty.
    const off = new Set();
    try {
        const leaves = JSON.parse(localStorage.getItem('pdr_v4_unavailable') || '[]') || [];
        if(latest) leaves.forEach(x => {
            if(!x || String(x.date || '') !== latest) return;
            let k = x.employeeKey || '';
            if(!k && x.name) { const emp = employeesList.find(e => String(e.name || '').trim() === String(x.name).trim()); if(emp) k = getStableEmployeeKey(emp); }
            if(k) off.add(rotationCanonicalKey(k));
        });
    } catch(e) {}
    keys.offKeys = off;
    previousDutyPriorityCache={key:cacheKey,keys};
    return keys;
}

function chooseRotatingEmployee(station, routeName, pointName, rank, usedIds) {
    const seenKeys = new Set();
    let pool = employeesList.filter(e => {const k=getStableEmployeeKey(e),home=String(e.station||'').trim();if(!k||seenKeys.has(k)||e.status!=='ડ્યુટી માટે ઉપલબ્ધ'||!employeeMatchesRank(e,rank)||usedIds.has(k))return false;if(home&&home!=='-'&&home!==String(station))return false;seenKeys.add(k);return true;});
    if(!pool.length) return null;

    // Route/Point rotation: અગાઉ જે વ્યક્તિએ આ જ Route + Point કર્યું હોય તેને
    // તેની છેલ્લી ફરજની તારીખના આધારે પાછળ રાખો. આથી Route ફરી આવે ત્યારે
    // નામ આપોઆપ બદલાય છે. આજની જ તારીખે જૂની ફાળવણી હોય તો applyPointDistribution()
    // તેને ઉપરથી જાળવી રાખે છે — એટલે VIP/PM/CM ની return journeyમાં same route પર
    // એ જ માણસો રહે છે.
    const history = getPointRotationHistory(station, routeName, pointName, rank);
    const pointerKey = 'point_rotation_v2_' + station + '_' + routeName + '_' + pointName + '_' + getEmployeeRankKey(rank);
    let pointer = parseInt(localStorage.getItem(pointerKey) || '0') || 0;

    const previousDayAssigned = getPreviousDutyDateAssignedKeys(getCurrentDutyDate());
    const candidates = pool.map((emp, idx) => {
        const h = history[getStableEmployeeKey(emp)];
        return {emp, idx, lastDate: h ? h.date : '', assignedPreviousDutyDate: previousDayAssigned.has(rotationCanonicalKey(getStableEmployeeKey(emp))), offPreviousDutyDate: !!(previousDayAssigned.offKeys && previousDayAssigned.offKeys.has(rotationCanonicalKey(getStableEmployeeKey(emp))))};
    });

    // First prefer staff who were reserve on the immediately preceding duty date,
    // across all stations and both point-board allocation paths. Within each group,
    // retain never-used / least-recently-used rotation and the existing pointer tie-break.
    candidates.sort((a,b) => {
        const at = a.assignedPreviousDutyDate ? 2 : (a.offPreviousDutyDate ? 1 : 0), bt = b.assignedPreviousDutyDate ? 2 : (b.offPreviousDutyDate ? 1 : 0);
        if(at !== bt) return at - bt;
        const ad = a.lastDate || '0000-00-00';
        const bd = b.lastDate || '0000-00-00';
        if(ad !== bd) return ad < bd ? -1 : 1;
        const ai = (a.idx - pointer + pool.length) % pool.length;
        const bi = (b.idx - pointer + pool.length) % pool.length;
        return ai - bi;
    });
    const chosen = candidates[0];

    if(!chosen) return null;
    localStorage.setItem(pointerKey, String((chosen.idx + 1) % pool.length));
    // Legacy key retained for compatibility with earlier saved data.
    localStorage.setItem('point_last_' + station + '|' + routeName + '|' + pointName, chosen.emp.name);
    return chosen.emp;
}

let pass=0,fail=0;function ok(c,m){if(c){pass++;console.log('PASS',m)}else{fail++;console.log('FAIL',m)}}
// T6 point path: P1 did duty on 12-12, P3 on leave 12-12, P2 and P4 reserve
employeesList=['P1','P2','P3','P4'].map(n=>({name:n,rank:'PC',status:AV}));
store['point_duty_assignments_2026-12-12']=JSON.stringify({a:{employeeKey:'NAME:P1'}});
store['pdr_v4_unavailable']=JSON.stringify([{employeeKey:'NAME:P3',name:'P3',date:'2026-12-12'}]);
let used=new Set(),got=[];
for(let i=0;i<4;i++){const e=chooseRotatingEmployee('S21','R','P','PC',used);got.push(e.name);used.add('NAME:'+e.name)}
ok(got[3]==='P1','T6 point-duty: previous-day duty person last: '+got.join(','));
ok(got[2]==='P3','T6 point-duty: person on leave yesterday is NOT reserve (after P2,P4): '+got.join(','));
ok(['P2','P4'].includes(got[0])&&['P2','P4'].includes(got[1]),'T6 point-duty: genuine reserve first');
// T7 leave added later changes result (cache invalidation)
store['pdr_v4_unavailable']=JSON.stringify([]);
used=new Set();let first=chooseRotatingEmployee('S21','R','P','PC',used);
ok(first.name!=='P1','T7 cache refreshed after leave edit: first='+first.name);
// T8 time conflicts
employeesList=[{name:'E1',rank:'PC',status:AV}];
EV=[{id:1,date:'2026-12-14',start:'09:00',end:'13:00',allocations:[{employeeKey:'NAME:E1',rank:'PC'}]}];
const e1=employeesList[0];
ok(conflictsFor(e1,{id:2,date:'2026-12-14',start:'12:00',end:'15:00'},2).length===1,'T8 overlapping times on same day -> conflict');
ok(conflictsFor(e1,{id:2,date:'2026-12-14',start:'13:00',end:'16:00'},2).length===0,'T8 back-to-back (13:00 start) -> no conflict');
ok(conflictsFor(e1,{id:2,date:'2026-12-14',start:'14:00',end:'18:00'},2).length===0,'T8 same day separate time -> second duty allowed');
ok(conflictsFor(e1,{id:2,date:'2026-12-15',start:'09:00',end:'13:00'},2).length===0,'T8 other date -> no conflict');
// T9 leave blocks event duty
store['pdr_v4_unavailable']=JSON.stringify([{employeeKey:'NAME:E1',name:'E1',date:'2026-12-16',start:'00:00',end:'23:59'}]);
ok(employeeOnLeave(e1,{date:'2026-12-16',start:'10:00',end:'12:00'})===true,'T9 employee on leave not eligible');
ok(employeeOnLeave(e1,{date:'2026-12-17',start:'10:00',end:'12:00'})===false,'T9 next day eligible');
console.log('RESULT pass='+pass+' fail='+fail);
