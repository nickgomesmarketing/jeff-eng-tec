"""Gera as páginas de /servicos/, o sitemap.xml e o robots.txt.
Cabeçalho, rodapé, ícones e assistente vêm do index.html: mude lá e rode `python3 ferramentas/gerar-paginas.py`.
Ao trocar o domínio, altere BASE aqui e os endereços no <head> do index.html."""
import json, os, re, html
BASE = 'https://jeffengtec.nickgomes.com'
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
idx = open(f'{RAIZ}/index.html', encoding='utf8').read()

def bloco(ini, fim, inclui=True):
    i = idx.index(ini); j = idx.index(fim, i)
    return idx[i:j + (len(fim) if inclui else 0)]
def externo(s):
    s = s.replace('href="#i-', 'href="@i-').replace('href="#', 'href="/#').replace('href="@i-', 'href="#i-')
    return s.replace('src="assets/', 'src="/assets/')
SVG = bloco('<svg width="0" height="0"', '\n</svg>')
TOPO = externo(bloco('<header class="header">', '</header>'))
RODAPE = externo(bloco('<footer>', '</footer>'))
ASSIST = externo(bloco('<div class="ck" id="ck"', '<script src="assets/simulador', False))
CSS = re.search(r'assets/site\.css\?v=\d+', idx)[0]
JS = re.search(r'assets/comum\.js\?v=\d+', idx)[0]
FONTES = bloco('<link rel="preconnect" href="https://fonts.googleapis.com">', 'crossorigin>') + '\n' + re.search(r'<link rel="stylesheet" href="https://fonts[^>]+>', idx)[0]
SETA = '<svg><use href="#i-arrow"/></svg>'

