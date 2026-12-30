# Jeff.Eng.Tec

Site institucional da Jeff.Eng.Tec (engenharia de manutenção, confiabilidade e gestão de ativos). Site estático, publicado a partir da `main`.

- `index.html`: página principal, com abas por `#` (`#inicio`, `#quem-somos`, `#servicos`, `#metodo`, `#simulador`, `#cases`, `#artigos`, `#contato`, `#artigo-<slug>`).
- `servicos/<slug>/index.html`: páginas de serviço, geradas por `python3 ferramentas/gerar-paginas.py` (junto com `sitemap.xml`). Não editar à mão.
- `assets/site.css`, `assets/comum.js` (assistente, formulário e cookies), `assets/simulador-dados.js`, `assets/fit.css` e `assets/fit.js`. Ao editar, subir o `?v=`.
