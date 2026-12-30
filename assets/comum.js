/* Assistente virtual, formulário e cookies: usado na página inicial e nas páginas de serviço */
function preencher(d){const g=i=>document.getElementById(i);
 if(!g('cform')){try{sessionStorage.setItem('jet-pedido',JSON.stringify(d))}catch(e){}return}
 [['nome','cNome'],['empresa','cEmpresa'],['msg','cMsg'],['frente','cFrente']].forEach(([k,i])=>{if(d[k])g(i).value=d[k]});
 if(d.setor)[...g('cSetor').options].forEach(o=>{if(o.text===d.setor)g('cSetor').value=o.text});
 setTimeout(()=>g('cNome').focus({preventScroll:true}),450)}
(function(){try{const d=sessionStorage.getItem('jet-pedido');if(d&&document.getElementById('cform')){sessionStorage.removeItem('jet-pedido');preencher(JSON.parse(d))}}catch(e){}})();

/* ---------- assistente virtual ---------- */
(function(){
const $=s=>document.querySelector(s);
const fab=$('#botFab'),bot=$('#bot'),log=$('#botLog'),teaser=$('#botTeaser'),inp=$('#botIn'),status=$('#botStatus');
let started=false,busy=false,lead=null,calc=null;
const MENU=[['Conhecer as soluções','servicos'],['Fazer um diagnóstico preliminar','problemas'],['Melhorar a confiabilidade dos ativos','confiab'],['Calcular indicadores','calc'],['Reduzir custos de manutenção','custos'],['Conhecer a metodologia FIT','fit'],['Tirar uma dúvida técnica','duvida'],['Falar com um especialista','visita']];
const BACK=[['Falar com um especialista','visita'],['Fazer o diagnóstico completo','diagnostico'],['Voltar ao menu','menu']];
const S=u=>'/servicos/'+u+'/';
/* h = aba do site (servicos, contato...) ou caminho (/servicos/...) */
const go=h=>{if(h[0]==='/'){location.href=h;return}if(document.querySelector('.page'))location.hash=h;else location.href='/#'+h};
const pg=(l,u)=>[[l,'>'+u],['Falar com um especialista','visita'],['Voltar ao menu','menu']];
/* problema informado > solução indicada (tabela da especificação do assistente) */
const PROB={
 'p-corr':['Muitas corretivas emergenciais',['Quando a urgência vira rotina, a manutenção perde o controle e o custo cresce sem aparecer no orçamento.','O caminho é um <b>diagnóstico de confiabilidade</b> com Pareto de perdas, <b>RCA</b> das falhas recorrentes, <b>RCM</b> e revisão das estratégias de manutenção.','Para avaliar o seu caso, ajuda saber: quais ativos mais param, quantas paradas por ano e quantas horas cada uma dura.'],'engenharia-de-confiabilidade'],
 'p-mtbf':['MTBF baixo',['MTBF baixo pede olhar os <b>modos de falha dominantes</b>: FMEA/FMECA nos ativos críticos e eliminação das falhas que se repetem.','Você tem histórico de falhas por ativo? É com ele que a análise começa.'],'fmea-fmeca'],
 'p-mttr':['MTTR alto',['Reparo demorado quase nunca é só execução. Avaliamos <b>mantenabilidade</b>, prontidão, recursos, planejamento e <b>MRO</b>.','Vale separar no histórico o tempo de espera (peça, liberação, equipe) do tempo de reparo.'],'consultoria-pcm'],
 'p-disp':['Disponibilidade insuficiente',['Aqui entram a metodologia <b>FIT</b>, a modelagem <b>RAM</b>, a análise de gargalos e o plano de recuperação.','Primeiro comparamos a capacidade de projeto, a capacidade real e o que a operação precisa entregar.'],'fit-asset-reliability'],
 'p-custo':['Custo de manutenção alto',['Começamos pelo <b>baseline</b> e pelo Pareto de custos. Depois avaliamos OPEX, <b>LCC</b>, TCO e a eficiência da operação.','A ideia é cortar perda, não cortar manutenção.'],'gestao-de-ativos-iso-55001'],
 'p-corre':['Falhas em transportadores',['Para correias, usamos o <b>FIT Belt Conveyor</b>: correia, roletes, tambores, acionamento, proteções, elétrica e estrutura.','Para entender melhor: quantos transportadores são, qual a disponibilidade hoje e quais componentes mais falham?'],'fit-asset-reliability'],
 'p-navio':['Baixa capacidade de embarque',['Indicamos o <b>FIT Shiploader</b>, com análise do sistema inteiro e das restrições da operação.'],'fit-asset-reliability'],
 'p-insp':['Falta de inspeção ou monitoramento',['Dá para começar pela <b>inspeção sensitiva e preditiva</b> e evoluir para um <b>Centro de Monitoramento Integrado</b>, com dados, alarmes e saúde dos ativos no mesmo lugar.'],'manutencao-preditiva'],
 'p-matur':['Baixa maturidade de gestão',['O ponto de partida é o diagnóstico pela <b>ISO 55001/IAM</b> e um plano de evolução. O simulador do site já dá uma primeira leitura, de 0 a 5.'],'gestao-de-ativos-iso-55001'],
 'p-prod':['Baixa produtividade',['Usamos <b>Lean Manufacturing, WCM e Six Sigma</b> para achar a perda no processo e padronizar a solução.'],'lean-six-sigma-wcm'],
 'p-obso':['Ativos obsoletos',['A decisão sai da análise do <b>ciclo de vida</b> e dos riscos: recuperar, modernizar ou substituir.'],'gestao-de-ativos-iso-55001']};
/* glossário: [palavras-chave, explicação, página] */
const GLOS=[
 [['mtbf'],'<b>MTBF</b> é o tempo médio entre falhas: horas em operação ÷ número de falhas. Quanto maior, melhor.','engenharia-de-confiabilidade'],
 [['mttr'],'<b>MTTR</b> é o tempo médio para reparo: horas de reparo ÷ número de falhas. Quanto menor, melhor.','engenharia-de-confiabilidade'],
 [['oee'],'<b>OEE</b> é a eficiência global do equipamento: disponibilidade × performance × qualidade.','lean-six-sigma-wcm'],
 [['weibull','lda'],'<b>Weibull / LDA</b> analisa dados de vida para mostrar se a falha é infantil, aleatória ou por desgaste. Isso define a estratégia de manutenção.','engenharia-de-confiabilidade'],
 [['crow','amsaa','rga'],'<b>Crow-AMSAA / RGA</b> mostra se a confiabilidade de um sistema reparável está melhorando ou piorando ao longo do tempo.','engenharia-de-confiabilidade'],
 [['ram','rbd'],'<b>RAM / RBD</b> modela confiabilidade, disponibilidade e mantenabilidade do sistema inteiro e mostra onde está o gargalo.','engenharia-de-confiabilidade'],
 [['fta','eta','arvore de falha'],'<b>FTA</b> parte da falha e busca as combinações de causas. <b>ETA</b> parte do evento e mapeia as consequências.','engenharia-de-confiabilidade'],
 [['curva p','p-f','pf','p–f'],'A <b>curva P–F</b> mostra o intervalo entre a falha potencial, que já dá para detectar, e a falha funcional. É a janela para planejar.','fit-asset-reliability'],
 [['isa','indice de saude','saude do ativo','saude dos ativos'],'O <b>ISA</b>, Índice de Saúde dos Ativos, resume a condição dos componentes considerando criticidade e qualidade dos dados. A condição vai de P4 (normal) a P0 (falha).','fit-asset-reliability'],
 [['fmea','fmeca','modo de falha'],'<b>FMEA</b> lista como cada componente pode falhar, o efeito e a prioridade. A <b>FMECA</b> acrescenta a criticidade.','fmea-fmeca'],
 [['rcm','centrada'],'<b>RCM</b> define a tática certa para cada modo de falha: preditiva, preventiva, reprojeto ou operar até falhar.','implantacao-rcm'],
 [['fracas'],'<b>FRACAS</b> é o ciclo fechado de registrar a falha, analisar, agir e conferir se ela parou de acontecer.','analise-causa-raiz-rca'],
 [['samp'],'<b>SAMP</b> é o plano estratégico que liga os objetivos da empresa aos planos de gestão de ativos, dentro da ISO 55001.','gestao-de-ativos-iso-55001'],
 [['lcc','tco','ciclo de vida','capex','opex'],'<b>LCC</b> soma tudo o que o ativo custa na vida útil: compra, energia, manutenção, falhas e descarte. O <b>TCO</b> olha o custo total de propriedade. Juntos, orientam OPEX e CAPEX.','gestao-de-ativos-iso-55001'],
 [['criticidade'],'<b>Criticidade</b> classifica os ativos por probabilidade e consequência da falha: segurança, meio ambiente, produção e custo.','engenharia-de-confiabilidade'],
 [['roi','payback'],'<b>ROI</b> compara o benefício líquido com o investimento. <b>Payback</b> é o tempo para recuperar o valor investido. O simulador FIT calcula os dois.','fit-asset-reliability'],
 [['mro','sobressalente','estoque'],'<b>MRO</b> são os materiais e sobressalentes da manutenção. O estoque certo sai da criticidade, da curva ABC, do lead time e do risco de ruptura.','consultoria-pcm'],
 [['vibra'],'A <b>análise de vibração</b> detecta desbalanceamento, desalinhamento, folgas e defeitos de rolamento em máquinas rotativas.','manutencao-preditiva'],
 [['termogra'],'A <b>termografia</b> mostra pontos quentes em painéis, conexões e mancais antes da falha.','manutencao-preditiva'],
 [['oleo','lubrific'],'A <b>análise de óleo</b> avalia o lubrificante, a contaminação e o desgaste interno do equipamento.','manutencao-preditiva'],
 [['ultrassom'],'O <b>ultrassom</b> capta sinais precoces de falha em rolamentos, vazamentos e descargas elétricas.','manutencao-preditiva'],
 [['sensitiva'],'A <b>inspeção sensitiva</b> usa rota e critério para captar ruído, vazamento, folga e aquecimento no dia a dia.','manutencao-preditiva'],
 [['cmi','monitoramento','iot','sensor','4.0'],'O <b>Centro de Monitoramento Integrado</b> reúne sensores, inspeções e alarmes para acompanhar a saúde dos ativos e acionar o PCM na hora certa.','monitoramento-de-ativos'],
 [['wcm','tpm','lean','six sigma','dmaic','5s','vsm','kaizen'],'<b>WCM, TPM, Lean e Six Sigma</b> atacam perdas e variação do processo com método, padrão e envolvimento da operação.','lean-six-sigma-wcm'],
 [['spi','cpi'],'<b>SPI</b> e <b>CPI</b> medem prazo e custo de projetos. Abaixo de 1, o projeto está atrasado ou acima do custo previsto.','consultoria-pcm'],
 [['aderencia'],'<b>Aderência à programação</b> é a parcela dos serviços programados que foi executada no período.','consultoria-pcm']];
const CALC={
 mtbf:['MTBF',['Quantas <b>horas em operação</b> no período?','Quantas <b>falhas</b> aconteceram no período?'],([h,f])=>f>0?`MTBF = ${nf(h)} ÷ ${nf(f)} = <b>${nf(h/f)} h</b>`:'Sem falhas no período, o MTBF não pode ser calculado por divisão.'],
 mttr:['MTTR',['Quantas <b>horas de reparo</b> no período, somando todas as falhas?','Quantas <b>falhas</b> aconteceram no período?'],([h,f])=>f>0?`MTTR = ${nf(h)} ÷ ${nf(f)} = <b>${nf(h/f)} h</b>`:'Sem falhas no período, o MTTR não pode ser calculado por divisão.'],
 disp:['Disponibilidade',['Quantas <b>horas requeridas</b> de operação no período?','Quantas <b>horas parado</b> por manutenção no mesmo período?'],([h,p])=>h>0&&p<=h?`Disponibilidade = (${nf(h)} − ${nf(p)}) ÷ ${nf(h)} = <b>${nf((h-p)/h*100)}%</b>`:'As horas parado não podem passar das horas requeridas. Confira os números e tente de novo.'],
 oee:['OEE',['Qual a <b>disponibilidade</b>, em %?','Qual a <b>performance</b>, em %?','Qual a <b>qualidade</b>, em %?'],([a,b,c])=>Math.max(a,b,c)<=100?`OEE = ${nf(a)}% × ${nf(b)}% × ${nf(c)}% = <b>${nf(a*b*c/1e4)}%</b>`:'Use percentuais de 0 a 100. Confira os números e tente de novo.']};
const nf=v=>v.toLocaleString('pt-BR',{maximumFractionDigits:2});
const num=t=>{t=t.replace(/[^\d.,]/g,'');if(!t)return NaN;t=/,/.test(t)?t.replace(/\./g,'').replace(',','.'):/^\d{1,3}(\.\d{3})+$/.test(t)?t.replace(/\./g,''):t;return Number(t)};
const F={
 menu:{say:['Em que mais posso ajudar?'],q:MENU},
 start:{say:['Olá! Sou o assistente virtual da <b>Jeff.Eng.Tec</b>.','Como posso ajudar você a melhorar a <b>performance, a confiabilidade e a gestão</b> dos seus ativos?'],q:MENU},
 servicos:{say:['Trabalhamos do chão de fábrica à diretoria:\n• <b>Engenharia de manutenção</b>: PCM, OS, backlog e planos\n• <b>Confiabilidade</b>: RCA, criticidade, FMEA e RCM\n• <b>Gestão de ativos</b>: ISO 55001 e custo do ciclo de vida\n• <b>Inspeção e monitoramento</b>: sensitiva, preditiva e CMI\n• <b>Excelência operacional</b>: WCM, TPM e Lean Six Sigma\n• <b>FIT</b>: recuperação e performance de ativos críticos','Sobre qual quer saber mais?'],q:[['PCM e backlog','pcm'],['Falhas recorrentes (RCA)','rca'],['ISO 55001 e ciclo de vida','iso'],['Inspeção e monitoramento','insp'],['Bloqueio seguro (LOTO)','loto'],['FIT','fit'],['Abrir a página de serviços','pg-servicos']]},
 problemas:{say:['Vamos lá. Qual destes problemas mais aparece na sua planta hoje?'],q:Object.entries(PROB).map(([k,v])=>[v[0],k])},
 confiab:{say:['Confiabilidade começa por saber quais ativos param, por que param e quanto isso custa.','A partir daí entram <b>criticidade, FMEA, RCM, RCA</b> e as análises de dados de vida. O que mais pesa hoje?'],q:[['Falhas que se repetem','rca'],['MTBF baixo','p-mtbf'],['MTTR alto','p-mttr'],['Disponibilidade insuficiente','p-disp'],['Ver a página','>'+S('engenharia-de-confiabilidade')]]},
 calc:{say:['Qual indicador você quer calcular? Use dados do mesmo período e do mesmo ativo.'],q:[['MTBF','c-mtbf'],['MTTR','c-mttr'],['Disponibilidade','c-disp'],['OEE','c-oee'],['ROI e payback','c-roi'],['Voltar ao menu','menu']]},
 'c-roi':{say:['Para ROI e payback, o melhor caminho é o simulador FIT. Ele compara o seu histórico com o cenário projetado.'],q:pg('Abrir o simulador FIT',S('fit-asset-reliability')+'#simulador')},
 custos:{say:PROB['p-custo'][1],q:[['Simular o retorno','>'+S('fit-asset-reliability')+'#simulador'],['Falar com um especialista','visita'],['Voltar ao menu','menu']]},
 fit:{say:['<b>FIT Asset Reliability</b> é a nossa metodologia para conhecer a condição do ativo, antecipar falhas e recuperar capacidade.','São três frentes de destaque:\n• <b>FIT Belt Conveyor</b>: transportadores de correia\n• <b>FIT Stockyard Machines</b>: empilhadeiras e recuperadoras\n• <b>FIT Shiploader & Unloader</b>: carregadores e descarregadores de navios','Ela compara a capacidade de projeto, a capacidade real e o que o cliente precisa entregar. Daí sai a decisão de recuperar, otimizar ou reprojetar.'],q:pg('Abrir a página do FIT',S('fit-asset-reliability'))},
 duvida:{say:['Pode escrever a sua dúvida aqui embaixo. Explico termos como MTBF, FMEA, RCM, Weibull, curva P–F, LCC, WCM e ISO 55001.']},
 insp:{say:['A <b>inspeção sensitiva e preditiva</b> acha a falha potencial antes da parada: vibração, termografia, óleo e ultrassom.','No <b>Centro de Monitoramento Integrado</b>, dados, alarmes e saúde dos ativos ficam juntos e chegam ao PCM.'],q:pg('Ver inspeção e preditiva',S('manutencao-preditiva'))},
 pcm:{say:['No PCM a gente organiza o fluxo completo da OS: priorização, planejamento, kit, programação e encerramento com histórico.','O resultado esperado é mais trabalho planejado, backlog sob controle e aderência à programação medida.'],q:pg('Ver a página de PCM',S('consultoria-pcm'))},
 rca:{say:['Falha que se repete é dinheiro saindo todo mês. Fazemos <b>RCA</b> das falhas recorrentes com <b>FRACAS</b>: análise causal, plano de ação e verificação de eficácia.','Começamos pelo Pareto das grandes perdas para atacar primeiro os bad actors.'],q:pg('Ver a página de RCA',S('analise-causa-raiz-rca'))},
 iso:{say:['Estruturamos o sistema de gestão de ativos alinhado à <b>ISO 55001</b>: política, SAMP, planos e governança.','E apoiamos decisões de reformar ou substituir com <b>LCC/TOTEX</b>.'],q:pg('Ver gestão de ativos',S('gestao-de-ativos-iso-55001'))},
 loto:{say:['Segurança vem antes de qualquer melhoria. Padronizamos o <b>bloqueio de energias</b> com cartilha, etapas dentro da OS, autorização e verificação.','No nosso método ele é tratado como prioridade <b>imediata</b> da Onda 1.','Por aqui não autorizo intervenção nem libero equipamento. Isso é sempre com o responsável habilitado da sua planta.'],q:BACK},
 paradas:{say:PROB['p-corr'][1].slice(0,2).concat('Quer descobrir quanto essas paradas custam por ano?'),q:[['Simular o retorno','>'+S('fit-asset-reliability')+'#simulador'],['Fazer o diagnóstico completo','diagnostico'],['Falar com um especialista','visita'],['Ver o método em 3 ondas','pg-metodo']]},
 setores:{say:['Nossa experiência vem de dentro de operações de <b>siderurgia, mineração e portos</b>. Atendemos também <b>papel e celulose, energia</b> e outras indústrias com ativos críticos.','Atuamos em todo o Brasil e na América Latina, a partir de Campos dos Goytacazes-RJ.'],q:[['Ver cases por setor','pg-cases'],['Falar com um especialista','visita'],['Voltar ao menu','menu']]},
 quem:{say:['A Jeff.Eng.Tec é nova. A experiência por trás dela não é: são mais de <b>30 anos</b> em siderurgia, mineração e portos.','Integramos ISO 55001, WCM, Lean Six Sigma e Manutenção 4.0 para resolver problemas reais da operação.'],q:[['Ver quem somos','pg-quem-somos'],['Falar com um especialista','visita'],['Voltar ao menu','menu']]},
 preco:{say:['Cada projeto começa por um <b>diagnóstico</b> com visita técnica. O escopo e o investimento são definidos a partir do baseline da sua planta, sem pacote genérico.','Posso adiantar seu pedido de visita?'],q:[['Sim, agendar visita','visita'],['Primeiro, fazer o diagnóstico','diagnostico'],['Voltar ao menu','menu']]},
 garantia:{say:['Não prometemos percentual de ganho antes do diagnóstico. O potencial depende do baseline, do histórico de falhas e das condições da sua operação.','O que dá para fazer agora é simular um cenário com os seus números.'],q:[['Simular o retorno','>'+S('fit-asset-reliability')+'#simulador'],['Falar com um especialista','visita'],['Voltar ao menu','menu']]},
 diagnostico:{say:['Ótimo! Vou abrir o <b>Simulador de confiabilidade</b>. São 66 perguntas em 7 capítulos da ISO 55001. Você pode pular, voltar e ver o resultado parcial quando quiser. O plano de evolução sai ao concluir todas.'],after:()=>setTimeout(()=>go('simulador'),900),q:[['Voltar ao menu','menu']]},
 'pg-servicos':{say:['Abrindo a página de serviços.'],after:()=>go('servicos'),q:BACK},
 'pg-metodo':{say:['Abrindo o método em três ondas.'],after:()=>go('metodo'),q:BACK},
 'pg-cases':{say:['Abrindo os cases por setor.'],after:()=>go('cases'),q:BACK},
 'pg-quem-somos':{say:['Abrindo a página Quem somos.'],after:()=>go('quem-somos'),q:BACK},
 visita:{say:['Perfeito, vou preparar o seu pedido. São 6 perguntas rápidas e nada é enviado sem a sua confirmação.','Qual é o seu nome?'],ask:'nome'}
};
Object.entries(PROB).forEach(([k,v])=>{F[k]={say:v[1],q:pg('Ver a solução',S(v[2]))}});
const PAINS=['Paradas e falhas recorrentes','PCM e backlog sem controle','Segurança e bloqueio (LOTO)','Gestão de ativos e ISO 55001','Ainda não sei, quero um diagnóstico'];
const SECT=['Mineração','Portos e Terminais','Siderurgia de Aço','Energia','Papel e Celulose','Outra indústria'];
function add(cls,html){const d=document.createElement('div');d.className='msg '+cls;d.innerHTML=html;log.appendChild(d);log.scrollTop=log.scrollHeight;return d}
function quick(opts){const w=document.createElement('div');w.className='quick';opts.forEach(([l,k])=>{const b=document.createElement('button');b.type='button';b.textContent=l;b.onclick=()=>{if(busy)return;w.remove();add('u',l);handle(k,l)};w.appendChild(b)});log.appendChild(w);log.scrollTop=log.scrollHeight}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function say(lines){busy=true;status.textContent='digitando...';
  for(const l of lines){const t=document.createElement('div');t.className='typing';t.innerHTML='<span></span><span></span><span></span><em>digitando</em>';log.appendChild(t);log.scrollTop=log.scrollHeight;
    await wait(Math.min(2200,550+l.replace(/<[^>]+>/g,'').length*14));t.remove();add('b',l);await wait(250)}
  status.textContent='online agora';busy=false}
async function run(k){calc=null;if(k[0]==='>'){go(k.slice(1));quick(BACK);return}
  if(k.startsWith('c-')&&CALC[k.slice(2)]){calc={k:k.slice(2),v:[]};await say([CALC[calc.k][1][0]]);inp.focus();return}
  const n=F[k];if(!n)return;await say(n.say);if(n.after)n.after();if(n.ask){lead={step:n.ask};inp.focus();return}if(n.q)quick(n.q)}
async function handle(k,label){
  if(lead){return leadStep(label)}
  run(k)}
async function calcStep(v){const C=CALC[calc.k],n=num(v);
  if(!Number.isFinite(n)||n<0){await say(['Preciso de um número. Exemplo: 8.760 ou 12,5.']);inp.focus();return}
  calc.v.push(n);
  if(calc.v.length<C[1].length){await say([C[1][calc.v.length]]);inp.focus();return}
  const r=C[2](calc.v);calc=null;
  await say([r,'É uma conta simples, com os números que você informou. Para decidir, vale conferir a base de dados e o escopo com um especialista.']);
  quick([['Calcular outro','calc'],['Falar com um especialista','visita'],['Voltar ao menu','menu']])}
async function leadStep(v){
  const L=lead;
  if(L.step==='nome'){L.nome=v;L.step='empresa';await say([`Prazer, <b>${esc(v.split(' ')[0])}</b>! Em qual empresa você trabalha?`]);inp.focus();return}
  if(L.step==='empresa'){L.empresa=v;L.step='setor';await say(['E qual é o setor da planta?']);quick(SECT.map(x=>[x,'_']));return}
  if(L.step==='setor'){L.setor=v;L.step='dor';await say(['Qual é a maior dor da manutenção hoje?']);quick(PAINS.map(x=>[x,'_']));return}
  if(L.step==='dor'){L.dor=v;L.step='ativos';await say(['Quais ativos estão envolvidos e em que cidade fica a unidade?']);inp.focus();return}
  if(L.step==='ativos'){L.ativos=v;L.step='prazo';await say(['Por último: para quando você precisa?']);quick(['É urgente','Nos próximos 3 meses','Neste ano','Ainda estou pesquisando'].map(x=>[x,'_']));return}
  if(L.step==='prazo'){L.prazo=v;lead=null;
    await say([`Pronto! Resumo do seu pedido:\n• <b>${esc(L.nome)}</b>, ${esc(L.empresa)}\n• Setor: ${esc(L.setor)}\n• Prioridade: ${esc(L.dor)}\n• Ativos e local: ${esc(L.ativos)}\n• Prazo: ${esc(L.prazo)}`,'Vou levar você ao formulário com tudo preenchido. É só revisar e enviar.']);
    preencher({nome:L.nome,empresa:L.empresa,setor:L.setor,msg:`Pedido feito pelo assistente do site.\nMaior dor hoje: ${L.dor}.\nAtivos e local: ${L.ativos}.\nPrazo: ${L.prazo}.\nGostaria de falar com um especialista.`});
    setTimeout(()=>go('contato'),900);quick([['Voltar ao menu','menu']]);return}
}
const esc=t=>t.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function intent(t){t=t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
  const has=(...w)=>w.some(x=>t.includes(x));
  const w=t.split(/[^a-z0-9.–-]+/);
  const term=k=>k.length<=4&&!k.includes(' ')?w.includes(k):t.includes(k);
  if(has('garant','quanto reduz','quanto aumenta','percentual'))return'garantia';
  if(has('calcul'))return'calc';
  if(has('preco','quanto custa','orcamento','proposta'))return'preco';
  if(has('visita','agendar','contato','falar com','whats','telefone','email','e-mail','reuniao','especialista'))return'visita';
  if(has('transportador','correia','rolete','tambor'))return'p-corre';
  if(has('shiploader','embarque','navio'))return'p-navio';
  if(w.includes('fit'))return'fit';
  if(has('obsole'))return'p-obso';
  if(t.includes('mttr')&&has('alt','reduz','melhor','demor'))return'p-mttr';
  if(t.includes('mtbf')&&has('baix','aument','melhor'))return'p-mtbf';
  const g=GLOS.find(x=>x[0].some(term));if(g)return g;
  if(has('simul','diagnost','teste','avaliar','maturidade'))return'diagnostico';
  if(has('pcm','backlog','ordem de serv','programac','planejamento')||w.includes('os'))return'pcm';
  if(has('corretiva','emergenc'))return'p-corr';
  if(w.includes('rca')||has('falha','quebra','recorrent','causa'))return'rca';
  if(has('iso','55001','gestao de ativo'))return'iso';
  if(has('loto','bloqueio','seguranc','acidente'))return'loto';
  if(has('custo','economi','gasto'))return'custos';
  if(has('disponib'))return'p-disp';
  if(has('parad','parando','perda'))return'paradas';
  if(has('inspe','preditiv'))return'insp';
  if(has('produtiv'))return'p-prod';
  if(has('setor','minera','siderurg','porto','energia','celulose','case'))return'setores';
  if(has('jeff','quem','experiencia','trajetoria','fundador'))return'quem';
  if(has('servic','soluc','fazem','oferece','atua'))return'servicos';
  if(has('confiab'))return'confiab';
  if(w.includes('oi')||w.includes('ola')||has('bom dia','boa tarde','boa noite','menu'))return'menu';
  return null}
$('#botForm').addEventListener('submit',async e=>{e.preventDefault();const v=inp.value.trim();if(!v||busy)return;inp.value='';
  log.querySelectorAll('.quick').forEach(q=>q.remove());add('u',esc(v));
  if(lead){leadStep(v);return}
  if(calc&&/\d/.test(v)){calcStep(v);return}
  calc=null;
  const k=intent(v);if(Array.isArray(k)){await say([k[1]]);quick(pg('Ver mais no site',S(k[2])))}else if(k){run(k)}else{await say(['Essa eu não sei responder com segurança. Um especialista pode ajudar, ou escolha um destes assuntos:']);quick(MENU)}});
function open(){bot.hidden=false;teaser.hidden=true;fab.setAttribute('aria-expanded','true');if(!started){started=true;run('start')}setTimeout(()=>inp.focus(),300)}
function close(){bot.hidden=true;fab.setAttribute('aria-expanded','false');fab.focus()}
fab.onclick=()=>bot.hidden?open():close();
$('#botClose').onclick=close;
teaser.onclick=e=>{if(e.target.id==='botTeaserX'){teaser.hidden=true;e.stopPropagation();return}open()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!bot.hidden)close()});
setTimeout(()=>{if(!started&&bot.hidden)teaser.hidden=false},3500);
})();

/* CTAs: levam os dados para o formulário de contato, mesmo vindo de outra página */
document.querySelectorAll('a[data-frente]').forEach(a=>a.addEventListener('click',()=>preencher({frente:a.dataset.frente,msg:a.dataset.msg})));

/* aviso de cookies (LGPD) */
(function(){const ck=document.getElementById('ck');if(!ck)return;const K='jet-cookies';
 let v=null;try{v=localStorage.getItem(K)}catch(e){}
 if(!v)setTimeout(()=>{ck.hidden=false},1200);
 function set(x){try{localStorage.setItem(K,x)}catch(e){}ck.hidden=true}
 document.getElementById('ckYes').addEventListener('click',()=>set('aceito'));
 document.getElementById('ckNo').addEventListener('click',()=>set('recusado'));
 ck.querySelector('a').addEventListener('click',()=>{});
 const r=document.getElementById('ckReset');if(r)r.addEventListener('click',()=>{try{localStorage.removeItem(K)}catch(e){}ck.hidden=false});
})();