# slug: nome curto, título (<title>), H1, resumo, foto, alt, problemas, métodos, escopo, entregáveis, perguntas, relacionados, opção do formulário
P = {
'engenharia-de-confiabilidade': dict(nome='Engenharia de confiabilidade', titulo='Consultoria em Engenharia de Confiabilidade Industrial',
 h1='Consultoria em engenharia da <em>confiabilidade industrial</em>', lead='Menos falhas recorrentes, mais disponibilidade e indicadores que ajudam a decidir. Mostramos por que o ativo falha e onde atuar primeiro.',
 foto='foto-vibracao', alt='Técnico medindo vibração em motor elétrico',
 prob=['Muitas paradas emergenciais','MTBF baixo e MTTR alto','Falhas que se repetem e derrubam a produção','Estratégias de manutenção que não combinam com o modo de falha','Custo de manutenção alto e sem explicação clara'],
 met=['RCM','FMEA / FMECA','RCA / FRACAS','RAM / RBD','Weibull / LDA','Crow-AMSAA','Curva P–F','Criticidade','FTA / ETA','ISA'],
 esc=['Levantamento do histórico de falhas, custos e paradas','Análise de criticidade e definição dos ativos prioritários','Estudo dos modos e mecanismos de falha','Modelagem de confiabilidade e disponibilidade quando há dados para isso','Revisão das estratégias de manutenção com a sua equipe'],
 ent=['Diagnóstico e baseline','Avaliação de riscos e ranking de ativos','Plano de recuperação dos indicadores','Estratégias de manutenção revisadas','Verificação dos resultados'],
 faq=[('Preciso ter um histórico de falhas completo?','Não. O diagnóstico começa com o que existe: ordens de serviço, registros de parada e conhecimento da equipe. Organizar esse histórico faz parte do trabalho.'),('Dá para saber o ganho antes de começar?','Não com seriedade. O potencial é avaliado a partir do diagnóstico, do baseline e do plano de ação.')],
 rel=['implantacao-rcm','fmea-fmeca','analise-causa-raiz-rca'], frente='Reduzir paradas e falhas recorrentes (RCA)'),
'engenharia-de-manutencao-industrial': dict(nome='Engenharia de manutenção', titulo='Engenharia de Manutenção Industrial',
 h1='Engenharia de <em>manutenção industrial</em>', lead='Processo, plano e gente certa para a manutenção sair da urgência. Do planejamento à execução, com rotina e com dono.',
 foto='foto-transportador', alt='Equipe inspecionando os roletes de um transportador de correia',
 prob=['Equipe apagando incêndio todos os dias','Planos de manutenção genéricos ou desatualizados','Cadastro de ativos e materiais incompleto','Papéis e responsabilidades pouco claros','Peça crítica que falta na hora da parada'],
 met=['PCM','Taxonomia de ativos','Planos preventivos e preditivos','RACI e SIPOC','Lubrificação','LOTO','MRO e curva ABC'],
 esc=['Organização da engenharia de manutenção','Árvore de ativos, cadastro e saneamento de materiais','Elaboração e revisão de planos, rotas e instruções','Dimensionamento de equipes e recursos','Gestão de sobressalentes por criticidade'],
 ent=['Diagnóstico da situação atual','Estrutura, fluxos e responsabilidades','Cadastro e hierarquia de ativos validados','Planos de manutenção revisados','Indicadores com fórmula, fonte e dono'],
 faq=[('Vocês substituem a nossa equipe de manutenção?','Não. Trabalhamos junto com ela para organizar processo, plano e rotina que continuem depois do projeto.'),('Por onde começar?','Pelo diagnóstico. Ele mostra quais ativos e processos trazem mais perda e define a primeira onda de trabalho.')],
 rel=['consultoria-pcm','manutencao-preditiva','engenharia-de-confiabilidade'], frente='Organizar o PCM e o backlog'),
'gestao-de-ativos-iso-55001': dict(nome='Gestão de ativos e ISO 55001', titulo='Consultoria em Gestão de Ativos Industriais e ISO 55001',
 h1='Gestão de ativos industriais e <em>ISO 55001</em>', lead='Decida quando manter, modernizar ou substituir com risco, desempenho e custo na mesma mesa.',
 foto='foto-monitoramento', alt='Engenheira acompanhando indicadores de ativos em dois monitores',
 prob=['Investimento decidido só pelo preço de compra','Ativos obsoletos sem plano de renovação','Metas da diretoria que não chegam ao chão de fábrica','Riscos conhecidos, mas sem prioridade definida','Baixa maturidade na gestão dos ativos'],
 met=['ISO 55000 / 55001','IAM','SAMP e AMP','LCC / LCCA / TCO','OPEX e CAPEX','Matriz de risco','Maturidade de 0 a 5'],
 esc=['Diagnóstico de maturidade nos 7 capítulos da ISO 55001','Política, SAMP e planos de gestão de ativos','Governança, papéis e interfaces','Estudos de custo do ciclo de vida','Avaliação de obsolescência e continuidade do negócio'],
 ent=['Relatório de maturidade com lacunas e evidências','Plano de evolução por ondas','SAMP e planos de gestão de ativos','Estudos de LCC para decisões de investimento','Painel de riscos e indicadores'],
 faq=[('Vocês certificam a empresa na ISO 55001?','A certificação é feita por organismo certificador. Nosso trabalho é estruturar o sistema de gestão e preparar a empresa.'),('Como saber o meu nível de maturidade?','O simulador do site dá uma primeira leitura, de 0 a 5, com 66 perguntas. O diagnóstico em campo confirma com evidências.')],
 rel=['engenharia-de-confiabilidade','fit-asset-reliability','consultoria-pcm'], frente='Gestão de ativos e ISO 55001'),
'consultoria-pcm': dict(nome='Consultoria PCM', titulo='Consultoria PCM: Planejamento e Controle da Manutenção',
 h1='Consultoria em <em>PCM</em>: do zero ao controle', lead='Ordem de serviço com começo, meio e fim. Backlog sob controle, programação cumprida e histórico que serve para decidir.',
 foto='foto-inspecao', alt='Técnico com protetor auricular registrando dados de um motor',
 prob=['Backlog que só cresce','OS sem prioridade ou encerrada sem histórico','Programação que muda todo dia','Execução parada por falta de material ou liberação','Indicadores que ninguém confia'],
 met=['Fluxo de OS','Priorização por risco','Programação S0 a S8','Mapa de 52 e 104 semanas','Backlog','Prontidão e kits','Aderência à programação','MRO'],
 esc=['Desenho do fluxo completo da ordem de serviço','Critérios de prioridade por criticidade e risco','Rotina semanal com produção e manutenção','Preparação de kits, materiais e recursos','Indicadores e ritos de acompanhamento'],
 ent=['Fluxo de OS implantado','Calendário de programação e mapa de paradas','Backlog tratado por idade e risco','Painel de indicadores do PCM','Equipe treinada na rotina'],
 faq=[('Dá para estruturar o PCM do zero?','Sim. Começamos pelo fluxo básico da OS e pela programação semanal, e evoluímos conforme a rotina se firma.'),('Preciso trocar o meu sistema de manutenção?','Na maioria dos casos, primeiro se arruma o processo. O sistema atual é avaliado no diagnóstico.')],
 rel=['engenharia-de-manutencao-industrial','analise-causa-raiz-rca','manutencao-preditiva'], frente='Organizar o PCM e o backlog'),
'manutencao-preditiva': dict(nome='Inspeção sensitiva e preditiva', titulo='Manutenção Preditiva e Inspeção Sensitiva Industrial',
 h1='Manutenção preditiva e <em>inspeção sensitiva</em>', lead='Encontre a falha potencial enquanto ainda dá tempo de planejar a parada, a peça e a equipe.',
 foto='foto-termografia', alt='Inspeção termográfica em painel elétrico',
 prob=['Falhas que aparecem sem aviso','Rotas de inspeção sem critério ou sem registro','Laudos de preditiva que não viram ordem de serviço','Troca de componentes cedo ou tarde demais','Falta de tendência para acompanhar a degradação'],
 met=['Análise de vibração','Termografia','Análise de óleo','Ultrassom','Inspeção sensitiva','Lubrificação','Curva P–F','Classificação P4 a P0'],
 esc=['Escolha da técnica para cada modo de falha','Rotas e periodicidade pelo intervalo P–F','Critérios de alarme e de condição','Integração dos laudos com o PCM','Capacitação de inspetores e operadores'],
 ent=['Plano de inspeção sensitiva e preditiva','Rotas, critérios e formulários','Classificação da condição dos ativos','Recomendações priorizadas por risco','Acompanhamento da eficácia das intervenções'],
 faq=[('Qual a diferença entre inspeção sensitiva e preditiva?','A sensitiva usa os sentidos e um roteiro com critérios, como ruído, vazamento e folga. A preditiva usa instrumentos, como vibração, termografia e análise de óleo. Uma completa a outra.'),('Com que frequência inspecionar?','Depende do intervalo P–F, da criticidade e do tempo que você precisa para planejar a intervenção.')],
 rel=['monitoramento-de-ativos','engenharia-de-confiabilidade','fit-asset-reliability'], frente='Diagnóstico de maturidade e visita técnica', galeria=True),
'monitoramento-de-ativos': dict(nome='Centro de monitoramento integrado', titulo='Centro de Monitoramento Integrado e Monitoramento Online de Ativos',
 h1='Centro de <em>monitoramento integrado</em>', lead='Dados, alarmes e saúde dos ativos em um só lugar, com alguém responsável por transformar sinal em ação.',
 foto='foto-cmi', alt='Centro de monitoramento com painéis de tendência e saúde dos ativos',
 prob=['Dados espalhados em sistemas que não conversam','Alarme demais e ação de menos','Sensores instalados sem estratégia','Inspeção, engenharia e PCM trabalhando separados','Degradação percebida só quando o ativo para'],
 met=['Monitoramento online','IoT industrial','Instrumentação','Índice de Saúde dos Ativos (ISA)','Curva P–F','Classificação P4 a P0','Manutenção 4.0'],
 esc=['Definição dos ativos e das variáveis que valem monitorar','Arquitetura de sensores, dados e alarmes','Regras de tendência e de saúde dos ativos','Fluxo entre inspeção, engenharia, PCM e execução','Rotina de análise e resposta'],
 ent=['Projeto do centro de monitoramento','Matriz de ativos, variáveis e técnicas','Painel de saúde dos ativos','Procedimento de resposta a alarmes','Indicadores de eficácia do monitoramento'],
 faq=[('Preciso instalar sensores em tudo?','Não. A criticidade e o modo de falha dizem onde o monitoramento contínuo compensa e onde a rota de inspeção resolve.'),('Dá para aproveitar os sensores que já tenho?','Sim. O levantamento do que já existe é o primeiro passo.')],
 rel=['manutencao-preditiva','fit-asset-reliability','engenharia-de-confiabilidade'], frente='Diagnóstico de maturidade e visita técnica'),
'implantacao-rcm': dict(nome='Implantação de RCM', titulo='Implantação de RCM: Manutenção Centrada na Confiabilidade',
 h1='Implantação de <em>RCM</em>', lead='A tática certa para cada modo de falha. Nem manutenção demais, nem de menos.',
 foto='foto-inspecao', alt='Técnico avaliando a condição de um motor elétrico',
 prob=['Preventiva em excesso em ativo que não precisa','Ativo crítico sem estratégia definida','Planos copiados do manual do fabricante','Falhas ocultas em sistemas de proteção','Equipe sem critério para priorizar tarefas'],
 met=['SAE JA1011 / JA1012','FMEA / FMECA','Diagrama de decisão','Criticidade','Curva P–F','Weibull'],
 esc=['Escolha dos sistemas e das fronteiras de análise','Funções, falhas funcionais, modos e efeitos','Avaliação das consequências','Escolha da tarefa: preditiva, preventiva, busca de falha ou reprojeto','Atualização dos planos no sistema de manutenção'],
 ent=['Análise RCM documentada','Estratégia por modo de falha','Planos de manutenção atualizados','Lista de melhorias e reprojetos','Equipe facilitadora capacitada'],
 faq=[('O RCM serve para todos os ativos?','O método completo compensa nos sistemas críticos. Para os demais, usamos análises mais simples.'),('Quem precisa participar?','Operação, manutenção e engenharia. O conhecimento de quem convive com o ativo é parte essencial da análise.')],
 rel=['fmea-fmeca','engenharia-de-confiabilidade','manutencao-preditiva'], frente='Criticidade, FMEA e RCM'),
'fmea-fmeca': dict(nome='FMEA e FMECA', titulo='Consultoria FMEA e FMECA Industrial',
 h1='Consultoria <em>FMEA e FMECA</em> industrial', lead='Saiba como o equipamento pode falhar, o que acontece quando falha e o que fazer antes.',
 foto='foto-oleo', alt='Análise de óleo lubrificante em laboratório',
 prob=['Falhas conhecidas só depois que acontecem','Prioridade definida por percepção','Planos sem ligação com o modo de falha','Conhecimento guardado na cabeça de poucos','Catálogo de falhas inexistente ou genérico'],
 met=['IEC 60812','Criticidade','Taxonomia inspirada na ISO 14224','Mecanismos de degradação','Matriz de risco','Plano de ação'],
 esc=['Definição do sistema e do nível de análise','Levantamento de funções, modos, causas e efeitos','Avaliação de severidade, ocorrência e detecção ou da criticidade','Definição de ações e responsáveis','Ligação com planos, inspeções e sobressalentes'],
 ent=['Planilha FMEA/FMECA validada','Ranking de modos de falha','Catálogo de falhas para o sistema','Plano de ação com donos e prazos','Critérios para revisão periódica'],
 faq=[('Qual a diferença entre FMEA e FMECA?','A FMEA identifica modos de falha e efeitos. A FMECA acrescenta a análise de criticidade para ordenar as prioridades.'),('De quanto em quanto tempo revisar?','Sempre que houver falha nova relevante, mudança de projeto ou de operação, além de uma revisão periódica combinada.')],
 rel=['implantacao-rcm','analise-causa-raiz-rca','engenharia-de-confiabilidade'], frente='Criticidade, FMEA e RCM'),
'analise-causa-raiz-rca': dict(nome='Análise de causa raiz (RCA)', titulo='Consultoria em Análise de Causa Raiz (RCA) e FRACAS',
 h1='Análise de <em>causa raiz</em> e FRACAS', lead='Falha que volta é dinheiro saindo todo mês. Chegamos à causa do sistema e verificamos se a ação funcionou.',
 foto='foto-vibracao', alt='Coleta de dados de vibração para investigar uma falha',
 prob=['A mesma falha volta poucos meses depois','RCA que termina em ata','Ações sem dono e sem prazo','Conclusão que para na causa física','Ninguém confere se a ação resolveu'],
 met=['RCA','FRACAS','5 Porquês','Ishikawa','Pareto e Jackknife','FTA','8D'],
 esc=['Escolha dos eventos pelo Pareto das perdas','Preservação de evidências e linha do tempo','Análise das causas físicas, humanas e de sistema','Plano de ação com responsável e prazo','Verificação de eficácia e atualização dos planos'],
 ent=['Relatório de causa raiz','Plano de ação acompanhado','Fluxo FRACAS implantado','Verificação de eficácia','Lições levadas para ativos semelhantes'],
 faq=[('Toda falha precisa de RCA?','Não. O Pareto mostra as recorrentes e de maior impacto. Poucas análises bem feitas valem mais do que muitas superficiais.'),('Vocês treinam a equipe?','Sim. Há treinamento in company de RCA e FRACAS, com casos da própria planta.')],
 rel=['engenharia-de-confiabilidade','fmea-fmeca','consultoria-pcm'], frente='Reduzir paradas e falhas recorrentes (RCA)'),
'lean-six-sigma-wcm': dict(nome='Excelência operacional', titulo='Excelência Operacional: WCM, TPM e Lean Six Sigma',
 h1='Excelência operacional: <em>WCM, TPM e Lean Six Sigma</em>', lead='Menos perda, menos variação e mais padrão na rotina da operação e da manutenção.',
 foto='foto-transportador', alt='Equipe avaliando a condição de um transportador em campo',
 prob=['Perdas que todos veem e ninguém mede','Melhorias que não se sustentam','Processos com muita variação','Operação e manutenção com metas diferentes','Projetos sem ligação com o custo'],
 met=['WCM','TPM','Lean Manufacturing','Lean Six Sigma','DMAIC / PDCA','VSM','5S','OKR / KPI','Gestão à vista'],
 esc=['Mapeamento das perdas e do fluxo de valor','Escolha dos projetos por impacto e esforço','Condução de projetos DMAIC e kaizen','Manutenção autônoma e profissional','Padronização e rotina de gestão'],
 ent=['Mapa de perdas com baseline','Carteira de projetos priorizada','Projetos concluídos com resultado verificado','Padrões e gestão à vista','Líderes capacitados no método'],
 faq=[('Preciso implantar o WCM completo?','Não. Dá para começar pelos pilares que atacam as maiores perdas e avançar conforme a maturidade.'),('Como os ganhos são comprovados?','Com baseline validado antes, medição depois e conferência com a área financeira.')],
 rel=['consultoria-pcm','engenharia-de-manutencao-industrial','analise-causa-raiz-rca'], frente='Diagnóstico de maturidade e visita técnica'),
}
FIT = dict(nome='FIT Asset Reliability', titulo='FIT Asset Reliability: Diagnóstico e Recuperação de Ativos Industriais',
 h1='<em>FIT</em> Asset Reliability', lead='Failure & Integrity Tracking: conheça a condição real do ativo, antecipe a falha e recupere a capacidade que a operação precisa entregar.',
 foto='fit-patio', alt='Recuperadora de caçambas em pátio de minério ao ar livre', frente='Diagnóstico de maturidade e visita técnica')
