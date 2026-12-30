/* Página FIT Asset Reliability: conteúdo e cálculos do documento do cliente (exemplo inicial com números redondos, ilustrativos) */
(function(){
const $=id=>document.getElementById(id);
const methods=[["Diagnóstico e contextualização","Função, fronteiras, condições de uso, histórico e linha de base."],["Estruturação técnica","Hierarquia, cadastro, componentes, BOM e perfil de catálogo."],["Inteligência de dados","Falhas, intervenções, inspeções, custos e contexto operacional."],["Criticidade e riscos","Probabilidade, consequências, vulnerabilidades e prioridades."],["Engenharia de confiabilidade","FMEA/FMECA, RCA, FTA, FRACAS, Weibull, RAM e RBD."],["Monitoramento da condição","Inspeção, preditiva, curva P–F e índice de saúde dos ativos."],["Estratégias de manutenção","RCM, táticas sob condição, restauração, substituição e redesign."],["Avaliação técnico-econômica","OPEX, CAPEX, LCC, TCO e alternativas de intervenção."],["Plano de ação","Priorizar risco, impacto, viabilidade, responsáveis e prazos."],["Otimização e sustentação","Indicadores, eficácia, padronização e melhoria contínua."]];
$('method').innerHTML=methods.map((x,i)=>`<article class="f-step"><div class="f-num">${String(i+1).padStart(2,'0')}</div><div><h3>${x[0]}</h3><p>${x[1]}</p></div></article>`).join('');
const cond=[["P4","#258b59","Condição normal","Operar dentro dos padrões; executar rotinas preventivas, inspeções e lubrificação.","Manter padrão"],["P3","#78952c","Degradação inicial","Investigar desvios, confirmar mecanismo de falha e intensificar o acompanhamento conforme risco.","Diagnosticar"],["P2","#b88b12","Falha potencial","Confirmar condição detectável; avaliar evolução, risco e janela P–F. Planejar recursos e intervenção.","Planejar"],["P1","#da7625","Condição crítica","Avaliar risco imediatamente; priorizar intervenção ou parada segura conforme critérios homologados.","Intervir"],["P0","#c43f3f","Falha funcional","Perda total ou parcial da função requerida. Recuperar com segurança, investigar causa e realimentar estratégia.","Recuperar"]];
$('conditions').innerHTML=cond.map(x=>`<article class="f-pf-stage" style="--c:${x[1]}"><b>${x[0]}</b><h3>${x[2]}</h3><p>${x[3]}</p><strong>${x[4]}</strong></article>`).join('')+'<p class="f-note f-pf-isa">ISA — Índice de Saúde dos Ativos: consolida a condição dos componentes considerando criticidade, cobertura e qualidade dos dados. Os limites P4–P0 devem ser definidos para cada modo de falha e ativo.</p>';
const assets=[["FIT Belt Conveyor","Transportadores de correia","Correias, roletes, cavaletes, tambores, esticamento, acionamentos, estruturas, instrumentos de segurança e sistemas elétricos de partida.","Movimentação"],["FIT Stockyard Machines","Máquinas de pátio de minério","Empilhadeiras, recuperadoras e empilhadeiras-recuperadoras.","Movimentação"],["FIT Shiploader & Unloader","Carregadores e descarregadores de navios","Integridade e confiabilidade dos sistemas portuários.","Movimentação"],["FIT Crane","Pontes rolantes e guindastes","Elevação, translação, freios e acionamentos.","Movimentação"],["FIT Gearbox","Redutores industriais","Engrenagens, rolamentos, lubrificação e desgaste.","Mecânica"],["FIT Electric Motor","Motores elétricos","Isolamento, enrolamentos, rolamentos e eficiência.","Elétrica"],["FIT Transformer","Transformadores elétricos","Isolamento, óleo, temperatura e carregamento.","Elétrica"],["FIT Switchgear","Painéis, cubículos e disjuntores","Distribuição, proteção, manobra e isolamento.","Elétrica"],["FIT UPS & Battery","UPS e bancos de baterias","Autonomia, capacidade, degradação e continuidade.","Elétrica"],["FIT Automation & Instrumentation","Automação, instrumentação e controle","Sensores, redes industriais e sistemas de controle.","Automação"],["FIT Structural Integrity","Integridade de estruturas metálicas","Corrosão, fadiga, trincas e deformações.","Integridade"],["FIT Pelletizing","Sistemas de pelotização","Confiabilidade dos equipamentos e sistemas de processo.","Processo"]];
const categories=["Todas",...new Set(assets.map(a=>a[3]))];function renderAssets(cat){$('assets').innerHTML=assets.filter(a=>cat==="Todas"||a[3]===cat).map(a=>`<article class="f-asset"><small>${a[3]}</small><h3>${a[0]}</h3><p><strong>${a[1]}</strong><br>${a[2]}</p>${a[0]==="FIT Belt Conveyor"?'<a class="f-belt-link" href="#fit-belt">Ver escopo técnico completo</a>':""}</article>`).join('');document.querySelectorAll('.f-filter').forEach(b=>{b.classList.toggle('active',b.dataset.cat===cat);b.setAttribute('aria-pressed',b.dataset.cat===cat)})}
$('filters').innerHTML=categories.map(c=>`<button class="f-filter" data-cat="${c}" aria-pressed="false">${c}</button>`).join('');$('filters').onclick=e=>{if(e.target.matches('button'))renderAssets(e.target.dataset.cat)};renderAssets("Todas");
const money=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:2,minimumFractionDigits:2});
const num=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2});
const brFmt=new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2});
const brMoneyEntry=new Intl.NumberFormat('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const currencyFields=new Set(['maintenance','emergency','hourcost','historic-loss','investment','annual']);
const localizedIds=new Set(['maintenance','scheduled','failures','hours','emergency','hourcost','historic-loss','reported-mtbf','reported-mttr','target-failures','target-hours','investment','annual']);
function parseBR(raw){const v=String(raw).trim();if(v==='')return NaN;if(!/^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$/.test(v))return NaN;return Number(v.replace(/\./g,'').replace(',','.'))}
const val=id=>localizedIds.has(id)?parseBR($(id).value):Number($(id).value);
function put(id,value){$(id).value=value===''?'':(localizedIds.has(id)?(currencyFields.has(id)?brMoneyEntry:brFmt).format(value):value);}
function formatInput(id){const x=val(id);if(Number.isFinite(x))put(id,x);}

const isEntered=id=>$(id).value.trim()!=='';
const int=n=>Math.round(n);
const round2=n=>Math.round(n*100)/100;
const m=n=>Number.isFinite(n)?money.format(n):'—';
const n=(v,u='')=>Number.isFinite(v)?num.format(v)+u:'N/A';
const pc=v=>n(v,'%');
const pctChange=(a,b)=>a!==null&&b!==null&&a!==0?(b-a)/a*100:null;
const difference=(a,b)=>a===null||b===null||a===0?'N/A':(b-a>0?'+':'')+pc(pctChange(a,b));
const initial={maintenance:10000000,scheduled:8760,failures:40,hours:200,emergency:2000000,hourcost:50000,'historic-loss':'',realization:0,'reported-mtbf':'','reported-mttr':'',reduction:30,'target-failures':28,'duration-reduction':40,'target-hours':120,saving:0,investment:300000,annual:60000};
function getScenario(){
 const H=val('scheduled'), bN=val('failures'), bD=val('hours'), tN=val('target-failures'), tD=val('target-hours'), budget=val('maintenance'), emergency=val('emergency'), hourly=val('hourcost'), rate=val('saving')/100, inv=val('investment'), annual=val('annual'), historical=isEntered('historic-loss')?val('historic-loss'):null, recovery=val('realization')/100;
 const bMTBF=bN>0?(H-bD)/bN:null, bMTTR=bN>0?bD/bN:null, tMTBF=tN>0?(H-tD)/tN:null, tMTTR=tN>0?tD/tN:null;
 const bAvailability=H>0?(H-bD)/H*100:null,tAvailability=H>0?(H-tD)/H*100:null;
 const costPer=bN>0?emergency/bN:0, targetCost=tN*costPer*(1-rate), econ=emergency-targetCost, hoursSaved=bD-tD, theoretical=hoursSaved*hourly, historicalCap=historical===null?null:(bD>0?historical*hoursSaved/bD:0), eligible=historicalCap===null?theoretical:Math.min(theoretical,historicalCap), loss=eligible*recovery, directNet=econ-annual, net=directNet+loss;
 return {H,bN,bD,tN,tD,budget,emergency,hourly,rate,inv,annual,bMTBF,bMTTR,tMTBF,tMTTR,bAvailability,tAvailability,costPer,targetCost,econ,hoursSaved,theoretical,historicalCap,eligible,historical,recovery,loss,directNet,net,roiDirect:inv>0?(directNet-inv)/inv*100:null,paybackDirect:directNet>0?inv/directNet*12:null,first:net-inv,budgetNew:budget-econ,budgetFit:budget-econ+annual,roi:inv>0?(net-inv)/inv*100:null,payback:net>0?inv/net*12:null};
}
function write(id,v){$(id).textContent=v}
function setTargetCount(source){
 const b=val('failures');
 if(!Number.isFinite(b)||b<0)return;
 if(source==='target-failures'){
   const t=val('target-failures');
   if(b>0&&t>=0&&t<=b)$('reduction').value=round2(100*(1-t/b));
   else if(b===0&&t===0)$('reduction').value=0;
 }else{
   put('target-failures',int(b*(1-val('reduction')/100)));
 }
 $('target-failures').max=b;
 if(val('target-failures')===0){put('target-hours',0);$('duration-reduction').value=val('hours')>0?100:0;}
}
function setTargetHours(source){
 const b=val('hours');
 if(!Number.isFinite(b)||b<0)return;
 if(source==='target-hours'){
   const t=val('target-hours');
   if(b>0&&t>=0&&t<=b)$('duration-reduction').value=round2(100*(1-t/b));
   else if(b===0&&t===0)$('duration-reduction').value=0;
 }else{
   put('target-hours',val('target-failures')===0?0:round2(b*(1-val('duration-reduction')/100)));
 }
 $('target-hours').max=b;
}
function calculate(){
 const d=getScenario(),err=[];
 const numeric=['maintenance','scheduled','failures','hours','emergency','hourcost','reduction','target-failures','duration-reduction','target-hours','saving','investment','annual'];
 if(numeric.some(id=>!isEntered(id)||!Number.isFinite(val(id))||val(id)<0))err.push('Preencha todos os campos obrigatórios com valores numéricos não negativos.');
 if(isEntered('historic-loss')&&(!Number.isFinite(d.historical)||d.historical<0))err.push('Informe a perda anual histórica no formato brasileiro ou deixe o campo vazio.');
 if(!Number.isInteger(d.bN)||!Number.isInteger(d.tN))err.push('O número de paradas deve ser inteiro.');
 if(d.H<=0)err.push('Informe horas requeridas maiores que zero.');
 if(d.bD>d.H)err.push('As horas de parada não podem exceder as horas requeridas.');
 if(d.tN>d.bN||d.tD>d.bD)err.push('O cenário de redução deve ter menos ou igual número de eventos e horas de parada que o baseline.');
 if(d.bN===0&&(d.bD>0||d.emergency>0))err.push('Baseline sem falhas deve ter zero horas de parada e zero custo corretivo emergencial.');
 if(d.tN===0&&d.tD>0)err.push('Cenário sem falhas deve ter zero horas de parada.');
 if(d.emergency>d.budget)err.push('O custo corretivo histórico deve estar contido no orçamento de referência. Revise o baseline para evitar orçamento projetado incoerente.');
 const red=d.bN>0?100*(1-d.tN/d.bN):0,dur=d.bD>0?100*(1-d.tD/d.bD):0;
 write('reduction-label',pc(red));write('duration-label',pc(dur));write('saving-label',pc(d.rate*100));write('realization-label',pc(d.recovery*100));
 write('base-mtbf',n(d.bMTBF,' h'));write('base-mttr',n(d.bMTTR,' h'));write('new-mtbf',n(d.tMTBF,' h'));write('new-mttr',n(d.tMTTR,' h'));
 const diffs=[];
 [['reported-mtbf',d.bMTBF,'MTBF'],['reported-mttr',d.bMTTR,'MTTR']].forEach(([id,computed,label])=>{if(isEntered(id)){if(!Number.isFinite(val(id))||val(id)<0)diffs.push(label+' informado inválido.');else if(computed===null||Math.abs(val(id)-computed)>Math.max(.05,Math.abs(computed)*.01))diffs.push(label+' informado diverge do cálculo histórico.')}});
 write('baseline-check',diffs.length?diffs.join(' ')+' Verifique o escopo ou use o botão para reconstruir as horas.':'Os indicadores informados são opcionais. O cálculo utiliza horas e número de eventos; use o botão se quiser reconstruir as horas a partir dos indicadores.');
 $('sim-error').hidden=err.length===0;$('sim-error').textContent=err.join(' ');$('sim-output').hidden=err.length>0;
 if(err.length)return;
 write('economy',m(d.econ));write('loss-theoretical',m(d.theoretical));write('loss-eligible',m(d.eligible));write('loss',m(d.loss));write('roi-direct',pc(d.roiDirect));write('payback-direct',n(d.paybackDirect,' meses'));write('direct-net',m(d.directNet));write('net',m(d.net));write('budget-saving',d.budget>0?pc(d.econ/d.budget*100):'N/A');write('first-year',m(d.first));write('roi',pc(d.roi));write('payback',n(d.payback,' meses'));
 write('loss-explanation',n(d.bD,' h')+' − '+n(d.tD,' h')+' = '+n(d.hoursSaved,' h')+' evitadas × '+m(d.hourly)+'/h = '+m(d.theoretical)+' de exposição potencial bruta. '+(d.historicalCap===null?'Sem teto histórico informado.':'Teto proporcional histórico: '+m(d.historicalCap)+'.')+' Benefício recuperável = '+m(d.eligible)+' × '+pc(d.recovery*100)+' = '+m(d.loss)+'.');
 $('loss-rows').innerHTML=[['Horas evitadas',n(d.hoursSaved,' h')],['Perda incremental potencial por hora',m(d.hourly)+'/h'],['Exposição potencial bruta evitada',m(d.theoretical)],['Perda histórica comprovada (anual)',d.historical===null?'Não informada':m(d.historical)],['Teto proporcional histórico evitável',d.historicalCap===null?'Não informado':m(d.historicalCap)],['Perda elegível',m(d.eligible)],['Fator de recuperação econômica',pc(d.recovery*100)],['Benefício operacional recuperável estimado',m(d.loss)]].map(([a,b])=>`<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join('');
 const rows=[
 ['Horas requeridas de operação',d.H,d.H,n,' h'],
 ['Paradas corretivas emergenciais',d.bN,d.tN,n,''],
 ['Horas de parada emergencial',d.bD,d.tD,n,' h'],
 ['Horas efetivas de operação',d.H-d.bD,d.H-d.tD,n,' h'],
 ['MTBF — tempo médio entre falhas',d.bMTBF,d.tMTBF,n,' h'],
 ['MTTR — tempo médio por evento',d.bMTTR,d.tMTTR,n,' h'],
 ['Disponibilidade associada às corretivas',d.bAvailability,d.tAvailability,n,'%','pp'],
 ['Custo médio por evento',d.bN>0?d.costPer:null,d.tN>0?d.targetCost/d.tN:null,m,''],
 ['Custo direto corretivo emergencial',d.emergency,d.targetCost,m,''],
 ['Exposição operacional teórica',d.bD*d.hourly,d.tD*d.hourly,m,''],
 ['Orçamento de manutenção (sem FIT recorrente)',d.budget,d.budgetNew,m,''],
 ['Orçamento de manutenção (com FIT recorrente)',d.budget,d.budgetFit,m,'']
 ];
 $('sim-rows').innerHTML=rows.map(([label,a,b,fmt,u,pp])=>{const v=pp?(a===null||b===null?'N/A':(b-a>0?'+':'')+n(b-a,' p.p.')):difference(a,b);return `<tr><th scope="row">${label}</th><td>${a===null?'N/A':fmt(a,u)}</td><td>${b===null?'N/A':fmt(b,u)}</td><td>${v}</td></tr>`}).join('');
 $('sim-bars').innerHTML=[['Paradas emergenciais',d.bN,d.tN,n],['Horas de parada',d.bD,d.tD,x=>n(x,' h')],['Custo direto emergencial',d.emergency,d.targetCost,m]].map(([label,a,b,fmt])=>{const max=Math.max(a,b,1);return `<div class="f-sim-bar-group"><strong>${label}</strong><div class="f-sim-bar-line"><span>Baseline</span><div class="f-sim-bar-track"><div style="width:${100*a/max}%;background:#7892a3"></div></div><b>${fmt(a)}</b></div><div class="f-sim-bar-line"><span>Projetado</span><div class="f-sim-bar-track"><div style="width:${100*b/max}%;background:#F26A1B"></div></div><b>${fmt(b)}</b></div></div>`}).join('');
}
$('reduction').step='any';$('duration-reduction').step='any';
document.querySelectorAll('#simulador input').forEach(x=>x.addEventListener('input',()=>{
 const id=x.id;
 if(id==='reduction'||id==='failures'||id==='target-failures'){setTargetCount(id);if(val('target-failures')===0){put('target-hours',0);$('duration-reduction').value=val('hours')>0?100:0}}
 if(id==='hours'||id==='duration-reduction'||id==='target-hours')setTargetHours(id);
 calculate();
}));
$('use-indicators').onclick=()=>{
 const b=val('failures'),mtbf=val('reported-mtbf'),mttr=val('reported-mttr');
 if(!isEntered('reported-mtbf')||!isEntered('reported-mttr')||!Number.isInteger(b)||b<=0||!Number.isFinite(mtbf)||!Number.isFinite(mttr)||mtbf<0||mttr<0||mtbf+mttr<=0){write('baseline-check','Informe MTBF e MTTR válidos e uma quantidade de falhas maior que zero.');return}
 put('scheduled',round2(b*(mtbf+mttr)));put('hours',round2(b*mttr));setTargetHours('hours');calculate();
};
$('reset-sim').onclick=()=>{Object.entries(initial).forEach(([id,v])=>put(id,v));setTargetCount('reduction');setTargetHours('duration-reduction');calculate()};
Object.entries(initial).forEach(([id,v])=>put(id,v));
localizedIds.forEach(id=>$(id).addEventListener('blur',()=>{formatInput(id);calculate()}));
setTargetCount('reduction');setTargetHours('duration-reduction');calculate();
let matrix='<div></div>'+[1,2,3,4,5].map(x=>`<div class="f-axis">${x}</div>`).join('');for(let p=5;p>=1;p--){matrix+=`<div class="f-axis">${p}</div>`;for(let i=1;i<=5;i++){let n=p*i,c=n<=4?'#60b77c':n<=9?'#eac64d':n<=16?'#ee923a':'#d75b54';matrix+=`<div class="f-cell" style="background:${c}" title="Probabilidade ${p}, impacto ${i}, risco ${n}">${n}</div>`}}$('matrix').innerHTML=matrix;
const kpis=[["↑","Disponibilidade física e operacional"],["↑","MTBF e confiabilidade R(t)"],["↓","MTTR e taxa de falhas"],["↑","Índice de Saúde dos Ativos"],["↓","Paradas não programadas"],["↓","Perdas e recorrência de falhas"],["↑","Manutenção planejada"],["↑","Prontidão de sobressalentes"],["↓","Custo por unidade produzida"],["↔","LCC e TCO otimizados"],["↓","Exposição a riscos críticos"],["↑","Maturidade de Gestão de Ativos"]];$('kpi').innerHTML=kpis.map(x=>`<div><b>${x[0]}</b><span>${x[1]}</span></div>`).join('');
$('standards').innerHTML=["ISO 55000 / 55001 / 55002","IAM / GFMAM","ISO 14224 (adaptada)","ISO 31000","IEC 60812","IEC 61025","IEC 61078","SAE JA1011 / JA1012","ISO 17359","FMEA / FMECA","RCM","RCA / FRACAS","Weibull / LDA / RGA","RAM / RBD","Lean Six Sigma","LCC / TCO"].map(x=>`<span>${x}</span>`).join('');

})();
