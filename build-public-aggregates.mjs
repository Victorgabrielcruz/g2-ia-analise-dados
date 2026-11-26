import fs from 'node:fs';
import {aggregate,EXPERIENCES,AREAS} from './lib/aggregate.mjs';
const sourcePath = process.argv[2];
if (!sourcePath) {
 console.error('Uso: node build-public-aggregates.mjs caminho/para/respostas.csv');
 process.exit(1);
}
const csv = fs.readFileSync(sourcePath, 'utf8');
const snapshots = {};
for(const sample of ['main','sensitivity'])for(const experience of EXPERIENCES)for(const area of AREAS){
 const key=JSON.stringify([sample,experience,area]);
 snapshots[key]=aggregate(csv,{sample,experience,area});
}
fs.writeFileSync('data/agregados.json',JSON.stringify(snapshots));
console.log('60 recortes agregados gerados; nenhuma resposta individual na saída.');
