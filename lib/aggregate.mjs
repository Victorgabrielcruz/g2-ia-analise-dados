import {parseCSV,selectRows,tests,alpha,ITEMS} from './estatistica.mjs';
export const EXPERIENCES=['all','Menos de 1 ano','De 1 a menos de 3 anos','De 3 a menos de 5 anos','5 anos ou mais'];
export const AREAS=['all','Dados ou BI','Desenvolvimento de software ou automação','Engenharia ou qualidade','Negócios ou operações','Outra'];
function counts(rows,key){const c={};for(const r of rows)c[r[key]]=(c[r[key]]||0)+1;return c;}
function multi(rows,key,options){return Object.fromEntries(options.map(o=>[o,rows.filter(r=>(r[key]||'').includes(o)).length]).filter(([,n])=>n));}
function protectedChart(c,n){return {counts:Object.fromEntries(Object.entries(c).filter(([,v])=>v>=5)),hidden:Object.values(c).some(v=>v>0&&v<5),n};}
export function aggregate(csv,{sample='main',experience='all',area='all'}={}){
 if(!['main','sensitivity'].includes(sample)||!EXPERIENCES.includes(experience)||!AREAS.includes(area))throw Error('Filtro inválido');
 const records=parseCSV(csv).records,include=sample==='sensitivity',base=selectRows(records,include);
 const rows=base.valid.filter(r=>(experience==='all'||r.P1===experience)&&(area==='all'||(r.P2 || '').split(/[;,]/).map(value => value.trim()).includes(area))),users=rows.filter(r=>r.u>0),n=rows.length;
 const out={received:records.length,excluded:base.excluded,excludedTotal:Object.values(base.excluded).reduce((s,v)=>s+v,0),baseN:base.valid.length,include,n:n>0&&n<5?'<5':n,margin:n>=5?98/Math.sqrt(n):null,suppressed:n<5};
 if(out.suppressed)return out;
 out.users=users.length;out.frequent=rows.filter(r=>r.u>=3).length;
 out.profile=protectedChart(counts(rows,'P1'),n);
 out.frequency=protectedChart({'Até 2 dias por semana':rows.filter(r=>r.u>0&&r.u<=2).length,'3 a 4 dias por semana':rows.filter(r=>r.u===3).length,'5 ou mais dias por semana':rows.filter(r=>r.u===4).length,'Nunca':rows.filter(r=>r.u===0).length},n);
 out.activities=protectedChart(multi(users,'U2',['Consultas SQL','Scripts de análise ou automação','Fórmulas em planilhas','Limpeza e transformação de dados','Interpretação dos resultados','Visualizações e relatórios']),users.length);
 out.tools=protectedChart(multi(users,'U3',['Chat de IA','Assistente integrado ao editor de código','IA integrada a planilhas ou ferramentas de BI','Outro tipo','Não sei informar']),users.length);
 out.scales=Object.fromEntries(ITEMS.map(id=>{const c=[0,0,0,0,0];let missing=0;for(const r of users){const v=r[id+'_n'];if(v===null)missing++;else c[v-1]++;}return [id,{counts:c,missing,n:c.reduce((s,v)=>s+v,0)}];}));
 out.reliability=[['PR','Produtividade',['PR1','PR2','PR3']],['CF','Confiabilidade percebida',['CF1','CF2','CF3']],['V','Práticas de validação',['V1','V2','V3']]].map(([id,label,keys])=>({id,label,...alpha(rows,keys)}));
 out.tests=tests(rows);
 return out;
}