NOMES = {**{k: v['nome'] for k, v in P.items()}, 'fit-asset-reliability': FIT['nome']}

def texto(s): return re.sub(r'<[^>]+>', '', s)
def lista(xs): return '<ul class="sp-l">' + ''.join(f'<li>{x}</li>' for x in xs) + '</ul>'

def pagina(slug, d, corpo, extra_head='', extra_js='', faq=()):
    url = f'{BASE}/servicos/{slug}/'; tit = f"{d['titulo']} | Jeff.Eng.Tec"; desc = html.escape(d['lead'], quote=True)
    g = [{'@type': 'Service', 'name': d['titulo'], 'description': d['lead'], 'url': url, 'areaServed': ['Brasil', 'América Latina'],
          'provider': {'@type': 'ProfessionalService', '@id': BASE + '/#empresa', 'name': 'Jeff.Eng.Tec', 'url': BASE + '/'}},
         {'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': 1, 'name': 'Início', 'item': BASE + '/'}, {'@type': 'ListItem', 'position': 2, 'name': d['nome'], 'item': url}]}]
    if faq: g.append({'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in faq]})
    ld = json.dumps({'@context': 'https://schema.org', '@graph': g}, ensure_ascii=False)
    topo = TOPO.replace('<a href="/servicos/fit-asset-reliability/">', '<a class="active" aria-current="page" href="/servicos/fit-asset-reliability/">') if slug == 'fit-asset-reliability' else TOPO.replace('<a href="/#servicos">', '<a class="active" href="/#servicos">')
    sec = '<a class="text-link" href="#simulador">Simular o retorno ' + SETA + '</a>' if slug == 'fit-asset-reliability' else '<a class="text-link" href="/#simulador">Fazer o diagnóstico ' + SETA + '</a>'
    frente = f'data-frente="{d["frente"]}" data-msg="Tenho interesse em {html.escape(d["nome"])}. Gostaria de conversar sobre a nossa planta."'
    out = f'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{tit}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{url}">
<link rel="icon" type="image/png" href="/assets/logo.png">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="Jeff.Eng.Tec">
<meta property="og:title" content="{tit}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}/assets/og.jpg">
<meta name="twitter:card" content="summary_large_image">
{FONTES}
<link rel="stylesheet" href="/{CSS}">{extra_head}
<script type="application/ld+json">{ld}</script>
</head>
<body>
<!-- Página gerada por ferramentas/gerar-paginas.py -->
{SVG}
{topo}
<main id="conteudo">
<div class="sp-hero"><div class="wrap"><div>
  <nav class="sp-crumb" aria-label="Você está em"><a href="/#inicio">Início</a> / <a href="/#servicos">Serviços</a> / {d['nome']}</nav>
  <h1>{d['h1']}</h1>
  <p class="lead">{html.escape(d['lead'])}</p>
  <div class="ctas"><a class="btn btn-primary" href="/#contato" {frente}>Falar com um especialista {SETA}</a>{sec}</div>
</div><img src="/assets/{d['foto']}.webp" alt="{d['alt']}" fetchpriority="high"></div></div>
{corpo}
<section class="ask-cta" aria-label="Próximo passo"><div class="wrap"><div><h2>Comece pelo problema. <em>Nós entregamos o controle.</em></h2><p>Uma conversa de 30 minutos para entender a sua planta e definir o primeiro passo.</p></div><a class="btn btn-primary btn-pulse" href="/#contato" {frente}>Solicitar visita técnica {SETA}</a></div></section>
</main>
{RODAPE}
{ASSIST}<script>(function(){{var n=document.getElementById('nav'),b=document.getElementById('menuBtn');b.addEventListener('click',function(){{b.setAttribute('aria-expanded',n.classList.toggle('open'))}})}})();</script>
<script src="/{JS}"></script>{extra_js}
</body>
</html>
'''
    pasta = f'{RAIZ}/servicos/{slug}'; os.makedirs(pasta, exist_ok=True)
    open(f'{pasta}/index.html', 'w', encoding='utf8').write(out)

GAL = '<section><div class="wrap sp"><h2>Técnicas <em>de campo</em></h2><div class="sp-gal">' + ''.join(f'<figure><img src="/assets/{f}.webp" loading="lazy" width="1100" height="616" alt="{a}"><figcaption><b>{t}</b><span>{x}</span></figcaption></figure>' for f, a, t, x in (
    ('foto-vibracao', 'Coletor de vibração em motor', 'Análise de vibração', 'Desbalanceamento, desalinhamento, folgas e rolamentos.'), ('foto-termografia', 'Câmera termográfica em painel', 'Termografia', 'Pontos quentes em conexões, painéis e mancais.'), ('foto-oleo', 'Amostras de óleo em laboratório', 'Análise de óleo', 'Lubrificante, contaminação e desgaste interno.'))) + '</div></div></section>\n'

for slug, d in P.items():
    rel = ''.join(f'<a href="/servicos/{r}/">{NOMES[r]} {SETA}</a>' for r in d['rel'])
    corpo = f'''<section class="light"><div class="wrap sp-two sp">
  <div><h2>Problemas que <em>resolvemos</em></h2>{lista(d['prob'])}</div>
  <div><h2>O que <em>fazemos</em></h2>{lista(d['esc'])}</div>
</div></section>
{GAL if d.get('galeria') else ''}<section class="dark"><div class="wrap sp-two sp">
  <div><h2>O que você <em>recebe</em></h2>{lista(d['ent'])}</div>
  <div><h2>Metodologias</h2><div class="chips">{''.join(f'<span class="chip">{m}</span>' for m in d['met'])}</div><p class="sp-note">A técnica é escolhida conforme o ativo, a criticidade e os dados disponíveis. O potencial de ganho é avaliado a partir do diagnóstico e do baseline.</p></div>
</div></section>
<section class="light"><div class="wrap sp sp-faq"><h2>Perguntas <em>frequentes</em></h2>{''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q, a in d['faq'])}
<div class="fronts-title"><h3>Veja também</h3></div><div class="esp">{rel}</div></div></section>'''
    pagina(slug, d, corpo, faq=d['faq'])

fit = open(f'{RAIZ}/ferramentas/fit-corpo.html', encoding='utf8').read()
pagina('fit-asset-reliability', FIT, f'<div class="fit">\n{fit}</div>', '\n<link rel="stylesheet" href="/assets/fit.css?v=1">', '\n<script src="/assets/fit.js?v=1"></script>')

urls = [f'{BASE}/'] + [f'{BASE}/servicos/{s}/' for s in list(P) + ['fit-asset-reliability']]
open(f'{RAIZ}/sitemap.xml', 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'  <url><loc>{u}</loc></url>\n' for u in urls) + '</urlset>\n')
open(f'{RAIZ}/robots.txt', 'w').write(f'User-agent: *\nAllow: /\nDisallow: /ferramentas/\n\nSitemap: {BASE}/sitemap.xml\n')
print(len(urls), 'páginas')
