const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm');
const js=fs.readFileSync(require('node:path').join(__dirname,'..','index.html'),'utf8').split('<script>')[1].split('</script>')[0].split('// ---------- math ----------')[0];
const ctx=vm.createContext({console,localStorage:{getItem:()=>null,setItem:()=>{}}});
vm.runInContext(js+`
globalThis.testApi={ingest,meaningful,validBackup,mergeBackup,pDate,save,load};
}`,ctx);
const {ingest,meaningful,validBackup,mergeBackup,pDate,save,load}=ctx.testApi;
const sample='#VFC_V\n55\n#VFC_D\n18/12/2026 at 7:00 AM';
assert(meaningful(sample));assert(!meaningful('#'));assert(!meaningful('#OTHER\n12'));assert.equal(pDate('31/02/2026'),null);
const db=ingest(sample,null);assert.equal(db.hrv['2026-12-18'],55);assert(validBackup(db));assert(!validBackup({...db,demo:1}));
for(let i=0;i<365;i++){const d=new Date(2025,0,1+i);db.hrv[d.toISOString().slice(0,10)]=50;}
ingest(sample,db);assert(Object.keys(db.hrv).length>365);
const incoming=ingest('#VFC_V\n40\n42\n#VFC_D\n18/12/2026\n17/12/2026',null), merged=mergeBackup(db,incoming);
assert.equal(merged.hrv['2026-12-18'],55);assert.equal(merged.hrv['2026-12-17'],42);
assert(save(db));ctx.localStorage.setItem=()=>{throw Error('quota')};assert(!save(db));
ctx.localStorage.getItem=()=>JSON.stringify({...db,demo:1});
assert(load().possibleExampleData);assert(!load().demo);
assert(mergeBackup(load(),incoming).possibleExampleData);
ctx.localStorage.getItem=()=>'{broken';assert(!save(db));
console.log('PASS: recognized imports, malformed text, invalid dates, schema validation, demo rejection, history retention, merge precedence, save failures');
