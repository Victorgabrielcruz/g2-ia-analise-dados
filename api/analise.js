import {readFileSync} from 'node:fs';
import {join} from 'node:path';
const snapshots=JSON.parse(readFileSync(join(process.cwd(),'data/agregados.json'),'utf8'));
export default {
 async fetch(request){
  if(request.method!=='GET')return Response.json({error:'Método não permitido'},{status:405,headers:{Allow:'GET'}});
  const url=new URL(request.url);
  const key=JSON.stringify(['sample','experience','area'].map(k=>url.searchParams.get(k)||({sample:'main',experience:'all',area:'all'}[k])));
  try{if(!Object.hasOwn(snapshots,key))throw Error('Filtro inválido');return Response.json(snapshots[key],{headers:{'Cache-Control':'public, s-maxage=3600, stale-while-revalidate=86400','X-Content-Type-Options':'nosniff'}});}
  catch(error){console.error('Falha na análise:',error.message);return Response.json({error:'Parâmetros de análise inválidos'},{status:400});}
 }
};
