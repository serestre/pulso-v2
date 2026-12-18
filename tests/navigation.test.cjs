const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const html=fs.readFileSync(require('node:path').join(__dirname,'..','index.html'),'utf8');
class El {
 constructor(id='',dataset={}){this.id=id;this.dataset=dataset;this.style={setProperty:(k,v)=>this.style[k]=v};this.classList={toggle:(k,on)=>this[k]=on};this.attrs={};this.listeners={};this.textContent='';this.innerHTML='';this.value='';this.hidden=false;this.clientWidth=320}
 scrollIntoView(){}
 querySelectorAll(){return []}
 setAttribute(k,v){this.attrs[k]=v} removeAttribute(k){delete this.attrs[k]}
 addEventListener(k,cb){this.listeners[k]=cb}
}
const ids={};for(const m of html.matchAll(/\bid="([^"]+)"/g)){assert(!ids[m[1]],'duplicate '+m[1]);ids[m[1]]=new El(m[1])}
const tabs=[...html.match(/<nav class="tabs"[\s\S]*?<\/nav>/)[0].matchAll(/data-go="([^"]+)"/g)].map(m=>new El('',{go:m[1]}));
const themes=['auto','light','dark'].map(themeChoice=>new El('',{themeChoice})), ranges=['14','42','90'].map(range=>new El('',{range}));
const views=Object.values(ids).filter(x=>x.id.startsWith('v-'));
const dom={getElementById:id=>{assert(ids[id],'Missing ID '+id);return ids[id]},documentElement:new El(),querySelectorAll:s=>({'.view':views,'.tabs button':tabs,'[data-range]':ranges,'[data-theme-choice]':themes,'.card.tap':[]}[s]||[]),addEventListener:()=>{}};
ids.trendMetric.value='hrv';ids.trendMetric.selectedOptions=[{textContent:'VFC (ms)'}];
const data=new Map(), events={};
class FixedDate extends Date {constructor(...args){super(...(args.length?args:['2026-12-18T12:00:00']));} static now(){return +new Date('2026-12-18T12:00:00')}}
const ctx=vm.createContext({Date:FixedDate,document:dom,console,localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)},location:{hash:'',pathname:'/pulso-v2/'},history:{length:1,pushState:()=>{},replaceState:()=>{ctx.location.hash=''}},addEventListener:(n,fn)=>{events[n]=fn},scrollTo:()=>{},setTimeout:()=>{},confirm:()=>true});
const script=html.split('<script>')[1].split('</script>')[0];
vm.runInContext(script.slice(0,script.lastIndexOf('}'))+'\nglobalThis.api={go,demo,accept,normalizeImport,handleLocation,renderTrend,applyTheme,compute,validCycleDay,writeCycle,cycleGroup,cycleStats,sleepForDate,openCycle,writeWorkouts,validWorkout,mergeBackup,openWorkout,range:n=>{trendDays=n;renderTrend(DB)}};}',ctx);
const {api}=ctx;
api.demo();assert.notEqual(ids.tRd.textContent,'—');assert.equal(ids.demoState.hidden,false);assert.equal(ids.dash.style.display,'block');
for (const v of ['entreno','salud','tendencias','datos','resumen','coach','preparacion']){api.go(v);assert.equal(ids['v-'+v].on,true)}
api.range(14);assert.equal(Number(ids.trendCount.textContent),14);assert(ids.trendChart.innerHTML.includes('<svg'));
api.applyTheme('dark');assert.equal(dom.documentElement.dataset.theme,'dark');
ids.exitDemo.listeners.click();assert.equal(ids.demoState.hidden,true);assert.equal(ids.nodata.style.display,'block');
api.accept('#VFC_V\n55\n#VFC_D\n18/12/2026 at 7:00 AM');assert.equal(JSON.parse(data.get('pulso_v2')).hrv['2026-12-18'],55);assert.equal(ids.dash.style.display,'block');assert.equal(ids.tRd.textContent,'—');assert.equal(ids.tRec.textContent,'—');assert(!api.compute(JSON.parse(data.get('pulso_v2'))).quality.recovery);
api.go('calendario');assert.equal(ids['v-calendario'].on,true);
 const w={id:'manual-1',date:'2026-12-18',sport:'Natación',status:'done',duration:30,distance:1.2,rpe:5,notes:'Técnica'};
 assert(api.validWorkout(w));assert(!api.validWorkout({...w,date:'2026-02-30'}));assert(!api.validWorkout({...w,rpe:12}));
 assert(api.writeWorkouts([w]));assert.equal(JSON.parse(data.get('pulso_v2')).workouts[0].distance,1.2);
 api.openWorkout(w);assert.equal(Number(ids.workoutDistance.value),1200);assert.equal(ids.workoutEditor.hidden,false);
 ids.workoutDistance.value='1500';ids.workoutDuration.value='40';ids.workoutRpe.value='6';ids.workoutNotes.value='Sesión editada';
 ids.workoutForm.listeners.submit({preventDefault(){}});
 assert.equal(JSON.parse(data.get('pulso_v2')).workouts[0].distance,1.5);
 assert.equal(JSON.parse(data.get('pulso_v2')).workouts[0].duration,40);
 const backup=JSON.parse(data.get('pulso_v2'));assert.equal(api.mergeBackup(null,backup).workouts[0].duration,40);
 api.accept('#VFC_V\n56\n#VFC_D\n19/12/2026 at 7:00 AM');assert.equal(JSON.parse(data.get('pulso_v2')).workouts[0].duration,40);
 console.log('PASS: calendar navigation, swim meter conversion, editing, persistence, backup, import preservation');
 const c=(date,flow='none',start=false,energy=3,recovery=4)=>({date,flow,start,energy,recovery,symptoms:[],notes:''});
 const journal=[c('2026-11-20','medium',true),c('2026-11-21','light'),c('2026-11-22','light'),c('2026-11-25'),c('2026-11-26'),c('2026-11-27'),c('2026-12-18','medium',true)];
 assert(api.validCycleDay(journal[0]));assert(!api.validCycleDay(c('2026-11-20','none',true)));assert(!api.validCycleDay(c('2026-02-30')));
 assert(api.writeCycle(journal));api.go('ciclo');assert.equal(ids['v-ciclo'].on,true);assert.equal(ids.cycleTitle.textContent,'Día 1 desde el último inicio');
 const source=JSON.parse(data.get('pulso_v2'));assert.equal(source.cycle.length,7);assert.equal(api.mergeBackup(null,source).cycle.length,7);assert.equal(source.workouts.length,1);
 assert.equal(api.cycleGroup('2026-12-14',journal,['2026-11-20','2026-12-18']),1);assert.equal(api.cycleGroup('2026-11-24',journal,['2026-11-20','2026-12-18']),-1);
 const hist={...source,hrv:{'2026-11-20':50,'2026-11-21':51,'2026-11-22':52,'2026-11-25':60,'2026-11-26':61,'2026-11-27':62,'2026-12-14':55}};
 const result=api.cycleStats(hist,journal,'2026-12-18')[0];assert.equal(result.groups[0].mean,51);assert.equal(result.groups[2].mean,61);assert.equal(result.groups[1].mean,null);
 const intervals=[[+new Date('2026-12-17T22:00'),+new Date('2026-12-18T00:00'),'core'],[+new Date('2026-12-18T00:00'),+new Date('2026-12-18T06:00'),'core']];
 assert.equal(api.sleepForDate({...hist,sleep:intervals},'2026-12-18'),8);
 api.openCycle();assert.equal(ids.cycleDate.value,'2026-12-18');ids.cycleEnergy.value='2';ids.cycleRecovery.value='3';ids.cycleNotes.value='Prueba';
 ids.cycleForm.listeners.submit({preventDefault(){}});assert.equal(JSON.parse(data.get('pulso_v2')).cycle.find(c=>c.date==='2026-12-18').energy,2);
 api.accept('#VFC_V\n57\n#VFC_D\n18/12/2026');assert.equal(JSON.parse(data.get('pulso_v2')).cycle.length,7);
 console.log('PASS: cycle diary CRUD, confirmed starts, group comparison, minimum samples, sleep across midnight, backup and import preservation');
 console.log('PASS: DOM-level initialization, demo, navigation, trend filter, theme, exit demo, data import');

const payload='#VFC_V\n60\n#VFC_D\n18/12/2026 at 7:00 AM\n#SPO2_V\n97%\n#SPO2_D\n18/12/2026';
for(const hash of ['#d='+encodeURIComponent(payload),'#d='+encodeURIComponent(encodeURIComponent(payload)),'#d='+payload.replaceAll('\n','%0A')]){ctx.location.hash=hash;events.hashchange();assert.equal(JSON.parse(data.get('pulso_v2')).hrv['2026-12-18'],60);assert.equal(JSON.parse(data.get('pulso_v2')).spo['2026-12-18'],97);assert.equal(ctx.location.hash,'');}
ctx.location.hash='#d=';events.popstate();assert(ids.msg.textContent.includes('sin datos'));assert(ids['v-datos'].on);assert.equal(JSON.parse(data.get('pulso_v2')).hrv['2026-12-18'],60);
console.log('PASS: automatic imports on hash change, encoded twice, raw percent, empty URL diagnostics and preserved history');
