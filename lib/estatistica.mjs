export const FREQUENCIES=['Nunca','Menos de uma vez por semana','1 a 2 dias por semana','3 a 4 dias por semana','5 ou mais dias por semana'];
export const ITEMS=['PR1','PR2','PR3','CF1','CF2','CF3','V1','V2','V3','ER1'];
export function parseCSV(text){
 text=text.replace(/^\uFEFF/,'');const first=text.split(/\r?\n/)[0];
 const delim=first.includes(';')&&!first.includes(',')?';':',';
 let rows=[],row=[],cell='',quoted=false;
 for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'){if(quoted&&text[i+1]==='"'){cell+='"';i++;}else quoted=!quoted;}else if(c===delim&&!quoted){row.push(cell);cell='';}else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);if(row.some(x=>x.trim()))rows.push(row);row=[];cell='';}else cell+=c;}
 if(quoted)throw Error('CSV com aspas não fechadas. Exporte novamente do Forms.');
 if(cell||row.length){row.push(cell);rows.push(row);}if(rows.length<2)throw Error('CSV sem respostas.');
 const headers=rows.shift(),keys=headers.map(h=>h.match(/^([A-Z]+\d+)\./)?.[1]||(h==='PRE_TESTE'?'PILOT':h));
 for(const key of ['C0','E1','E2','P1','P2','A1','U1',...ITEMS])if(!keys.includes(key))throw Error('Coluna ausente: '+key);
 const hasFlag=keys.includes('PILOT');
 const records=rows.map((row,i)=>{const r=Object.fromEntries(keys.map((k,j)=>[k,(row[j]||'').trim()]));r.pilot=hasFlag?r.PILOT==='Sim':i<3;return r;});
 return {records,hasFlag};
}
export function reason(r){if(r.C0!=='Sim, concordo')return 'Sem consentimento';if(r.E1!=='Sim')return 'Idade inelegível ou ausente';if(r.E2!=='Sim')return 'Não realizou análise de dados no período';if(r.A1!=='Às vezes')return 'Falha na atenção';if(!r.U1)return 'Uso de IA não informado';if(!FREQUENCIES.includes(r.U1))return 'Categoria de uso não reconhecida';return '';}
export const median=a=>quantile(a,.5);
export function quantile(a,p){if(!a.length)return null;const b=[...a].sort((x,y)=>x-y),i=(b.length-1)*p,l=Math.floor(i),h=Math.ceil(i);return b[l]+(b[h]-b[l])*(i-l);}
export function numeric(s){const m=(s||'').match(/^([1-5])\s*[—–-]/);return m?+m[1]:null;}
export function score(r){const d={...r,u:FREQUENCIES.indexOf(r.U1)};for(const k of ITEMS)d[k+'_n']=numeric(r[k]);for(const [key,items] of [['PR',['PR1','PR2','PR3']],['CF',['CF1','CF2','CF3']],['V',['V1','V2','V3']]]){const v=items.map(k=>d[k+'_n']);d[key]=v.some(x=>x===null)?null:median(v);}return d;}
export function ranks(a){const order=a.map((_,i)=>i).sort((i,j)=>a[i]-a[j]),out=Array(a.length);let i=0;while(i<a.length){let j=i+1;while(j<a.length&&a[order[j]]===a[order[i]])j++;for(let k=i;k<j;k++)out[order[k]]=(i+j+1)/2;i=j;}return out;}
export function correlation(a,b){if(!a.length)return null;const ma=a.reduce((s,x)=>s+x,0)/a.length,mb=b.reduce((s,x)=>s+x,0)/b.length;let num=0,va=0,vb=0;for(let i=0;i<a.length;i++){num+=(a[i]-ma)*(b[i]-mb);va+=(a[i]-ma)**2;vb+=(b[i]-mb)**2;}return va&&vb?num/Math.sqrt(va*vb):null;}
export function permutation(a,b,B=10000){const x=ranks(a),y=ranks(b),rho=correlation(x,y);if(rho===null)return {rho:null,p:null};let state=20261113;const random=()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)/4294967296;};let extreme=0;for(let k=0;k<B;k++){let q=[...y];for(let i=q.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[q[i],q[j]]=[q[j],q[i]];}if(Math.abs(correlation(x,q))>=Math.abs(rho)-1e-12)extreme++;}return {rho,p:(extreme+1)/(B+1)};}
export function tests(rows){const users=rows.filter(r=>r.u>0);const out=[['QP2','u','PR'],['QP3','u','CF'],['QP4','V','ER1_n']].map(([qp,a,b])=>{const pairs=users.filter(r=>r[a]!==null&&r[b]!==null);return {qp,n:pairs.length,...(pairs.length>=15?permutation(pairs.map(r=>r[a]),pairs.map(r=>r[b])):{rho:null,p:null}),p_holm:null};});let prev=0;const sorted=out.filter(t=>t.p!==null).sort((a,b)=>a.p-b.p);sorted.forEach((t,i)=>{prev=Math.max(prev,Math.min(1,t.p*(sorted.length-i)));t.p_holm=prev;});return out;}
export function variance(a){if(a.length<2)return null;const m=a.reduce((s,x)=>s+x,0)/a.length;return a.reduce((s,x)=>s+(x-m)**2,0)/(a.length-1);}
export function alpha(rows,keys){const a=rows.filter(r=>r.u>0).map(r=>keys.map(k=>r[k+'_n'])).filter(v=>v.every(x=>x!==null));if(a.length<15)return {n:a.length,alpha:null};const vs=keys.map((_,i)=>variance(a.map(v=>v[i]))),total=variance(a.map(v=>v.reduce((s,x)=>s+x,0)));return {n:a.length,alpha:total&&vs.every(v=>v>0)?keys.length/(keys.length-1)*(1-vs.reduce((s,x)=>s+x,0)/total):null};}
export function selectRows(records,includePilot=false){const excluded={},valid=[];for(const r of records){const why=r.pilot&&!includePilot?'Pré-teste (três primeiros registros)':reason(r);if(why)excluded[why]=(excluded[why]||0)+1;else valid.push(score(r));}return {valid,excluded};}
