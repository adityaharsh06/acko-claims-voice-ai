// Regenerates the eval CSVs from web/tests.js. Seed records are mock data from the case study.
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
global.window={};require(path.join(root,'web/tests.js'));
const names={S:'Suresh',K:'Kavita',L:'Mohan'};
const fill=s=>s.replace(/\{([A-Za-z.]+)\}/g,(_,k)=>{const [a,b]=k.split('.');return b?'<'+names[a]+' '+b+'>':'<'+a+'>';});
const q=v=>'"'+String(v).replace(/"/g,'""')+'"';
const cols=['id','title','category','critical','official','script','expected','tools','api','criteria'];
const rows=window.ACKO_TESTS.map(t=>({...t,script:fill(t.script)}));
const set=[cols.join(','),...rows.map(t=>cols.map(c=>q(t[c])).join(','))].join('\n')+'\n';
fs.writeFileSync(path.join(root,'evals/evaluation_set.csv'),set);
const res=path.join(root,'evals/test_results.csv');
if(!fs.existsSync(res))fs.writeFileSync(res,'id,title,attempt,status,executed_at,config_version,observed,call_ref,latency_s,failure_reason,fix\n'+rows.map(t=>[t.id,q(t.title),1,'Not Run','','v1','','','','',''].join(',')).join('\n')+'\n');
console.log(rows.length,'scenarios');
