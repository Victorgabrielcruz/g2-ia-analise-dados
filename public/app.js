const $=s=>document.querySelector(s),esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(n,d=1)=>n===null||!Number.isFinite(n)?'—':n.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
let serial=0;
const names={PR1:'PR1 · Redução de tempo',PR2:'PR2 · Mais tarefas',PR3:'PR3 · Ganho após revisão',CF1:'CF1 · Correção técnica',CF2:'CF2 · Regras informadas',CF3:'CF3 · Consistência com dados',V1:'V1 · Conferência independente',V2:'V2 · Testes com exemplos',V3:'V3 · Revisão de pressupostos',ER1:'ER1 · Erros após a entrega'};
function bars(target,counts,n,{protect=false}={}){
 let hidden=false;const rows=Object.entries(counts).sort((a,b)=>b[1]-a[1]).filter(([k,v])=>{if(protect&&v<5){hidden=true;return false;}return true;});
 $(target).innerHTML=rows.map(([label,count])=>`<div class="barrow"><div>${esc(label)}</div><div class="bar"><div class="fill" style="width:${n?count/n*100:0}%"></div></div><div class="count">${count} · ${fmt(n?count/n*100:0)}%</div></div>`).join('')+(hidden?'<p class="sup">Categorias com menos de cinco participantes foram suprimidas.</p>':'')+(!rows.length?'<p class="muted">Sem categorias divulgáveis neste recorte.</p>':'');
}
function likert(rows){
 const keys=['PR1','PR2','PR3','CF1','CF2','CF3'],colors=['#ac4c35','#eab38f','#dce2e5','#73bdb4','#177f7d'],W=900,H=keys.length*62+40,cx=540,unit=3.15;
 let svg=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Distribuições de produtividade e confiabilidade em barras divergentes"><line x1="${cx}" x2="${cx}" y1="12" y2="${H-28}" stroke="#b9c9cf"/>`;
 keys.forEach((id,i)=>{const s=rows[id],p=s.counts.map(n=>s.n?n/s.n*100:0),y=i*62+21;let x=cx-unit*(p[0]+p[1]+p[2]/2);
 svg+=`<text x="0" y="${y+16}" font-size="13" fill="#253f4e">${names[id]}</text>`;
 s.counts.forEach((n,j)=>{const w=p[j]*unit;svg+=`<rect x="${x}" y="${y}" width="${w}" height="27" fill="${colors[j]}"><title>${id}: opção ${j+1}, ${n}/${s.n} (${fmt(p[j])}%)</title></rect>`;if(w>35)svg+=`<text x="${x+w/2}" y="${y+18}" text-anchor="middle" font-size="11" fill="${j===0||j===4?'white':'#213640'}">${fmt(p[j],0)}%</text>`;x+=w;});svg+=`<text x="205" y="${y+37}" font-size="10" fill="#60727e">n=${s.n}; ausentes=${s.missing}</text>`;});
 svg+=`<text x="${cx-unit*100}" y="${H-2}" font-size="10" fill="#60727e">100% discordância</text><text x="${cx}" y="${H-2}" text-anchor="middle" font-size="10" fill="#60727e">0</text><text x="${cx+unit*100}" y="${H-2}" text-anchor="end" font-size="10" fill="#60727e">100% concordância</text></svg>`;$('#likert').innerHTML=svg;
}
function validation(rows){$('#validation').innerHTML=['V1','V2','V3'].map(id=>{const s=rows[id],n=s.counts[3]+s.counts[4];return `<div class="barrow"><div>${names[id]}</div><div class="bar"><div class="fill" style="width:${s.n?n/s.n*100:0}%"></div></div><div class="count">${n}/${s.n}</div></div><p class="sub">Frequentemente ou sempre: ${fmt(s.n?n/s.n*100:0)}%. Ausentes: ${s.missing}.</p>`;}).join('');const s=rows.ER1;bars('#errors',Object.fromEntries(['Nunca','Raramente','Às vezes','Frequentemente','Sempre'].map((x,i)=>[x,s.counts[i]])),s.n);}
async function update(){
 const token=++serial,params=new URLSearchParams({sample:$('#sample').value,experience:$('#experience').value,area:$('#area').value});
 $('#status').classList.remove('error');$('#status').textContent='Recalculando resultados para os filtros selecionados…';
 document.querySelectorAll('.controls select').forEach(x=>x.setAttribute('aria-busy','true'));
 try{
  const response=await fetch('/api/analise?'+params);if(!response.ok)throw Error('Não foi possível carregar a análise.');
  const a=await response.json();if(token!==serial)return;
  $('#status').textContent='Base de 26/11/2026 · 33 respostas recebidas · resultados agregados atualizados conforme os filtros.';
  $('#kpis').innerHTML=[[a.received,'Respostas recebidas','Conjunto completo'],[a.excludedTotal,'Registros separados ou excluídos','Antes dos filtros'],[a.n,'Participantes no recorte',a.include?'Inclui piloto · sensibilidade':'Exclui três registros de piloto'],[a.margin===null?'—':'±'+fmt(a.margin)+' p.p.','Referência teórica de proporções','Não é margem populacional válida']].map(([v,label,sub])=>`<div class="kpi"><strong>${esc(v)}</strong><span>${label}</span><small>${sub}</small></div>`).join('');
  $('#exclusions').innerHTML='<table><thead><tr><th>Etapa ou motivo</th><th>Registros</th></tr></thead><tbody>'+Object.entries(a.excluded).map(([k,v])=>`<tr><td>${esc(k)}</td><td>${v}</td></tr>`).join('')+`<tr><td>Base válida antes dos filtros</td><td>${a.baseN}</td></tr></tbody></table>`;
  $('#baseNote').textContent=`Nesta seleção: 33 respostas recebidas, ${a.baseN} incluídas antes dos filtros e ${a.n} no recorte. A análise principal exclui os três registros de pré-teste; a sensibilidade os inclui.`;
  $('#sourceInfo').textContent='Snapshot de 26/11/2026, planilha “G2 — IA na análise de dados (respostas)”. Amostra principal: 26; sensibilidade: 29; total recebido: 33.';
  $('#suppression').innerHTML=a.suppressed?'<div class="notice">Menos de cinco participantes no recorte: gráficos e estatísticas segmentadas foram suprimidos. Amplie os filtros.</div>':'';
  for(const id of ['profile','frequency','activities','tools','likert','validation','errors','reliability','tests'])$('#'+id).innerHTML=a.suppressed?'<p class="sup">Recorte suprimido (n &lt; 5).</p>':'';
  if(a.suppressed){$('#qp1').textContent='QP1: recorte insuficiente para divulgação.';$('#alphaWarning').textContent='Amplie o recorte para examinar a consistência dos itens.';return;}
  for(const id of ['profile','frequency','activities','tools']){const c=a[id];bars('#'+id,c.counts,c.n);if(c.hidden)$('#'+id).innerHTML+='<p class="sup">Categorias com menos de cinco participantes foram suprimidas.</p>';}
  likert(a.scales);validation(a.scales);
  $('#reliability').innerHTML='<table><thead><tr><th>Conjunto</th><th>Casos completos</th><th>Alfa</th><th>Interpretação</th></tr></thead><tbody>'+a.reliability.map(r=>`<tr><td>${r.id} · ${r.label}</td><td>${r.n}</td><td>${fmt(r.alpha,3)}</td><td>${r.alpha===null?'Não estimado (n ou variância insuficiente)':r.alpha<.7?'Consistência baixa; priorizar itens':'Interpretar com as limitações da escala'}</td></tr>`).join('')+'</tbody></table>';
  const pr=a.reliability.find(r=>r.id==='PR');$('#alphaWarning').textContent=pr.alpha!==null&&pr.alpha<.7?'Produtividade com baixa consistência interna. As notas dos três itens variaram pouco em conjunto: economizar tempo, concluir mais tarefas e obter ganho após revisão são aspectos distintos. Priorize a análise de cada pergunta. O alfa não indica o percentual de respostas confiáveis.':'O alfa avalia consistência interna e não comprova validade. Varia conforme o recorte.';
  $('#qp1').textContent=`QP1 · ${a.users}/${a.n} participantes relataram uso de IA. ${a.frequent}/${a.n} relataram uso em três ou mais dias por semana.`;
  $('#tests').innerHTML='<table><thead><tr><th>Questão e associação</th><th>n</th><th>ρ</th><th>p bruto</th><th>p Holm</th><th>Leitura</th></tr></thead><tbody>'+a.tests.map(t=>`<tr><td>${t.qp} · ${t.qp==='QP2'?'Uso × produtividade':t.qp==='QP3'?'Uso × confiabilidade':'Validação × problemas após entrega'}</td><td>${t.n}</td><td>${fmt(t.rho,3)}</td><td>${fmt(t.p,4)}</td><td>${fmt(t.p_holm,4)}</td><td>${t.p===null?'Não estimado':t.p_holm<=.05?'Associação estatística exploratória':'Evidência insuficiente de associação'}</td></tr>`).join('')+'</tbody></table>';
 }catch(e){if(token!==serial)return;$('#status').classList.add('error');$('#status').textContent='Falha ao carregar os dados. Confira a conexão e tente novamente.';const b=document.createElement('button');b.id='retry';b.textContent='Tentar novamente';b.onclick=update;$('#status').appendChild(b);}
 finally{if(token===serial)document.querySelectorAll('.controls select').forEach(x=>x.removeAttribute('aria-busy'));}
}
document.querySelectorAll('nav button').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('nav button,.page').forEach(e=>e.classList.remove('active'));b.classList.add('active');$('#'+b.dataset.tab).classList.add('active');const titles={overview:'O que os participantes relatam',perceptions:'Ganhos percebidos e verificação',research:'Associações, evidências e limites',methods:'Como os dados foram tratados'};$('#pageTitle').textContent=titles[b.dataset.tab];}));
for(const id of ['sample','experience','area'])$('#'+id).addEventListener('change',update);
$('#reset').addEventListener('click',()=>{$('#experience').value='all';$('#area').value='all';$('#sample').value='main';update();});$('#print').addEventListener('click',()=>window.print());
const tabs=[...document.querySelectorAll('nav button')];
function activeIndex(){return tabs.findIndex(b=>b.classList.contains('active'));}
function go(delta){const i=Math.max(0,Math.min(tabs.length-1,activeIndex()+delta));tabs[i].click();window.scrollTo({top:0,behavior:'smooth'});}
function syncBar(){const i=activeIndex();$('#slideNumber').textContent=`${i+1} / ${tabs.length} · ${tabs[i].textContent}`;$('#prevTab').disabled=i===0;$('#nextTab').disabled=i===tabs.length-1;}
tabs.forEach(b=>b.addEventListener('click',syncBar));
$('#prevTab').onclick=()=>go(-1);$('#nextTab').onclick=()=>go(1);
function exitPresent(){document.body.classList.remove('presenting');if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});}
$('#present').onclick=()=>{document.body.classList.add('presenting');syncBar();document.documentElement.requestFullscreen?.().catch(()=>{});};
$('#exitPresent').onclick=exitPresent;
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)document.body.classList.remove('presenting');});
document.addEventListener('keydown',e=>{if($('#guideDialog').open)return;if(e.altKey&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();go(e.key==='ArrowRight'?1:-1);}if(e.key==='Escape'&&!document.fullscreenElement)exitPresent();});
$('#guide').onclick=()=>$('#guideDialog').showModal();$('#closeGuide').onclick=()=>$('#guideDialog').close();
update();
