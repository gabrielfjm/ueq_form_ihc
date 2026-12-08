# Casos e cenários de teste

Os testes que já existem na Ferramenta UEQ, organizados em **25 cenários** e **217 casos de teste**: 110 de ponta a ponta, 81 de unidade e 26 manuais. Cada caso aponta o arquivo do teste, os requisitos que verifica e o resultado da última execução.

A mesma lista está em [casos-de-teste.csv](casos-de-teste.csv). Cada cenário e cada caso citam os [requisitos](requisitos.md) que verificam; o caminho inverso, de cada requisito para os casos que o provam, está na [matriz de rastreabilidade](matriz-rastreabilidade.md).

## Execução de 08/12/2026

| Nível | Ferramenta | Casos | Execuções | Passaram | Pulados | Falharam |
|---|---|---|---|---|---|---|
| Ponta a ponta | Playwright 1.64 + axe-core 4.14 | 112 | 244 | 241 | 3 | 0 |
| Unidade | Vitest 5 | 80 | 579 | 579 | 0 | 0 |
| Manual | Pessoas e Excel | 26 | 2 | 2 | — | — |

- **Ponta a ponta:** cada caso roda duas vezes, no Chrome de desktop e no Chrome de celular (Pixel 7); o [CT-E96](#ct-e96) e o [CT-E98](#ct-e98) rodam uma vez por cenário em cada um. A suíte inteira passou de primeira (217 execuções, nenhuma falha); o [CT-E101](#ct-e101), escrito depois para os critérios AA nas telas do UEQ-S, passou nos dois projetos junto com os outros casos do UEQ-S. Depois dos termos oficiais do UEQ-S por idioma, a suíte inteira rodou de novo com o [CT-E102](#ct-e102): 221 execuções passaram, nenhuma falhou. Em 23/11/2026, com o aviso de espera, a suíte inteira rodou de novo com os casos [CT-E103](#ct-e103) a [CT-E106](#ct-e106): 229 execuções passaram, nenhuma falhou. Nessa rodada o [CT-E66](#ct-e66) foi corrigido, porque ainda contava 10 passos no tour, que tem 12 desde a ajuda da documentação. Em 04/12/2026, com os avisos flutuantes, a suíte inteira rodou de novo com o [CT-E107](#ct-e107): 231 execuções passaram e nenhuma falhou no fim. Na primeira rodada o [CT-E103](#ct-e103) estourou o tempo uma vez no desktop, ao abrir Resultados, e passou ao repetir. Nessa rodada o [CT-E15](#ct-e15), o [CT-E33](#ct-e33) e o [CT-E34](#ct-e34) passaram a procurar o texto do aviso, e não a primeira região de status da página. Ainda em 04/12/2026, com o endereço de cada idioma para os buscadores, a suíte inteira rodou com o [CT-E108](#ct-e108) a [CT-E110](#ct-e110): 237 execuções passaram. O [CT-E43](#ct-e43) falhou uma vez no celular porque o servidor de desenvolvimento recarregou no meio da execução, e passou ao repetir. Em 08/12/2026, com um link para cada versão, a suíte inteira rodou com o [CT-E111](#ct-e111) e o [CT-E112](#ct-e112), e o CT-U30 saiu junto com a distribuição automática pela versão com menos respostas: 239 execuções passaram de primeira. O [CT-E57](#ct-e57) e o [CT-E45](#ct-e45) falharam no desktop porque a documentação e o catálogo de textos mudaram no meio da execução, e os dois arquivos passaram inteiros ao repetir. As execuções puladas são de propósito: [CT-E62](casos-de-teste.md#ct-e62) só roda quando há documento em produção, e hoje todos estão publicados; [CT-E67](casos-de-teste.md#ct-e67) roda só no desktop.
- **Unidade:** alguns casos são parametrizados (um por idioma, um por par de cores, um por cenário da planilha oficial), por isso há mais execuções que casos. Nenhum caso fica pulado: os do UEQ-S ([CT-U53](#ct-u53)) passaram a rodar com os itens e o benchmark oficiais em `data/`. Em 22/11/2026, quando a planilha exportada passou a sair com os resultados gravados, a suíte de unidade rodou de novo com o [CT-U79](#ct-u79) e o [CT-U80](#ct-u80): 574 execuções, todas passaram. Em 23/11/2026, com o envio de e-mail revisto, rodou com o [CT-U81](#ct-u81): 582 execuções, todas passaram.
- **Manual:** dos casos manuais, só o [CT-M15](#ct-m15) e o [CT-M26](#ct-m26) foram executados, com o Excel automatizado por `scripts/planilha-oficial.ps1`, `scripts/planilha-oficial-ueq-s.ps1` e `scripts/planilha-oficial-celulas.ps1`; os outros 24 não foram executados nesta rodada ([Limitações](#limitações)).
- **Ambiente:** servidor de desenvolvimento e PostgreSQL local. A execução não exercita a produção na Vercel, a API do Claude nem o envio de e-mail.

## Estratégia

### Níveis

| Nível | O que verifica | Onde fica | Como roda |
|---|---|---|---|
| Unidade | Funções puras: cálculo do UEQ, regras de suspeita, CSV, importação, leitura rápida, idiomas, contraste das cores, criptografia, modelo de e-mail, catálogo de textos, revisão da tradução automática (com a API simulada) e documentação | `src/**/__tests__/*.test.ts` | `pnpm test` (Vitest, ambiente Node, sem banco) |
| Ponta a ponta | A ferramenta inteira no navegador, do jeito que a pessoa usa: telas, banco, cookies, downloads e acessibilidade | `tests/e2e/*.spec.ts` | `pnpm test:e2e` (Playwright, com banco e servidor) |
| Acessibilidade automática | Violações WCAG 2.2 A e AA em cada tela e em cada estado de erro | `tests/e2e/acessibilidade.ts` (`verificarAcessibilidade`) | Dentro dos testes de ponta a ponta |
| Manual | O que a automação não vê: leitor de tela real, celular real, zoom, espaçamento de texto, compreensão e opinião de usuários | [Casos manuais](#casos-manuais), abaixo | Pela equipe, antes da entrega |

### Ambiente e dados

- **Projetos do Playwright:** `desktop` (Desktop Chrome) e `celular` (Pixel 7). Todo caso de ponta a ponta roda nos dois.
- **Servidor:** o Playwright sobe `pnpm dev` em http://localhost:3000 ou reaproveita o que já estiver rodando. O banco é o PostgreSQL do `docker compose`.
- **Isolamento:** cada caso cria o próprio pesquisador, com e-mail em `@e2e.exemplo.com`, e o próprio estudo. Por isso os casos rodam em paralelo (4 workers) sem depender um do outro. No fim, `tests/e2e/limpeza.ts` apaga só as contas desse domínio, nunca a conta de desenvolvimento.
- **Massa de dados:** os 11 cenários de [data/fixtures/](../../data/fixtures/LEIA-ME.md), no formato da planilha oficial e com os resultados da planilha oficial em `esperado.json`: `basico` (20 participantes, nenhum suspeito), `inconsistente` (15, com as linhas 1, 6, 9 e 13 suspeitas), `extremos` (todos 1, todos 7, n = 1 e n = 2), `oficial-exemplo` (os 255 da própria planilha), `grande` (1000), `bordas` (os limites das regras de suspeita), `variancia-zero` e `negativo`. Os testes do painel gravam as fixtures direto no banco (`inserirRespostas` em `tests/e2e/preparacao.ts`), porque o fluxo do participante já tem os próprios casos. Para o UEQ-S, os 9 cenários de [data/fixtures-ueq-s/](../../data/fixtures-ueq-s/LEIA-ME.md), com os resultados da planilha oficial do UEQ-S, dois deles tirados de cenários do UEQ completo.
- **Tempo:** 15 s de espera por verificação e 60 s por teste (120 s nos que criam estudo e respostas), porque o servidor de desenvolvimento compila cada rota na primeira visita.

### Critérios

- Nenhum pull request é integrado sem `pnpm lint && pnpm typecheck && pnpm test` passando.
- Uma tela só está pronta quando o axe-core não acha violação WCAG 2.2 A ou AA, inclusive nos estados de erro.
- Os números do cálculo têm de bater com a planilha oficial com tolerância de 1e-6.
- Nome de teste é a frase do comportamento esperado, em português ([docs/codigo.md](../codigo.md)). Por isso o título no código é também o resultado esperado de cada caso de unidade.

### Como rodar

```
docker compose up -d        # banco
pnpm test                   # unidade
pnpm test:e2e               # ponta a ponta, desktop e celular
pnpm exec playwright test tests/e2e/questionario.spec.ts --project=celular   # um arquivo, um projeto
pnpm exec playwright show-report   # relatório com as capturas de daltonismo do CT-E32
```

## Cenários

| ID | Cenário | Objetivo | Requisitos | Casos de teste | Situação |
|---|---|---|---|---|---|
| <a id="cn01"></a>CN01 | **Acesso e autenticação** | Cadastrar, entrar, sair e proteger a área do pesquisador, só com teclado e sem violações de acessibilidade | [RF01](requisitos.md#rf01), [RF02](requisitos.md#rf02), [RF03](requisitos.md#rf03), [RF11](requisitos.md#rf11), [RNF01](requisitos.md#rnf01), [RNF03](requisitos.md#rnf03), [RNF20](requisitos.md#rnf20) | [CT-E01](casos-de-teste.md#ct-e01), [CT-E02](casos-de-teste.md#ct-e02), [CT-E03](casos-de-teste.md#ct-e03), [CT-E04](casos-de-teste.md#ct-e04), [CT-E06](casos-de-teste.md#ct-e06), [CT-E07](casos-de-teste.md#ct-e07), [CT-E08](casos-de-teste.md#ct-e08), [CT-E90](casos-de-teste.md#ct-e90) | Passou |
| <a id="cn02"></a>CN02 | **Minha conta** | Editar dados, trocar a senha derrubando outras sessões e excluir a conta com confirmação | [RF04](requisitos.md#rf04), [RF05](requisitos.md#rf05), [RF06](requisitos.md#rf06), [RNF15](requisitos.md#rnf15), [RNF20](requisitos.md#rnf20), [RNF21](requisitos.md#rnf21) | [CT-E09](casos-de-teste.md#ct-e09), [CT-E10](casos-de-teste.md#ct-e10), [CT-E11](casos-de-teste.md#ct-e11) | Passou |
| <a id="cn03"></a>CN03 | **Gestão de estudos** | Criar, listar, editar, abrir, encerrar, reabrir, copiar o link e excluir estudos | [RF12](requisitos.md#rf12), [RF13](requisitos.md#rf13), [RF14](requisitos.md#rf14), [RF15](requisitos.md#rf15), [RF16](requisitos.md#rf16), [RF17](requisitos.md#rf17), [RNF01](requisitos.md#rnf01), [RNF20](requisitos.md#rnf20), [RNF21](requisitos.md#rnf21) | [CT-E12](casos-de-teste.md#ct-e12), [CT-E13](casos-de-teste.md#ct-e13), [CT-E14](casos-de-teste.md#ct-e14), [CT-E15](casos-de-teste.md#ct-e15), [CT-E16](casos-de-teste.md#ct-e16), [CT-E17](casos-de-teste.md#ct-e17), [CT-E18](casos-de-teste.md#ct-e18), [CT-E19](casos-de-teste.md#ct-e19), [CT-E88](casos-de-teste.md#ct-e88), [CT-E89](casos-de-teste.md#ct-e89), [CT-E93](casos-de-teste.md#ct-e93), [CT-E103](casos-de-teste.md#ct-e103), [CT-E104](casos-de-teste.md#ct-e104), [CT-E105](casos-de-teste.md#ct-e105), [CT-E106](casos-de-teste.md#ct-e106), [CT-E107](casos-de-teste.md#ct-e107), [CT-E111](casos-de-teste.md#ct-e111) | Passou |
| <a id="cn04"></a>CN04 | **Isolamento e proteção de dados** | Garantir que um pesquisador não veja nem exporte o estudo de outro e que o participante nunca precise de sessão | [RF24](requisitos.md#rf24), [RF60](requisitos.md#rf60), [RNF17](requisitos.md#rnf17) | [CT-E05](casos-de-teste.md#ct-e05), [CT-E20](casos-de-teste.md#ct-e20), [CT-E38](casos-de-teste.md#ct-e38), [CT-E41](casos-de-teste.md#ct-e41) | Passou |
| <a id="cn05"></a>CN05 | **Participação no estudo** | Percorrer o link do participante do consentimento ao fim, inclusive recusar, desistir, recarregar e tentar responder de novo | [RF18](requisitos.md#rf18), [RF24](requisitos.md#rf24), [RF25](requisitos.md#rf25), [RF26](requisitos.md#rf26), [RF27](requisitos.md#rf27), [RF29](requisitos.md#rf29), [RF30](requisitos.md#rf30), [RF31](requisitos.md#rf31), [RF32](requisitos.md#rf32), [RF33](requisitos.md#rf33), [RF34](requisitos.md#rf34), [RNF01](requisitos.md#rnf01), [RNF12](requisitos.md#rnf12), [RNF19](requisitos.md#rnf19), [RNF21](requisitos.md#rnf21) | [CT-E21](casos-de-teste.md#ct-e21), [CT-E23](casos-de-teste.md#ct-e23), [CT-E26](casos-de-teste.md#ct-e26), [CT-E27](casos-de-teste.md#ct-e27), [CT-E28](casos-de-teste.md#ct-e28), [CT-E52](casos-de-teste.md#ct-e52), [CT-E71](casos-de-teste.md#ct-e71), [CT-E82](casos-de-teste.md#ct-e82), [CT-E83](casos-de-teste.md#ct-e83), [CT-E91](casos-de-teste.md#ct-e91), [CT-E112](casos-de-teste.md#ct-e112) | Passou |
| <a id="cn06"></a>CN06 | **Acessibilidade do questionário** | Responder só com teclado e leitor de tela, em 320 px, com foco sempre visível e o instrumento intacto | [RF27](requisitos.md#rf27), [RF28](requisitos.md#rf28), [RNF02](requisitos.md#rnf02), [RNF03](requisitos.md#rnf03), [RNF04](requisitos.md#rnf04), [RNF09](requisitos.md#rnf09) | [CT-E22](casos-de-teste.md#ct-e22), [CT-E24](casos-de-teste.md#ct-e24), [CT-E25](casos-de-teste.md#ct-e25) | Passou |
| <a id="cn07"></a>CN07 | **Idiomas** | Responder em outro idioma, pelo navegador ou pelo seletor, inclusive da direita para a esquerda, e o pesquisador ver o idioma | [RF19](requisitos.md#rf19), [RF30](requisitos.md#rf30), [RF34](requisitos.md#rf34), [RF52](requisitos.md#rf52), [RF61](requisitos.md#rf61), [RNF04](requisitos.md#rnf04), [RNF10](requisitos.md#rnf10) | [CT-U36](casos-de-teste.md#ct-u36), [CT-U45](casos-de-teste.md#ct-u45), [CT-U46](casos-de-teste.md#ct-u46), [CT-U47](casos-de-teste.md#ct-u47), [CT-U48](casos-de-teste.md#ct-u48), [CT-U49](casos-de-teste.md#ct-u49), [CT-U50](casos-de-teste.md#ct-u50), [CT-E45](casos-de-teste.md#ct-e45), [CT-E46](casos-de-teste.md#ct-e46), [CT-E68](casos-de-teste.md#ct-e68) | Passou |
| <a id="cn08"></a>CN08 | **Cálculo UEQ** | Conferir recodificação, estatística, escalas, alfa, benchmark e grupos em funções puras, com as bordas | [RF27](requisitos.md#rf27), [RF36](requisitos.md#rf36), [RF37](requisitos.md#rf37), [RF38](requisitos.md#rf38), [RF39](requisitos.md#rf39), [RF40](requisitos.md#rf40), [RF41](requisitos.md#rf41), [RF42](requisitos.md#rf42), [RF45](requisitos.md#rf45), [RNF10](requisitos.md#rnf10), [RNF25](requisitos.md#rnf25) | [CT-U01](casos-de-teste.md#ct-u01), [CT-U02](casos-de-teste.md#ct-u02), [CT-U03](casos-de-teste.md#ct-u03), [CT-U04](casos-de-teste.md#ct-u04), [CT-U05](casos-de-teste.md#ct-u05), [CT-U06](casos-de-teste.md#ct-u06), [CT-U07](casos-de-teste.md#ct-u07), [CT-U08](casos-de-teste.md#ct-u08), [CT-U09](casos-de-teste.md#ct-u09), [CT-U10](casos-de-teste.md#ct-u10), [CT-U11](casos-de-teste.md#ct-u11), [CT-U12](casos-de-teste.md#ct-u12), [CT-U13](casos-de-teste.md#ct-u13), [CT-U14](casos-de-teste.md#ct-u14), [CT-U15](casos-de-teste.md#ct-u15), [CT-U16](casos-de-teste.md#ct-u16), [CT-U17](casos-de-teste.md#ct-u17), [CT-U18](casos-de-teste.md#ct-u18), [CT-U20](casos-de-teste.md#ct-u20), [CT-U21](casos-de-teste.md#ct-u21), [CT-U22](casos-de-teste.md#ct-u22), [CT-M17](casos-de-teste.md#ct-m17) | Passou, com itens pendentes |
| <a id="cn09"></a>CN09 | **Respostas suspeitas** | Detectar suspeitas pelas duas regras, revisá-las e tirá-las da análise sem apagar | [RF42](requisitos.md#rf42), [RF51](requisitos.md#rf51), [RF52](requisitos.md#rf52), [RF53](requisitos.md#rf53), [RF54](requisitos.md#rf54), [RF55](requisitos.md#rf55), [RNF02](requisitos.md#rnf02) | [CT-U19](casos-de-teste.md#ct-u19), [CT-U23](casos-de-teste.md#ct-u23), [CT-U24](casos-de-teste.md#ct-u24), [CT-U25](casos-de-teste.md#ct-u25), [CT-U26](casos-de-teste.md#ct-u26), [CT-U27](casos-de-teste.md#ct-u27), [CT-U28](casos-de-teste.md#ct-u28), [CT-E33](casos-de-teste.md#ct-e33), [CT-E34](casos-de-teste.md#ct-e34), [CT-E35](casos-de-teste.md#ct-e35), [CT-E36](casos-de-teste.md#ct-e36), [CT-M16](casos-de-teste.md#ct-m16) | Passou, com itens pendentes |
| <a id="cn10"></a>CN10 | **Painel de resultados** | Mostrar os números do módulo UEQ, comparar versões, guardar a visão na URL e funcionar com daltonismo, alto contraste e 320 px | [RF43](requisitos.md#rf43), [RF44](requisitos.md#rf44), [RF45](requisitos.md#rf45), [RF46](requisitos.md#rf46), [RF47](requisitos.md#rf47), [RF48](requisitos.md#rf48), [RF50](requisitos.md#rf50), [RNF02](requisitos.md#rnf02), [RNF07](requisitos.md#rnf07), [RNF08](requisitos.md#rnf08), [RNF22](requisitos.md#rnf22) | [CT-U42](casos-de-teste.md#ct-u42), [CT-U43](casos-de-teste.md#ct-u43), [CT-U44](casos-de-teste.md#ct-u44), [CT-E29](casos-de-teste.md#ct-e29), [CT-E30](casos-de-teste.md#ct-e30), [CT-E31](casos-de-teste.md#ct-e31), [CT-E32](casos-de-teste.md#ct-e32), [CT-E72](casos-de-teste.md#ct-e72), [CT-U60](casos-de-teste.md#ct-u60) | Passou |
| <a id="cn11"></a>CN11 | **Exportação em CSV** | Baixar os três CSV com nome datado, BOM e o formato de cada um, e a planilha oficial em XLSX | [RF56](requisitos.md#rf56), [RF57](requisitos.md#rf57), [RF58](requisitos.md#rf58), [RF59](requisitos.md#rf59), [RNF22](requisitos.md#rnf22) | [CT-U31](casos-de-teste.md#ct-u31), [CT-U32](casos-de-teste.md#ct-u32), [CT-U33](casos-de-teste.md#ct-u33), [CT-U34](casos-de-teste.md#ct-u34), [CT-U35](casos-de-teste.md#ct-u35), [CT-U37](casos-de-teste.md#ct-u37), [CT-U38](casos-de-teste.md#ct-u38), [CT-E37](casos-de-teste.md#ct-e37) | Passou |
| <a id="cn12"></a>CN12 | **Painel em PDF** | Baixar o painel em PDF e conferir a página de impressão | [RF60](requisitos.md#rf60) | [CT-E39](casos-de-teste.md#ct-e39), [CT-E40](casos-de-teste.md#ct-e40) | Passou |
| <a id="cn13"></a>CN13 | **Importação por CSV** | Importar respostas com prévia, recusar arquivo com erro e marcar as importadas | [RF61](requisitos.md#rf61), [RNF02](requisitos.md#rnf02) | [CT-U39](casos-de-teste.md#ct-u39), [CT-U40](casos-de-teste.md#ct-u40), [CT-U41](casos-de-teste.md#ct-u41), [CT-E42](casos-de-teste.md#ct-e42), [CT-E43](casos-de-teste.md#ct-e43), [CT-E44](casos-de-teste.md#ct-e44) | Passou |
| <a id="cn14"></a>CN14 | **Cores e contraste** | Garantir o contraste de todos os pares de cor do tema | [RNF06](requisitos.md#rnf06), [RNF07](requisitos.md#rnf07) | [CT-U51](casos-de-teste.md#ct-u51), [CT-U52](casos-de-teste.md#ct-u52) | Passou |
| <a id="cn15"></a>CN15 | **Validação contra a planilha oficial** | Comparar cada número da ferramenta com a UEQ Data Analysis Tool, com tolerância de 1e-6, e conferir que a planilha exportada pela ferramenta é a oficial preenchida | [RF59](requisitos.md#rf59), [RNF11](requisitos.md#rnf11) | [CT-U29](casos-de-teste.md#ct-u29), [CT-U70](casos-de-teste.md#ct-u70), [CT-U79](casos-de-teste.md#ct-u79), [CT-U80](casos-de-teste.md#ct-u80), [CT-E96](casos-de-teste.md#ct-e96), [CT-M15](casos-de-teste.md#ct-m15) | Passou |
| <a id="cn16"></a>CN16 | **UEQ-S** | Escolher o UEQ-S ao criar o estudo sabendo o que muda, responder os 8 pares, ver a avaliação na aba UEQ-S, exportar a planilha oficial do UEQ-S e comparar cada número com ela, também a partir de um estudo do UEQ completo | [RF62](requisitos.md#rf62), [RNF01](requisitos.md#rnf01), [RNF02](requisitos.md#rnf02), [RNF03](requisitos.md#rnf03), [RNF11](requisitos.md#rnf11) | [CT-U53](casos-de-teste.md#ct-u53), [CT-U71](casos-de-teste.md#ct-u71), [CT-U72](casos-de-teste.md#ct-u72), [CT-U73](casos-de-teste.md#ct-u73), [CT-U74](casos-de-teste.md#ct-u74), [CT-U75](casos-de-teste.md#ct-u75), [CT-U76](casos-de-teste.md#ct-u76), [CT-U77](casos-de-teste.md#ct-u77), [CT-E97](casos-de-teste.md#ct-e97), [CT-E98](casos-de-teste.md#ct-e98), [CT-E99](casos-de-teste.md#ct-e99), [CT-E100](casos-de-teste.md#ct-e100), [CT-E101](casos-de-teste.md#ct-e101), [CT-E102](casos-de-teste.md#ct-e102), [CT-M26](casos-de-teste.md#ct-m26) | Passou |
| <a id="cn18"></a>CN18 | **Documentação na ferramenta** | Navegar pelas seções e documentos com e sem conta, seguir links e âncoras, ver os diagramas e baixar os arquivos, sem violações de acessibilidade | [RF63](requisitos.md#rf63), [RF64](requisitos.md#rf64), [RF65](requisitos.md#rf65), [RNF01](requisitos.md#rnf01), [RNF02](requisitos.md#rnf02) | [CT-U54](casos-de-teste.md#ct-u54), [CT-U55](casos-de-teste.md#ct-u55), [CT-U56](casos-de-teste.md#ct-u56), [CT-U57](casos-de-teste.md#ct-u57), [CT-E47](casos-de-teste.md#ct-e47), [CT-E48](casos-de-teste.md#ct-e48), [CT-E49](casos-de-teste.md#ct-e49), [CT-E50](casos-de-teste.md#ct-e50), [CT-E51](casos-de-teste.md#ct-e51), [CT-E57](casos-de-teste.md#ct-e57), [CT-E62](casos-de-teste.md#ct-e62), [CT-E84](casos-de-teste.md#ct-e84), [CT-E85](casos-de-teste.md#ct-e85), [CT-E86](casos-de-teste.md#ct-e86), [CT-E87](casos-de-teste.md#ct-e87), [CT-U64](casos-de-teste.md#ct-u64), [CT-U65](casos-de-teste.md#ct-u65) | Passou |
| <a id="cn19"></a>CN19 | **Navegação e barra fixa** | Manter a barra superior à vista durante a rolagem, sem esconder o foco nem as âncoras, com menu no celular | [RNF03](requisitos.md#rnf03), [RNF23](requisitos.md#rnf23) | [CT-E53](casos-de-teste.md#ct-e53), [CT-E54](casos-de-teste.md#ct-e54), [CT-E55](casos-de-teste.md#ct-e55), [CT-E56](casos-de-teste.md#ct-e56) | Passou |
| <a id="cn20"></a>CN20 | **Página inicial e janelas** | Apresentar a ferramenta a quem não tem conta, abrir Entrar e Criar conta numa janela sem rolar, fechar devolvendo o foco e entregar o ícone do site | [RF02](requisitos.md#rf02), [RF11](requisitos.md#rf11) | [CT-E58](casos-de-teste.md#ct-e58), [CT-E59](casos-de-teste.md#ct-e59), [CT-E60](casos-de-teste.md#ct-e60), [CT-E61](casos-de-teste.md#ct-e61), [CT-E69](casos-de-teste.md#ct-e69), [CT-E70](casos-de-teste.md#ct-e70) | Passou |
| <a id="cn21"></a>CN21 | **Equipe e notificações** | Convidar por e-mail, aceitar no sino, limitar o que o leitor faz e avisar a equipe | [RF20](requisitos.md#rf20), [RF21](requisitos.md#rf21), [RF22](requisitos.md#rf22), [RF23](requisitos.md#rf23), [RNF03](requisitos.md#rnf03) | [CT-U59](casos-de-teste.md#ct-u59), [CT-U81](casos-de-teste.md#ct-u81), [CT-E63](casos-de-teste.md#ct-e63), [CT-E64](casos-de-teste.md#ct-e64) | Passou |
| <a id="cn22"></a>CN22 | **Aprender a usar** | Explicar cada página na ajuda (?) e guiar o primeiro acesso com um tour que pode ser pulado | [RF09](requisitos.md#rf09), [RF10](requisitos.md#rf10) | [CT-E65](casos-de-teste.md#ct-e65), [CT-E66](casos-de-teste.md#ct-e66) | Passou |
| <a id="cn23"></a>CN23 | **Proteção de dados** | Cumprir a LGPD na interface e no servidor: política pública, cabeçalhos, criptografia, limite de tentativas e download dos dados | [RF07](requisitos.md#rf07), [RF25](requisitos.md#rf25), [RNF01](requisitos.md#rnf01), [RNF02](requisitos.md#rnf02), [RNF14](requisitos.md#rnf14), [RNF16](requisitos.md#rnf16), [RNF18](requisitos.md#rnf18), [RNF19](requisitos.md#rnf19) | [CT-U58](casos-de-teste.md#ct-u58), [CT-E73](casos-de-teste.md#ct-e73), [CT-E74](casos-de-teste.md#ct-e74), [CT-E75](casos-de-teste.md#ct-e75), [CT-E76](casos-de-teste.md#ct-e76), [CT-E77](casos-de-teste.md#ct-e77), [CT-E78](casos-de-teste.md#ct-e78), [CT-E79](casos-de-teste.md#ct-e79), [CT-E80](casos-de-teste.md#ct-e80), [CT-E81](casos-de-teste.md#ct-e81), [CT-E92](casos-de-teste.md#ct-e92), [CT-U69](casos-de-teste.md#ct-u69) | Passou |
| <a id="cn24"></a>CN24 | **Idioma da ferramenta** | Escolher o idioma ao criar a conta, trocar em Minha conta e manter o catálogo de textos em dia | [RF08](requisitos.md#rf08), [RF35](requisitos.md#rf35), [RNF27](requisitos.md#rnf27) | [CT-U62](casos-de-teste.md#ct-u62), [CT-U63](casos-de-teste.md#ct-u63), [CT-U66](casos-de-teste.md#ct-u66), [CT-U67](casos-de-teste.md#ct-u67), [CT-U68](casos-de-teste.md#ct-u68), [CT-U78](casos-de-teste.md#ct-u78), [CT-E67](casos-de-teste.md#ct-e67), [CT-E94](casos-de-teste.md#ct-e94), [CT-E95](casos-de-teste.md#ct-e95) | Passou, [CT-E108](casos-de-teste.md#ct-e108), [CT-E109](casos-de-teste.md#ct-e109), [CT-E110](casos-de-teste.md#ct-e110) |
| <a id="cn25"></a>CN25 | **Cenários de demonstração** | Gerar respostas sintéticas coerentes com o perfil de cada cenário | [RF67](requisitos.md#rf67) | [CT-U61](casos-de-teste.md#ct-u61) | Passou |
| <a id="cn17"></a>CN17 | **Verificação manual com pessoas** | O que a automação não vê: leitor de tela real, celular real, zoom, espaçamento de texto, avaliação heurística e teste com usuários | [RF09](requisitos.md#rf09), [RF13](requisitos.md#rf13), [RF22](requisitos.md#rf22), [RF24](requisitos.md#rf24), [RF25](requisitos.md#rf25), [RF27](requisitos.md#rf27), [RF28](requisitos.md#rf28), [RF29](requisitos.md#rf29), [RF34](requisitos.md#rf34), [RF43](requisitos.md#rf43), [RNF01](requisitos.md#rnf01), [RNF02](requisitos.md#rnf02), [RNF03](requisitos.md#rnf03), [RNF04](requisitos.md#rnf04), [RNF05](requisitos.md#rnf05), [RNF06](requisitos.md#rnf06), [RNF07](requisitos.md#rnf07), [RNF08](requisitos.md#rnf08), [RNF19](requisitos.md#rnf19), [RNF20](requisitos.md#rnf20), [RNF21](requisitos.md#rnf21), [RNF23](requisitos.md#rnf23), [RNF24](requisitos.md#rnf24) | [CT-M01](casos-de-teste.md#ct-m01), [CT-M02](casos-de-teste.md#ct-m02), [CT-M03](casos-de-teste.md#ct-m03), [CT-M04](casos-de-teste.md#ct-m04), [CT-M05](casos-de-teste.md#ct-m05), [CT-M06](casos-de-teste.md#ct-m06), [CT-M07](casos-de-teste.md#ct-m07), [CT-M08](casos-de-teste.md#ct-m08), [CT-M09](casos-de-teste.md#ct-m09), [CT-M10](casos-de-teste.md#ct-m10), [CT-M11](casos-de-teste.md#ct-m11), [CT-M12](casos-de-teste.md#ct-m12), [CT-M13](casos-de-teste.md#ct-m13), [CT-M14](casos-de-teste.md#ct-m14), [CT-M18](casos-de-teste.md#ct-m18), [CT-M19](casos-de-teste.md#ct-m19), [CT-M20](casos-de-teste.md#ct-m20), [CT-M21](casos-de-teste.md#ct-m21), [CT-M22](casos-de-teste.md#ct-m22), [CT-M23](casos-de-teste.md#ct-m23), [CT-M24](casos-de-teste.md#ct-m24), [CT-M25](casos-de-teste.md#ct-m25) | Manual, não executado |

## Casos de ponta a ponta

Cada caso é um `test(...)` do Playwright. O título no código é o que aparece no relatório.

### CT-E01

**Quem abre a ferramenta sem conta vê a página inicial, que explica o que ela faz.**

| Campo | Valor |
|---|---|
| Cenário | [CN01 · Acesso e autenticação](#cn01) |
| Teste | `tests/e2e/inicial.spec.ts` › "a raiz apresenta a ferramenta para quem não tem sessão e passa no axe" |
| Pré-condições | Navegador sem cookie de sessão. |
| Requisitos | [RF11](requisitos.md#rf11), [RNF01](requisitos.md#rnf01) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir /.
2. Abrir o menu, se a tela for estreita.
3. Rodar o axe.

Resultado esperado: A URL continua em /. O h1 é "Estudos de experiência do usuário com o UEQ" e aparecem as seções O que é o UEQ, Como ler os resultados, Como funciona, Estudos sobre o método e Créditos, com os grupos Atratividade, Qualidade pragmática e Qualidade hedônica. A barra tem Documentação (sem aria-current) e o botão Entrar, e nada de Estudos. Zero violações.

### CT-E02

**O link de pular blocos é o primeiro elemento focável.**

| Campo | Valor |
|---|---|
| Cenário | [CN01 · Acesso e autenticação](#cn01) |
| Teste | `tests/e2e/inicial.spec.ts` › "o primeiro Tab leva ao link de pular para o conteúdo" |
| Pré-condições | Página inicial (/) aberta. |
| Requisitos | [RNF03](requisitos.md#rnf03) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Apertar Tab.
2. Apertar Enter.

Resultado esperado: O primeiro Tab foca "Pular para o conteúdo"; o Enter leva o foco para main#conteudo.

### CT-E03

**Cadastrar, sair e entrar de novo funciona só com o teclado.**

| Campo | Valor |
|---|---|
| Cenário | [CN01 · Acesso e autenticação](#cn01) |
| Teste | `tests/e2e/autenticacao.spec.ts` › "cadastra, sai e entra de novo usando só o teclado" |
| Pré-condições | E-mail de teste novo. |
| Requisitos | [RF01](requisitos.md#rf01), [RF02](requisitos.md#rf02), [RNF03](requisitos.md#rnf03) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Em /cadastrar, chegar a cada campo da janela com Tab e digitar nome, e-mail e senha.
2. Apertar Enter.
3. Chegar com Tab ao botão Sair e apertar Enter.
4. Na janela de confirmação, apertar Enter.
5. Na página inicial, chegar com Tab ao botão Entrar da barra, apertar Enter e entrar só com teclado.

Resultado esperado: Depois do cadastro aparece "Seus estudos". Sair abre a janela "Sair da conta?" com o foco no botão Sair; confirmar leva a /?aviso=saiu com "Você saiu da sua conta." em role=status. Entrar abre a janela com o foco no E-mail, e a nova entrada termina na página inicial.

### CT-E04

**A página pedida sem sessão é retomada depois do login.**

| Campo | Valor |
|---|---|
| Cenário | [CN01 · Acesso e autenticação](#cn01) |
| Teste | `tests/e2e/autenticacao.spec.ts` › "rota protegida sem sessão vai para Entrar e volta para ela depois do login" |
| Pré-condições | Conta criada; cookies apagados. |
| Requisitos | [RF03](requisitos.md#rf03) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir /conta.
2. Entrar com a conta.

Resultado esperado: Primeiro a URL vira /entrar?voltar=%2Fconta; depois do login a pessoa está em /conta, com o título "Minha conta".

### CT-E05

**As rotas do participante não passam pela proteção de sessão.**

| Campo | Valor |
|---|---|
| Cenário | [CN04 · Isolamento e proteção de dados](#cn04) |
| Teste | `tests/e2e/autenticacao.spec.ts` › "participante nunca precisa de sessão" |
| Pré-condições | Navegador sem cookie. |
| Requisitos | [RF24](requisitos.md#rf24) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir /r/qualquer-estudo.

Resultado esperado: A URL continua em /r/qualquer-estudo e a resposta não é o redirecionamento 307 para Entrar.

### CT-E06

**As janelas de acesso não têm violação WCAG 2.2 A/AA, nem no estado de erro.**

| Campo | Valor |
|---|---|
| Cenário | [CN01 · Acesso e autenticação](#cn01) |
| Teste | `tests/e2e/autenticacao.spec.ts` › "Entrar e Criar conta passam no axe, inclusive com erro" |
| Pré-condições | Nenhuma. |
| Requisitos | [RF01](requisitos.md#rf01), [RF02](requisitos.md#rf02), [RNF01](requisitos.md#rnf01) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir /entrar e rodar o axe com a janela aberta.
2. Entrar com credenciais inexistentes e rodar o axe.
3. Abrir /cadastrar e rodar o axe.
4. Enviar o cadastro vazio e rodar o axe.

Resultado esperado: Zero violações nos quatro estados. O erro de login mostra "Não foi possível entrar". O cadastro vazio mostra o resumo "Corrija 3 campos para continuar" com o foco, o Nome com aria-invalid e "Informe seu nome."

### CT-E07

**Cada link do resumo de erros leva ao campo com problema.**

| Campo | Valor |
|---|---|
| Cenário | [CN01 · Acesso e autenticação](#cn01) |
| Teste | `tests/e2e/autenticacao.spec.ts` › "o link do resumo de erros leva ao campo" |
| Pré-condições | Nenhuma. |
| Requisitos | [RF01](requisitos.md#rf01) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Cadastrar com senha "curta".
2. Clicar no link "Senha: a senha precisa ter pelo menos 8 caracteres".

Resultado esperado: O foco vai para o campo Senha, que mantém o que a pessoa digitou.

### CT-E08

**O botão Mostrar senha funciona e informa o estado.**

| Campo | Valor |
|---|---|
| Cenário | [CN01 · Acesso e autenticação](#cn01) |
| Teste | `tests/e2e/autenticacao.spec.ts` › "Mostrar senha alterna a visibilidade e anuncia o estado" |
| Pré-condições | Página /entrar aberta. |
| Requisitos | [RF01](requisitos.md#rf01), [RF02](requisitos.md#rf02) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Clicar em "Mostrar senha".

Resultado esperado: O campo passa a type=text e o botão de aria-pressed=false para true.

### CT-E09

**Editar dados cadastrais confirma o resultado e valida.**

| Campo | Valor |
|---|---|
| Cenário | [CN02 · Minha conta](#cn02) |
| Teste | `tests/e2e/conta.spec.ts` › "Minha conta salva os dados, anuncia o resultado e passa no axe" |
| Pré-condições | Pesquisador logado. |
| Requisitos | [RF04](requisitos.md#rf04), [RNF20](requisitos.md#rnf20) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir Minha conta, rodar o axe e seguir para Dados cadastrais.
2. Trocar o nome e salvar.
3. Apagar o nome e salvar.
4. Rodar o axe.

Resultado esperado: O link Minha conta fica com aria-current=page, e o painel leva a /conta/dados. Salvar mostra "Dados salvos.". Nome vazio leva o foco ao resumo "Corrija 1 campo". Zero violações.

### CT-E10

**Trocar a senha exige a senha atual e derruba as outras sessões.**

| Campo | Valor |
|---|---|
| Cenário | [CN02 · Minha conta](#cn02) |
| Teste | `tests/e2e/conta.spec.ts` › "trocar a senha encerra a sessão aberta em outro navegador" |
| Pré-condições | A mesma conta logada em dois navegadores. |
| Requisitos | [RF05](requisitos.md#rf05), [RNF15](requisitos.md#rnf15) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Em /conta/senha, trocar a senha informando a senha atual errada.
2. Repetir com a senha atual certa.
3. No outro navegador, abrir /conta.
4. Entrar com a senha nova.

Resultado esperado: Senha atual errada mostra "A senha atual não confere…". Com a certa: "Senha trocada. As outras sessões abertas foram encerradas." e o campo é limpo. O outro navegador vai para Entrar e só entra com a senha nova.

### CT-E11

**Excluir a conta pede confirmação numa janela, com o e-mail digitado, e apaga o acesso.**

| Campo | Valor |
|---|---|
| Cenário | [CN02 · Minha conta](#cn02) |
| Teste | `tests/e2e/conta.spec.ts` › "excluir a conta exige digitar o e-mail e apaga o acesso" |
| Pré-condições | Pesquisador logado. |
| Requisitos | [RF06](requisitos.md#rf06), [RNF21](requisitos.md#rnf21) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Clicar em "Excluir minha conta".
2. Cancelar; abrir de novo e apertar Esc.
3. Abrir de novo e digitar outro e-mail.
4. Digitar o e-mail certo e confirmar.
5. Tentar entrar.

Resultado esperado: Abre a janela "Excluir sua conta?" com o aviso do que vai junto e o foco no campo; zero violações. Cancelar e Esc fecham e devolvem o foco ao botão. E-mail errado: "Esse não é o e-mail da sua conta. Nada foi excluído.". E-mail certo: /?aviso=excluida com "Conta excluída…". O login seguinte falha.

### CT-E12

**Pesquisador novo vê o estado vazio acessível.**

| Campo | Valor |
|---|---|
| Cenário | [CN03 · Gestão de estudos](#cn03) |
| Teste | `tests/e2e/estudos.spec.ts` › "lista vazia mostra o estado vazio e passa no axe" |
| Pré-condições | Pesquisador recém-cadastrado. |
| Requisitos | [RF12](requisitos.md#rf12), [RNF01](requisitos.md#rnf01) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir /estudos.

Resultado esperado: Aparece "Você ainda não tem estudos." e o axe não acha violação.

### CT-E13

**O produto vira sugestão de nome da primeira versão e o foco acompanha adicionar e remover.**

| Campo | Valor |
|---|---|
| Cenário | [CN03 · Gestão de estudos](#cn03) |
| Teste | `tests/e2e/estudos.spec.ts` › "o produto sugere o nome da primeira versão e o foco acompanha adicionar e remover" |
| Pré-condições | Pesquisador logado. |
| Requisitos | [RF13](requisitos.md#rf13) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Em /estudos/novo, digitar o produto "Portal do aluno".
2. Clicar em Adicionar versão.
3. Clicar em Remover versão 2 e cancelar na janela.
4. Clicar de novo em Remover versão 2 e confirmar com Enter.

Resultado esperado: A Versão 1 recebe "Portal do aluno" com a nota "Sugerido a partir do produto avaliado. Pode trocar.". Adicionar foca a Versão 2. Remover abre a janela "Remover a versão 2?": Cancelar mantém a versão; confirmar (o foco já está no botão) remove e devolve o foco a Adicionar versão.

### CT-E14

**O formulário vazio é recusado com resumo acessível.**

| Campo | Valor |
|---|---|
| Cenário | [CN03 · Gestão de estudos](#cn03) |
| Teste | `tests/e2e/estudos.spec.ts` › "criar estudo com campos faltando mostra o resumo e passa no axe" |
| Pré-condições | Pesquisador logado. |
| Requisitos | [RF13](requisitos.md#rf13), [RNF01](requisitos.md#rnf01) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Rodar o axe em /estudos/novo.
2. Clicar em Criar estudo sem preencher.
3. Rodar o axe.

Resultado esperado: O resumo "Corrija 4 campos para continuar" recebe o foco, aparece "Dê um título ao estudo." e a Versão 1 fica com aria-invalid. Zero violações.

### CT-E15

**As transições de status mudam o comportamento do link.**

| Campo | Valor |
|---|---|
| Cenário | [CN03 · Gestão de estudos](#cn03) |
| Teste | `tests/e2e/estudos.spec.ts` › "abre, encerra e reabre a coleta, e o link público acompanha" |
| Pré-condições | Estudo criado em rascunho; uma aba de participante. |
| Requisitos | [RF15](requisitos.md#rf15), [RNF20](requisitos.md#rnf20) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir o link como participante.
2. Abrir a coleta.
3. Encerrar a coleta e recarregar o link.
4. Reabrir a coleta.

Resultado esperado: Rascunho: "Este estudo ainda não está aberto". Aberto: "Coleta aberta. O link já aceita respostas." e "Aberto · aceitando respostas". Encerrado: "A coleta deste estudo foi encerrada". Reaberto: "Coleta reaberta…". Axe sem violações.

### CT-E16

**Copiar o link funciona pelo teclado e anuncia.**

| Campo | Valor |
|---|---|
| Cenário | [CN03 · Gestão de estudos](#cn03) |
| Teste | `tests/e2e/estudos.spec.ts` › "Copiar link anuncia o resultado e funciona pelo teclado" |
| Pré-condições | Estudo aberto. Só no Chromium (permissão de área de transferência). |
| Requisitos | [RF16](requisitos.md#rf16), [RNF20](requisitos.md#rnf20) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Focar "Copiar link" e apertar Enter.
2. Ler a área de transferência.

Resultado esperado: Aparece "Link copiado." e a área de transferência tem um endereço /r/ com slug de 6 caracteres.

### CT-E17

**A lista é uma tabela acessível.**

| Campo | Valor |
|---|---|
| Cenário | [CN03 · Gestão de estudos](#cn03) |
| Teste | `tests/e2e/estudos.spec.ts` › "a lista mostra o estudo numa tabela com o título como link" |
| Pré-condições | Um estudo criado. |
| Requisitos | [RF12](requisitos.md#rf12) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir /estudos.

Resultado esperado: A tabela tem caption, cabeçalho Respostas, o título como link dentro do cabeçalho da linha e o status Rascunho. Zero violações.

### CT-E18

**Editar o estudo grava e confirma.**

| Campo | Valor |
|---|---|
| Cenário | [CN03 · Gestão de estudos](#cn03) |
| Teste | `tests/e2e/estudos.spec.ts` › "editar salva as mudanças e avisa" |
| Pré-condições | Um estudo criado. |
| Requisitos | [RF14](requisitos.md#rf14) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Clicar em Editar estudo.
2. Trocar o título e salvar.

Resultado esperado: Aparece "Alterações salvas." e o título novo é o h1 da página do estudo.

### CT-E19

**Excluir o estudo exige digitar o título.**

| Campo | Valor |
|---|---|
| Cenário | [CN03 · Gestão de estudos](#cn03) |
| Teste | `tests/e2e/estudos.spec.ts` › "excluir pede o título e apaga o estudo" |
| Pré-condições | Um estudo com 2 versões. |
| Requisitos | [RF17](requisitos.md#rf17), [RNF21](requisitos.md#rnf21) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Clicar em Excluir estudo.
2. Digitar outro título e confirmar.
3. Digitar o título certo e confirmar.

Resultado esperado: O campo recebe o foco e a tela diz "Excluir apaga o estudo e as 2 versões.". Texto errado: "…Nada foi excluído.". Título certo: /estudos?aviso=excluido, "Estudo excluído." e a lista vazia.

### CT-E20

**O endereço do estudo não serve para outra conta.**

| Campo | Valor |
|---|---|
| Cenário | [CN04 · Isolamento e proteção de dados](#cn04) |
| Teste | `tests/e2e/estudos.spec.ts` › "outro pesquisador não vê o estudo pelo endereço" |
| Pré-condições | Estudo criado pela conta A; conta B logada em outro navegador. |
| Requisitos | [RNF17](requisitos.md#rnf17) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Com a conta B, abrir o endereço do estudo da conta A.

Resultado esperado: A resposta é 404, igual à de um estudo inexistente.

### CT-E21

**O participante vai do consentimento ao fim e o pesquisador vê a resposta.**

| Campo | Valor |
|---|---|
| Cenário | [CN05 · Participação no estudo](#cn05) |
| Teste | `tests/e2e/questionario.spec.ts` › "fluxo completo do participante, com axe em todas as etapas" |
| Pré-condições | Estudo aberto. No projeto celular, janela de 390 px. |
| Requisitos | [RF24](requisitos.md#rf24), [RF25](requisitos.md#rf25), [RF27](requisitos.md#rf27), [RF32](requisitos.md#rf32), [RF33](requisitos.md#rf33), [RNF01](requisitos.md#rnf01), [RNF12](requisitos.md#rnf12) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir o link.
2. Concordar.
3. Marcar os 26 itens e enviar.
4. Marcar "25 a 34 anos" e continuar.
5. Recarregar a página do pesquisador.

Resultado esperado: Cada etapa tem título próprio (Consentimento, Questionário, Dados opcionais, Respostas registradas) e a etapa atual tem aria-current=step. Nenhum rádio vem marcado. O contador chega a "26 de 26 respondidos". Zero violações em todas as etapas. O pesquisador vê "1 resposta · 1 suspeita · 1 na análise".

### CT-E22

**O questionário inteiro funciona só com teclado e o foco nunca fica escondido.**

| Campo | Valor |
|---|---|
| Cenário | [CN06 · Acessibilidade do questionário](#cn06) |
| Teste | `tests/e2e/questionario.spec.ts` › "fluxo completo só com teclado, com o foco sempre visível" |
| Pré-condições | Estudo aberto. |
| Requisitos | [RF28](requisitos.md#rf28), [RNF03](requisitos.md#rnf03) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Chegar a Concordo com Tab e apertar Enter.
2. Em cada um dos 26 itens: Tab até o grupo, Espaço, seta para a direita.
3. Tab até Enviar e Enter.
4. Tab até Pular esta etapa e Enter.

Resultado esperado: Em cada item o elemento focado está na tela e acima do rodapé fixo, e a segunda posição fica marcada. A pessoa chega a /fim.

### CT-E23

**Enviar faltando itens mostra quais faltam e leva até eles.**

| Campo | Valor |
|---|---|
| Cenário | [CN05 · Participação no estudo](#cn05) |
| Teste | `tests/e2e/questionario.spec.ts` › "envio incompleto leva o foco ao resumo e os links levam aos itens" |
| Pré-condições | Participação iniciada. |
| Requisitos | [RF29](requisitos.md#rf29) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Marcar todos menos os itens 7 e 19 e enviar.
2. Clicar em "Ir para o item 19".

Resultado esperado: O resumo "Faltam 2 itens: 7 e 19" recebe o foco, o título da aba começa com "Faltam 2 itens" e o item 7 tem a descrição "Este item não foi respondido". O link foca o primeiro rádio do item 19, visível acima do rodapé. Zero violações.

### CT-E24

**A árvore de acessibilidade do item é a especificada.**

| Campo | Valor |
|---|---|
| Cenário | [CN06 · Acessibilidade do questionário](#cn06) |
| Teste | `tests/e2e/questionario.spec.ts` › "cada item é um grupo com legenda e 7 rádios com posição e polo" |
| Pré-condições | Participação iniciada. |
| Requisitos | [RF27](requisitos.md#rf27), [RNF04](requisitos.md#rnf04), [RNF09](requisitos.md#rnf09) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Ler a árvore de acessibilidade do item 4.

Resultado esperado: Grupo "Item 4 de 26: De Fácil aprendizagem ou De difícil aprendizagem" com 7 rádios: "1 de 7, mais perto de De Fácil aprendizagem" … "4 de 7, centro" … "7 de 7, mais perto de De difícil aprendizagem".

### CT-E25

**O link do participante não rola na horizontal em 320 px.**

| Campo | Valor |
|---|---|
| Cenário | [CN06 · Acessibilidade do questionário](#cn06) |
| Teste | `tests/e2e/questionario.spec.ts` › "em 320 px (zoom de 400%) nenhuma etapa rola na horizontal" |
| Pré-condições | Estudo aberto; janela de 320 × 640. |
| Requisitos | [RNF02](requisitos.md#rnf02) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Conferir o consentimento.
2. Concordar e conferir o questionário.
3. Abrir Sair sem enviar e conferir.
4. Continuar, responder, enviar e conferir os dados opcionais.

Resultado esperado: Em todas as etapas a largura do documento não passa da janela.

### CT-E26

**Recarregar não perde o que foi marcado.**

| Campo | Valor |
|---|---|
| Cenário | [CN05 · Participação no estudo](#cn05) |
| Teste | `tests/e2e/questionario.spec.ts` › "recarregar a página recupera as respostas marcadas" |
| Pré-condições | Participação iniciada. |
| Requisitos | [RF30](requisitos.md#rf30) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Marcar os itens 1 e 2.
2. Recarregar.

Resultado esperado: Aparece "Recuperamos as respostas que você já tinha marcado.", o item 1 continua marcado e o contador mostra "2 de 26 respondidos".

### CT-E27

**Desistir pede confirmação numa janela e não grava nada.**

| Campo | Valor |
|---|---|
| Cenário | [CN05 · Participação no estudo](#cn05) |
| Teste | `tests/e2e/questionario.spec.ts` › "sair sem enviar confirma numa janela e não grava nada" |
| Pré-condições | Participação iniciada com um item marcado. |
| Requisitos | [RF31](requisitos.md#rf31), [RNF21](requisitos.md#rnf21) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Clicar em Sair sem enviar no rodapé e rodar o axe.
2. Apertar Esc.
3. Clicar de novo em Sair sem enviar e confirmar na janela.
4. Abrir o link de novo.
5. Recarregar a página do pesquisador.

Resultado esperado: Abre a janela "Sair sem enviar? Nada do que você marcou será gravado." com o foco em Continuar respondendo; zero violações. Esc fecha, a resposta continua marcada e o foco volta para Sair sem enviar. Confirmar leva a /saiu ("Você saiu do estudo", sem violações). O link volta ao termo, e o pesquisador vê "0 respostas · 0 na análise".

### CT-E28

**Recusar não grava, e o mesmo navegador não responde duas vezes.**

| Campo | Valor |
|---|---|
| Cenário | [CN05 · Participação no estudo](#cn05) |
| Teste | `tests/e2e/questionario.spec.ts` › "não quero participar sai sem gravar e o link respondido não aceita outro envio" |
| Pré-condições | Estudo aberto. |
| Requisitos | [RF25](requisitos.md#rf25), [RF33](requisitos.md#rf33) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Clicar em Não quero participar.
2. Abrir o link, concordar, responder, enviar e pular os dados opcionais.
3. Abrir o link de novo.

Resultado esperado: A recusa mostra "Você saiu do estudo". Depois de responder, o link mostra "Você já respondeu este estudo".

### CT-E29

**O painel mostra os números de analisarEstudo e a visão fica na URL.**

| Campo | Valor |
|---|---|
| Cenário | [CN10 · Painel de resultados](#cn10) |
| Teste | `tests/e2e/resultados.spec.ts` › "mostra os números do módulo UEQ e guarda versão e modo na URL" |
| Pré-condições | Estudo com a fixture basico na versão 1 (20) e inconsistente na versão 2 (15). |
| Requisitos | [RF43](requisitos.md#rf43), [RF46](requisitos.md#rf46), [RF47](requisitos.md#rf47), [RF48](requisitos.md#rf48), [RNF08](requisitos.md#rnf08) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir Resultados e rodar o axe.
2. Escolher a versão 1 no seletor.
3. Recarregar.
4. Clicar em Agrupado por escala.
5. Clicar em Comparar versões e rodar o axe.
6. Voltar no navegador.

Resultado esperado: Atratividade da versão 1: 0,73, IC de 0,33 a 1,14, alfa 0,92, e o gráfico anuncia "Atratividade: média 0,73, IC de 0,33 a 1,14, neutra". O seletor mantém o foco e a URL ganha versao=, itens=escala e modo=comparar. Recarregar mantém a versão. A legenda diz "círculo vazado · n = 15". Voltar sai do modo comparar. Zero violações.

### CT-E30

**Amostra de 1 gera o aviso e o gráfico sem IC.**

| Campo | Valor |
|---|---|
| Cenário | [CN10 · Painel de resultados](#cn10) |
| Teste | `tests/e2e/resultados.spec.ts` › "com uma resposta só avisa que não há intervalo de confiança" |
| Pré-condições | Estudo com 1 resposta. |
| Requisitos | [RF45](requisitos.md#rf45) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir Resultados.

Resultado esperado: Aparece "Amostra insuficiente para intervalo de confiança." e o gráfico anuncia "…sem intervalo de confiança".

### CT-E31

**O painel não rola na horizontal em 320 px.**

| Campo | Valor |
|---|---|
| Cenário | [CN10 · Painel de resultados](#cn10) |
| Teste | `tests/e2e/resultados.spec.ts` › "em 320 px o painel não rola na horizontal, nos dois modos" |
| Pré-condições | Estudo com 5 respostas em cada versão; janela de 320 × 640. |
| Requisitos | [RNF02](requisitos.md#rnf02) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir Resultados.
2. Abrir Comparar versões.

Resultado esperado: Nos dois modos a largura do documento não passa da janela.

### CT-E32

**O gráfico de comparação continua legível com deficiências de cor e alto contraste.**

| Campo | Valor |
|---|---|
| Cenário | [CN10 · Painel de resultados](#cn10) |
| Teste | `tests/e2e/resultados.spec.ts` › "gráficos com daltonismo simulado e alto contraste" |
| Pré-condições | Estudo com 8 respostas em cada versão. |
| Requisitos | [RNF07](requisitos.md#rnf07) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir Comparar versões.
2. Emular protanopia, deuteranopia e acromatopsia e capturar o gráfico.
3. Emular forced-colors e capturar.
4. Rodar o axe.

Resultado esperado: As quatro capturas ficam anexadas ao relatório para conferência visual; a legenda diz a forma de cada versão ("círculo cheio"); zero violações.

### CT-E33

**As suspeitas da fixture são detectadas e saem da análise em lote.**

| Campo | Valor |
|---|---|
| Cenário | [CN09 · Respostas suspeitas](#cn09) |
| Teste | `tests/e2e/respostas.spec.ts` › "a fixture inconsistente sai com as 4 suspeitas da equipe e dá para tirá-las da análise" |
| Pré-condições | Estudo com a fixture inconsistente (15). |
| Requisitos | [RF51](requisitos.md#rf51), [RF52](requisitos.md#rf52), [RF54](requisitos.md#rf54) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir Respostas e rodar o axe.
2. Marcar Mostrar só suspeitas.
3. Clicar em Tirar suspeitas da análise.
4. Abrir Resultados e clicar em Ver respostas.

Resultado esperado: A URL ganha suspeitas=1 e aparece "Mostrando 4 de 15.", com 4 suspeitas por amplitude. O lote anuncia "4 participações suspeitas saíram da análise. Nada foi apagado…". O panorama diz "11 na análise e 4 fora". O painel mostra "4 participações fora da análise." e o link volta a Respostas.

### CT-E34

**Tirar e devolver uma participação é anunciado e reversível.**

| Campo | Valor |
|---|---|
| Cenário | [CN09 · Respostas suspeitas](#cn09) |
| Teste | `tests/e2e/respostas.spec.ts` › "incluir e excluir uma participação avisa e nunca apaga" |
| Pré-condições | Estudo com 3 respostas. |
| Requisitos | [RF54](requisitos.md#rf54) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Desmarcar "na análise" da primeira participação.
2. Marcar de novo.

Resultado esperado: Ao desmarcar: "…saiu da análise. Nada foi apagado" e "3 respostas · 2 na análise". Ao marcar: "…voltou para a análise." e "3 respostas · 3 na análise".

### CT-E35

**O detalhe da participação mostra a amplitude das 6 escalas.**

| Campo | Valor |
|---|---|
| Cenário | [CN09 · Respostas suspeitas](#cn09) |
| Teste | `tests/e2e/respostas.spec.ts` › "ver escalas mostra a amplitude de cada escala e destaca as inconsistentes" |
| Pré-condições | Estudo com a linha 1 da fixture inconsistente. |
| Requisitos | [RF53](requisitos.md#rf53) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Clicar em Ver escalas da participação.

Resultado esperado: O botão passa de aria-expanded=false para true e vira Ocultar; a lista tem 6 escalas, as 6 marcadas como inconsistentes. Zero violações.

### CT-E36

**Respostas não rola na horizontal em 320 px.**

| Campo | Valor |
|---|---|
| Cenário | [CN09 · Respostas suspeitas](#cn09) |
| Teste | `tests/e2e/respostas.spec.ts` › "em 320 px a página de respostas não rola na horizontal" |
| Pré-condições | Estudo com 3 respostas; janela de 320 × 640. |
| Requisitos | [RF52](requisitos.md#rf52), [RNF02](requisitos.md#rnf02) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir Respostas.

Resultado esperado: A largura do documento não passa da janela.

### CT-E37

**Os três CSV e a planilha oficial saem com nome, codificação e conteúdo certos.**

| Campo | Valor |
|---|---|
| Cenário | [CN11 · Exportação em CSV](#cn11) |
| Teste | `tests/e2e/exportacao.spec.ts` › "baixa as 4 exportações com nome datado, BOM e o formato de cada uma, e a planilha oficial em .xlsx" |
| Pré-condições | Estudo com basico (20) e inconsistente (15). |
| Requisitos | [RF56](requisitos.md#rf56), [RF57](requisitos.md#rf57), [RF58](requisitos.md#rf58), [RF59](requisitos.md#rf59) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Em Resultados, baixar Respostas brutas, Respostas recodificadas, Resultados por escala e Planilha oficial do UEQ (XLSX), com "Todas as versões" selecionado.

Resultado esperado: Nomes ueq_avaliacao-do-checkout-da-loja-virtual_<tipo>_<aaaa-mm-dd>.csv. Brutas: BOM, cabeçalho id_participacao;versao;… e 35 linhas. Recodificadas com BOM. Resultados: 18 linhas (todas + 2 versões × 6 escalas) com "Checkout da loja virtual;Atratividade;20;0,7333;". Planilha oficial: ueq_avaliacao-do-checkout-da-loja-virtual_planilha-oficial_<aaaa-mm-dd>.xlsx, com as 35 participações em Data!A4 e as 20 primeiras iguais ao respostas.csv da fixture basico, na ordem.

### CT-E38

**A exportação respeita sessão e dono.**

| Campo | Valor |
|---|---|
| Cenário | [CN04 · Isolamento e proteção de dados](#cn04) |
| Teste | `tests/e2e/exportacao.spec.ts` › "sem sessão ou de outro pesquisador, a exportação não sai" |
| Pré-condições | Estudo com 2 respostas; uma segunda conta. |
| Requisitos | [RNF17](requisitos.md#rnf17) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Pedir /api/estudos/<id>/exportar/brutas sem cookie.
2. Pedir com a outra conta.
3. Pedir o tipo inexistente xlsx com o dono.

Resultado esperado: Sem cookie: 307 para /entrar. Outra conta: 404. Tipo inexistente: 404.

### CT-E39

**O PDF do painel é gerado e baixado.**

| Campo | Valor |
|---|---|
| Cenário | [CN12 · Painel em PDF](#cn12) |
| Teste | `tests/e2e/painel-pdf.spec.ts` › "baixa o painel em PDF com nome datado, da versão escolhida" |
| Pré-condições | Estudo com basico e inconsistente. |
| Requisitos | [RF60](requisitos.md#rf60) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Em Resultados, clicar em Painel em PDF.

Resultado esperado: O arquivo se chama ueq_avaliacao-do-checkout-da-loja-virtual_painel_<aaaa-mm-dd>.pdf, começa com %PDF- e tem mais de 20 KB.

### CT-E40

**A página que vira PDF tem o cabeçalho e esconde a navegação na impressão.**

| Campo | Valor |
|---|---|
| Cenário | [CN12 · Painel em PDF](#cn12) |
| Teste | `tests/e2e/painel-pdf.spec.ts` › "a página de impressão tem cabeçalho com título, n e data, e no papel some a navegação" |
| Pré-condições | Estudo com a fixture basico. |
| Requisitos | [RF60](requisitos.md#rf60) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir /estudos/<id>/resultados/impressao e rodar o axe.
2. Emular mídia print.

Resultado esperado: O h1 é o título do estudo, "n na análise" é "20 participações" e "Gerado em" segue dd/mm/aaaa às hh:mm. Na impressão somem a navegação principal, o link de voltar e a ordem dos itens. Zero violações.

### CT-E41

**O PDF exige sessão.**

| Campo | Valor |
|---|---|
| Cenário | [CN04 · Isolamento e proteção de dados](#cn04) |
| Teste | `tests/e2e/painel-pdf.spec.ts` › "sem sessão o PDF não sai" |
| Pré-condições | Estudo criado. |
| Requisitos | [RF60](requisitos.md#rf60), [RNF17](requisitos.md#rnf17) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Pedir /api/estudos/<id>/painel-pdf sem cookie.

Resultado esperado: 307 para /entrar.

### CT-E42

**Importar um CSV válido passa pela prévia e grava as linhas.**

| Campo | Valor |
|---|---|
| Cenário | [CN13 · Importação por CSV](#cn13) |
| Teste | `tests/e2e/importacao.spec.ts` › "importa a fixture basico numa versão, com prévia, e as respostas aparecem como importadas" |
| Pré-condições | Estudo aberto com 2 versões. |
| Requisitos | [RF61](requisitos.md#rf61) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir Respostas › Importar e rodar o axe.
2. Escolher a versão 2 e o arquivo da fixture basico.
3. Clicar em Ver prévia e rodar o axe.
4. Clicar em Importar 20 respostas.

Resultado esperado: A aba Respostas continua com aria-current. O título "20 respostas prontas para importar" recebe o foco e a tabela tem o cabeçalho e 5 linhas. Depois: /respostas?importadas=20, "20 respostas importadas." e 20 linhas "importada de CSV" na versão escolhida. Zero violações.

### CT-E43

**Arquivo com erro é explicado linha a linha e nada é gravado.**

| Campo | Valor |
|---|---|
| Cenário | [CN13 · Importação por CSV](#cn13) |
| Teste | `tests/e2e/importacao.spec.ts` › "arquivo com erro mostra o problema de cada linha e não importa nada" |
| Pré-condições | Estudo aberto. |
| Requisitos | [RF61](requisitos.md#rf61) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Clicar em Ver prévia sem versão nem arquivo.
2. Enviar um CSV com uma linha certa, uma com 25 valores e uma com o valor 9.
3. Clicar em Escolher outro arquivo.
4. Voltar para Respostas.

Resultado esperado: Primeiro o resumo "Corrija 1 campo" recebe o foco com link para Versão. Depois o título "2 linhas com problema em com-erros.csv" recebe o foco, a linha 2 diz "Tem 25 valores" e a linha 3 "Valores fora de 1 a 7: item 26 ("9")", sem botão Importar. Respostas continua vazio. Zero violações.

### CT-E44

**A prévia da importação não rola na horizontal em 320 px.**

| Campo | Valor |
|---|---|
| Cenário | [CN13 · Importação por CSV](#cn13) |
| Teste | `tests/e2e/importacao.spec.ts` › "em 320 px a prévia da importação não rola na horizontal" |
| Pré-condições | Estudo aberto; janela de 320 × 800. |
| Requisitos | [RF61](requisitos.md#rf61), [RNF02](requisitos.md#rnf02) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Ver a prévia da fixture basico.

Resultado esperado: A largura do documento não passa da janela.

### CT-E45

**O idioma do estudo define o link inteiro, mesmo com o navegador em outro idioma, e chega ao pesquisador e à exportação.**

| Campo | Valor |
|---|---|
| Cenário | [CN07 · Idiomas](#cn07) |
| Teste | `tests/e2e/idiomas.spec.ts` › "estudo em espanhol: o link abre no idioma do estudo, mesmo com o navegador em português" |
| Pré-condições | Estudo aberto, escrito em espanhol; navegador do participante em pt-BR. |
| Requisitos | [RF19](requisitos.md#rf19), [RF34](requisitos.md#rf34) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir o link.
2. Aceitar.
3. Enviar vazio.
4. Responder tudo, enviar e escolher "De 25 a 34 años".
5. Como pesquisador, abrir Respostas e baixar as respostas brutas.

Resultado esperado: lang=es, títulos e botões em espanhol, instrução e termos oficiais em espanhol, rádios "1 de 7, más cerca de desagradable", resumo "Faltan 26 ítems…". O pesquisador vê uma linha Espanhol sem "tradução não aprovada". O CSV tem as colunas origem;idioma;traducao_aprovada e a linha ;link;es;sim;25 a 34 anos;. Zero violações.

### CT-E46

**Árabe pelo seletor deixa a página RTL sem inverter a escala.**

| Campo | Valor |
|---|---|
| Cenário | [CN07 · Idiomas](#cn07) |
| Teste | `tests/e2e/idiomas.spec.ts` › "em árabe pelo seletor: página da direita para a esquerda, escala na ordem oficial" |
| Pré-condições | Estudo aberto; navegador em pt-BR. |
| Requisitos | [RF34](requisitos.md#rf34) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Escolher árabe no seletor sem aplicar.
2. Clicar em Aplicar.
3. Concordar.
4. Medir a posição dos termos e dos rádios 1 e 7 no item 1.
5. Responder, enviar e pular.
6. Como pesquisador, abrir Respostas.

Resultado esperado: Escolher não muda a página (lang continua pt-BR); Aplicar muda para lang=ar e dir=rtl e mostra o aviso de tradução não aprovada. No item 1, o termo esquerdo e o rádio 1 ficam à esquerda do 7 e do termo direito, com o termo esquerdo colado à esquerda. O pesquisador vê a linha Árabe com "tradução não aprovada". Zero violações.

### CT-E47

**Quem não tem conta navega pela documentação por seções e sub-abas e vê os diagramas.**

| Campo | Valor |
|---|---|
| Cenário | [CN18 · Documentação na ferramenta](#cn18) |
| Teste | `tests/e2e/documentacao.spec.ts` › "sem conta, a documentação abre com a barra pública, as seções e as sub-abas, e passa no axe" |
| Pré-condições | Navegador sem cookie de sessão. |
| Requisitos | [RF63](requisitos.md#rf63), [RNF01](requisitos.md#rnf01) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir /documentacao e rodar o axe.
2. Clicar na aba Modelagem.
3. No índice de Casos de uso, abrir Diagrama 1 e rodar o axe.
4. Voltar à abertura de Casos de uso e clicar na sub-aba Diagrama de classes.

Resultado esperado: A barra mostra Documentação (com aria-current) e Entrar, e nada de Estudos nem Sair. O h1 é "Documentação", a aba Visão geral fica marcada e a ficha diz "O índice da documentação". Modelagem abre /documentacao/casos-de-uso com o título "Casos de uso · Documentação", a aba e a sub-aba marcadas. A página do Diagrama 1 carrega o diagrama como imagem com texto alternativo. A sub-aba leva ao h1 "Diagrama de classes". Zero violações.

### CT-E48

**Quem entrou chega à documentação pela própria barra e não perde o caminho de volta.**

| Campo | Valor |
|---|---|
| Cenário | [CN18 · Documentação na ferramenta](#cn18) |
| Teste | `tests/e2e/documentacao.spec.ts` › "quem entrou chega à documentação pela barra do pesquisador e continua com ela" |
| Pré-condições | Pesquisador logado. |
| Requisitos | [RF63](requisitos.md#rf63) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Clicar em Documentação na barra superior e rodar o axe.

Resultado esperado: A URL vira /documentacao, o link Documentação fica com aria-current, Estudos e Sair continuam na barra e Entrar não aparece. Zero violações.

### CT-E49

**Links entre documentos e downloads funcionam dentro da ferramenta, sem conta.**

| Campo | Valor |
|---|---|
| Cenário | [CN18 · Documentação na ferramenta](#cn18) |
| Teste | `tests/e2e/documentacao.spec.ts` › "os links entre documentos levam à âncora dentro da ferramenta e a planilha baixa sem conta" |
| Pré-condições | Navegador sem cookie de sessão. |
| Requisitos | [RF65](requisitos.md#rf65) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Na matriz de rastreabilidade, abrir Requisitos funcionais › Acesso e conta e clicar em RF01.
2. Na abertura de Requisitos, conferir o link Ver no GitHub da ficha.
3. Baixar a planilha de requisitos pela ficha.

Resultado esperado: A URL leva à página de Requisitos em que o RF01 está (/documentacao/requisitos/requisitos-funcionais/acesso-e-conta#rf01), e a linha do RF01 fica na tela. O link do GitHub aponta para docs/documentacao/requisitos.md. O download sai como planilha-requisitos.xlsx.

### CT-E50

**A documentação não rola na horizontal em 320 px.**

| Campo | Valor |
|---|---|
| Cenário | [CN18 · Documentação na ferramenta](#cn18) |
| Teste | `tests/e2e/documentacao.spec.ts` › "em 320 px a documentação não rola na horizontal" |
| Pré-condições | Janela de 320 × 640. |
| Requisitos | [RF63](requisitos.md#rf63), [RNF02](requisitos.md#rnf02) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir a visão geral, Requisitos e Arquitetura.

Resultado esperado: Nas três páginas a largura do documento não passa da janela: tabelas e diagramas rolam dentro da própria região.

### CT-E51

**Nem a página nem a rota de arquivos entregam o que não está no catálogo, e a área do pesquisador continua fechada.**

| Campo | Valor |
|---|---|
| Cenário | [CN18 · Documentação na ferramenta](#cn18) |
| Teste | `tests/e2e/documentacao.spec.ts` › "endereço fora do catálogo dá 404 e os arquivos só saem da lista" |
| Pré-condições | Navegador sem cookie de sessão. |
| Requisitos | [RF65](requisitos.md#rf65) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir /documentacao/nao-existe.
2. Pedir /api/documentacao/package.json, ..%2F..%2F.env e um diagrama com nome inválido.
3. Pedir requisitos.csv e /estudos sem cookie.

Resultado esperado: A página dá 404; os três pedidos de arquivo dão 404; requisitos.csv sai (200) só se Requisitos estiver publicado, senão dá 404; /estudos continua mandando para /entrar (307).

### CT-E52

**Quem responde só vê o formulário e o seletor de idioma.**

| Campo | Valor |
|---|---|
| Cenário | [CN05 · Participação no estudo](#cn05) |
| Teste | `tests/e2e/questionario.spec.ts` › "o link do participante só mostra o formulário e o seletor de idioma, sem caminho para a ferramenta" |
| Pré-condições | Estudo aberto. |
| Requisitos | [RF24](requisitos.md#rf24) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir o link e conferir o seletor de idioma.
2. Concordar.
3. Responder e enviar.
4. Pular os dados opcionais.

Resultado esperado: Em cada etapa (consentimento, questionário, dados opcionais e fim) não há barra Principal e todo link aponta para o próprio formulário (/r/…) ou para uma âncora da página. Nenhum caminho leva à documentação, aos estudos ou a Entrar.

### CT-E53

**A barra superior fica no topo durante a rolagem, com e sem conta.**

| Campo | Valor |
|---|---|
| Cenário | [CN19 · Navegação e barra fixa](#cn19) |
| Teste | `tests/e2e/barra.spec.ts` › "a barra fica fixa no topo ao rolar, com e sem conta" |
| Pré-condições | Uma página longa (a página inicial). |
| Requisitos | [RNF03](requisitos.md#rnf03), [RNF23](requisitos.md#rnf23) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Sem conta, abrir a página inicial e rolar até o fim.
2. Criar conta, abrir a página inicial e rolar até o meio.

Resultado esperado: Nos dois casos a página rolou mais de 1000 px e a barra está na tela com o topo em 0.

### CT-E54

**Nem o destino de uma âncora nem o elemento com foco ficam escondidos pela barra.**

| Campo | Valor |
|---|---|
| Cenário | [CN19 · Navegação e barra fixa](#cn19) |
| Teste | `tests/e2e/barra.spec.ts` › "o foco e as âncoras nunca ficam embaixo da barra fixa" |
| Pré-condições | Nenhuma. |
| Requisitos | [RNF03](requisitos.md#rnf03) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir a página inicial em #inicio-leitura.
2. Focar o link Política de privacidade e subir 40 vezes com Shift+Tab.

Resultado esperado: A âncora começa abaixo da barra, e cada elemento que recebe o foco fora da barra também (WCAG 2.4.11).

### CT-E55

**No celular a barra fixa fica numa linha só e o menu se comporta como um controle de abrir e fechar.**

| Campo | Valor |
|---|---|
| Cenário | [CN19 · Navegação e barra fixa](#cn19) |
| Teste | `tests/e2e/barra.spec.ts` › "no celular os links ficam no menu, que fecha com Esc e devolve o foco" |
| Pré-condições | Janela de 390 × 844. |
| Requisitos | [RNF03](requisitos.md#rnf03), [RNF23](requisitos.md#rnf23) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Conferir o botão Menu fechado.
2. Abrir o menu e rodar o axe.
3. Apertar Esc com o foco no botão Entrar.
4. Abrir o menu, clicar no logotipo (vai para /) e voltar.

Resultado esperado: Fechado: aria-expanded=false, botão Entrar escondido e barra com menos de 80 px. Aberto: aria-expanded=true, Entrar visível e zero violações. Esc fecha e devolve o foco ao botão. Ao trocar de página o menu fecha, e ao voltar continua fechado.

### CT-E56

**No computador os links ficam sempre à vista na barra.**

| Campo | Valor |
|---|---|
| Cenário | [CN19 · Navegação e barra fixa](#cn19) |
| Teste | `tests/e2e/barra.spec.ts` › "no computador o botão Menu não aparece e os links ficam na barra" |
| Pré-condições | Janela de 1280 × 800. |
| Requisitos | [RNF23](requisitos.md#rnf23) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir a documentação.

Resultado esperado: O botão Menu não aparece e o botão Entrar está visível na barra.

### CT-E57

**O diagrama abre em tela cheia, com zoom e arrasto, e fecha devolvendo o foco.**

| Campo | Valor |
|---|---|
| Cenário | [CN18 · Documentação na ferramenta](#cn18) |
| Teste | `tests/e2e/documentacao.spec.ts` › "clicar no diagrama abre em tela cheia, com zoom, arrasto, Voltar e Esc" |
| Pré-condições | Navegador sem cookie de sessão. |
| Requisitos | [RF64](requisitos.md#rf64) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Num documento publicado, clicar no primeiro diagrama e rodar o axe.
2. Clicar duas vezes em Aumentar.
3. Arrastar o diagrama com o mouse.
4. Apertar - e depois 0.
5. Clicar em Voltar.
6. Com o foco no diagrama, apertar Enter e depois Esc.

Resultado esperado: A janela com o título do diagrama ocupa toda a largura, Voltar recebe o foco e a imagem carrega; zero violações. O zoom vai a 150% e a área passa a rolar; arrastar muda a posição e Voltar continua no topo. - leva a 125% e 0 volta a 100%. Voltar e Esc fecham, e o foco volta ao diagrama.

### CT-E58

**Entrar e Criar conta abrem numa janela por cima da página, cabem sem rolar e fecham devolvendo o foco.**

| Campo | Valor |
|---|---|
| Cenário | [CN20 · Página inicial e janelas](#cn20) |
| Teste | `tests/e2e/inicial.spec.ts` › "Entrar abre a janela por cima da página, sem rolar, e Esc fecha devolvendo o foco" |
| Pré-condições | Página inicial (/) sem sessão. |
| Requisitos | [RF02](requisitos.md#rf02), [RF11](requisitos.md#rf11) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Clicar em Entrar na barra.
2. Medir a caixa da janela e rodar o axe.
3. Clicar em Criar conta dentro da janela.
4. Apertar Esc.

Resultado esperado: Abre a janela "Entrar" com o foco no E-mail, e a URL continua em /. O conteúdo cabe sem barra de rolagem; zero violações. Criar conta troca o formulário na mesma janela, com o foco no Nome. Esc fecha e devolve o foco ao botão Entrar.

### CT-E59

**Fechar a janela aberta pelo endereço /entrar leva à página inicial.**

| Campo | Valor |
|---|---|
| Cenário | [CN20 · Página inicial e janelas](#cn20) |
| Teste | `tests/e2e/inicial.spec.ts` › "fechar a janela em /entrar volta para a página inicial" |
| Pré-condições | Navegador sem cookie de sessão. |
| Requisitos | [RF11](requisitos.md#rf11) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir /entrar.
2. Clicar em Fechar (x).

Resultado esperado: A janela some e a URL vira /.

### CT-E60

**Quem já entrou vê a página inicial com a barra do pesquisador.**

| Campo | Valor |
|---|---|
| Cenário | [CN20 · Página inicial e janelas](#cn20) |
| Teste | `tests/e2e/inicial.spec.ts` › "quem entrou vê a página inicial com a barra do pesquisador e o caminho para os estudos" |
| Pré-condições | Pesquisador logado. |
| Requisitos | [RF11](requisitos.md#rf11) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir /.
2. Clicar em "Ver seus estudos".

Resultado esperado: A barra tem o botão Sair. "Ver seus estudos" leva a /estudos.

### CT-E61

**O navegador recebe o ícone do site, também sem sessão.**

| Campo | Valor |
|---|---|
| Cenário | [CN20 · Página inicial e janelas](#cn20) |
| Teste | `tests/e2e/inicial.spec.ts` › "o navegador recebe o ícone do site" |
| Pré-condições | Navegador sem cookie de sessão. |
| Requisitos | [RF11](requisitos.md#rf11) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir / e ler o link rel=icon.
2. Pedir o ícone SVG e o apple-touch-icon.

Resultado esperado: O link aponta para /icon.svg; o SVG sai com 200 e image/svg+xml, e o apple-touch-icon sai como image/png.

### CT-E62

**Documento em produção mostra só o aviso e a ficha, e a rota não serve os arquivos dele.**

| Campo | Valor |
|---|---|
| Cenário | [CN18 · Documentação na ferramenta](#cn18) |
| Teste | `tests/e2e/documentacao.spec.ts` › "documento em produção mostra o aviso e a ficha, sem texto, arquivo nem downloads" |
| Pré-condições | Navegador sem cookie de sessão; Requisitos ainda em produção. |
| Requisitos | [RF63](requisitos.md#rf63) |
| Resultado em 18/11/2026 | Pulado (celular e desktop): todos os documentos do catálogo estão publicados, então não há documento em produção para abrir |

Passos:

1. Abrir /documentacao e rodar o axe.
2. Na tabela Situação dos documentos, clicar em Requisitos e rodar o axe.
3. Pedir requisitos.csv e planilha-requisitos.xlsx.

Resultado esperado: A visão geral mostra "A documentação está sendo escrita pela equipe." e a tabela com Requisitos "Em produção". Requisitos mostra o h1, o aviso "Requisitos: em produção." e a ficha com "Em produção", sem Ver no GitHub, sem downloads e sem article. Os dois arquivos dão 404. Zero violações.

### CT-E63

**O dono convida por e-mail, o convidado aceita no sino e, como leitor, só vê.**

| Campo | Valor |
|---|---|
| Cenário | [CN21 · Equipe e notificações](#cn21) |
| Teste | `tests/e2e/equipe.spec.ts` › "convite por e-mail chega no sino, o leitor só vê e o dono é avisado" |
| Pré-condições | Duas contas, cada uma no seu navegador; o dono tem um estudo. |
| Requisitos | [RF20](requisitos.md#rf20), [RF21](requisitos.md#rf21), [RF22](requisitos.md#rf22) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Em Compartilhar, convidar um e-mail sem conta.
2. Convidar a segunda conta como Leitor e rodar o axe.
3. Na segunda conta, abrir Estudos e o sino, e aceitar.
4. Na conta do dono, abrir Notificações e rodar o axe.

Resultado esperado: E-mail sem conta mostra "Não há conta com esse e-mail". O convite aparece como "Convite pendente" e o status diz "Convite enviado". A segunda conta vê "Você tem 1 convite pendente" e "convidou você… como leitor". Depois de aceitar, vê "você é leitor", sem Editar estudo nem Abrir coleta. O dono recebe "aceitou o convite para o estudo". Zero violações.

### CT-E64

**O sino abre e fecha só com o teclado, devolvendo o foco.**

| Campo | Valor |
|---|---|
| Cenário | [CN21 · Equipe e notificações](#cn21) |
| Teste | `tests/e2e/equipe.spec.ts` › "o sino também funciona pelo teclado" |
| Pré-condições | Pesquisador logado, sem avisos. |
| Requisitos | [RF22](requisitos.md#rf22), [RNF03](requisitos.md#rnf03) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Chegar ao sino com Tab e apertar Enter.
2. Apertar Esc.

Resultado esperado: Enter deixa aria-expanded=true e mostra "Nada novo". Esc deixa aria-expanded=false e o foco volta ao sino.

### CT-E65

**Cada página do pesquisador explica a si mesma numa janela.**

| Campo | Valor |
|---|---|
| Cenário | [CN22 · Aprender a usar](#cn22) |
| Teste | `tests/e2e/equipe.spec.ts` › "toda página do pesquisador tem o (?) com a ajuda dela" |
| Pré-condições | Pesquisador logado. |
| Requisitos | [RF10](requisitos.md#rf10) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Em /estudos, /estudos/novo, /conta e /notificacoes, abrir Ajuda desta página.
2. Rodar o axe.
3. Apertar Esc.

Resultado esperado: A janela abre com o título da página, sem violações, e Esc fecha.

### CT-E66

**O tour começa no primeiro acesso, avança pela ação da pessoa e não volta depois de pulado.**

| Campo | Valor |
|---|---|
| Cenário | [CN22 · Aprender a usar](#cn22) |
| Teste | `tests/e2e/equipe.spec.ts` › "o tour abre só no primeiro acesso, avança pelo clique na ação e pode ser pulado" |
| Pré-condições | E-mail de teste novo. |
| Requisitos | [RF09](requisitos.md#rf09) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Criar a conta e rodar o axe nas boas-vindas.
2. Clicar em Começar o tour.
3. Clicar no estudo de exemplo destacado.
4. Clicar em Pular tutorial e recarregar.

Resultado esperado: Aparece "Boas-vindas à Ferramenta UEQ". O tour cria "Exemplo do tour: app de delivery", mostra "Passo 1 de 12" e, com o clique, "Passo 2 de 12". Pulado, o cartão some, e as boas-vindas não voltam ao recarregar. Zero violações.

### CT-E67

**O idioma escolhido no cadastro vale para a ferramenta e pode ser trocado depois.**

| Campo | Valor |
|---|---|
| Cenário | [CN24 · Idioma da ferramenta](#cn24) |
| Teste | `tests/e2e/idioma-interface.spec.ts` › "o idioma escolhido ao criar a conta vale para a ferramenta e pode ser trocado em Minha conta" |
| Pré-condições | Uma tradução de "Minha conta" para alemão gravada direto no banco, como a API gravaria. Roda só no desktop. |
| Requisitos | [RF08](requisitos.md#rf08) |
| Resultado em 18/11/2026 | Passou no desktop; pulado no celular, onde a barra fica recolhida |

Passos:

1. Em Criar conta, preencher e rodar o axe.
2. Escolher "Deutsch" em Idioma da ferramenta.
3. Criar a conta e pular o tour.
4. Em /conta/idioma, escolher Português e salvar.

Resultado esperado: O que foi digitado continua depois da troca. A barra mostra "Mein Konto", e o lang fica pt-BR, porque quase nada está traduzido. Salvar mostra "Idioma da ferramenta trocado." e a barra volta a "Minha conta". Zero violações.

### CT-E68

**Trocar o idioma no questionário não perde as marcações.**

| Campo | Valor |
|---|---|
| Cenário | [CN07 · Idiomas](#cn07) |
| Teste | `tests/e2e/idiomas.spec.ts` › "o idioma também troca no meio do questionário, sem perder o que já foi marcado" |
| Pré-condições | Estudo aberto. |
| Requisitos | [RF30](requisitos.md#rf30), [RF34](requisitos.md#rf34) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Concordar e marcar o item 1.
2. Escolher inglês no seletor e clicar em Aplicar.
3. Rodar o axe.

Resultado esperado: Continua em /questionario, com lang=en. O item 1 agora é "annoying or enjoyable", segue marcado, e o progresso diz "1 of 26 answered". Zero violações.

### CT-E69

**A página inicial cita os estudos e dá os créditos.**

| Campo | Valor |
|---|---|
| Cenário | [CN20 · Página inicial e janelas](#cn20) |
| Teste | `tests/e2e/inicial.spec.ts` › "a página inicial explica o UEQ, lista os estudos do método e dá os créditos" |
| Pré-condições | Navegador sem cookie de sessão. |
| Requisitos | [RF11](requisitos.md#rf11) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Em /, clicar em Estudos sobre o método no índice.
2. Conferir os links das referências.
3. Conferir os créditos e rodar o axe.

Resultado esperado: A URL termina em #inicio-estudos. Cada estudo leva ao DOI, e o manual, ao PDF oficial. Os créditos citam os autores do UEQ, a disciplina e os três membros da equipe. Zero violações.

### CT-E70

**O logotipo leva à página inicial, e quem entrou vê o caminho para os estudos.**

| Campo | Valor |
|---|---|
| Cenário | [CN20 · Página inicial e janelas](#cn20) |
| Teste | `tests/e2e/inicial.spec.ts` › "quem entrou volta à página inicial pelo logotipo" |
| Pré-condições | Pesquisador logado, em /conta. |
| Requisitos | [RF11](requisitos.md#rf11) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Clicar no logotipo na barra.

Resultado esperado: A URL é / e aparece o link "Ver seus estudos".

### CT-E71

**Sem a coleta ligada, a etapa de dados opcionais não existe.**

| Campo | Valor |
|---|---|
| Cenário | [CN05 · Participação no estudo](#cn05) |
| Teste | `tests/e2e/questionario.spec.ts` › "sem coleta de dados demográficos, o envio leva direto ao agradecimento" |
| Pré-condições | Estudo aberto com a coleta demográfica desligada. |
| Requisitos | [RF18](requisitos.md#rf18), [RF32](requisitos.md#rf32) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir o link e concordar.
2. Responder tudo e enviar.
3. Abrir /sobre-voce pelo endereço.

Resultado esperado: A lista de etapas tem 2 itens e aparece "Etapa 2 de 2 · Questionário". O envio leva a "Respostas registradas", e a etapa não abre nem pelo endereço.

### CT-E72

**O perfil dos participantes aparece numa sub-aba de Resultados, com a tabela de números.**

| Campo | Valor |
|---|---|
| Cenário | [CN10 · Painel de resultados](#cn10) |
| Teste | `tests/e2e/privacidade.spec.ts` › "os dados demográficos aparecem em Resultados, numa sub-aba própria" |
| Pré-condições | Estudo aberto com a coleta ligada e uma resposta. |
| Requisitos | [RF50](requisitos.md#rf50) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Responder escolhendo 25 a 34 anos.
2. Como pesquisador, abrir Resultados e Dados demográficos.
3. Abrir "Ver os números" e rodar o axe.

Resultado esperado: O gráfico de Faixa etária tem o aria-label "25 a 34 anos, 1 (100%)", e a tabela mostra 100%. Zero violações.

### CT-E73

**Toda resposta traz os cabeçalhos de segurança.**

| Campo | Valor |
|---|---|
| Cenário | [CN23 · Proteção de dados](#cn23) |
| Teste | `tests/e2e/privacidade.spec.ts` › "toda resposta sai com os cabeçalhos de segurança" |
| Pré-condições | Nenhuma. |
| Requisitos | [RNF18](requisitos.md#rnf18) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Pedir / e ler os cabeçalhos.

Resultado esperado: CSP com frame-ancestors 'none', HSTS de 2 anos, nosniff, X-Frame-Options DENY, Referrer-Policy same-origin e sem X-Powered-By.

### CT-E74

**A política abre sem conta e passa no axe.**

| Campo | Valor |
|---|---|
| Cenário | [CN23 · Proteção de dados](#cn23) |
| Teste | `tests/e2e/privacidade.spec.ts` › "a política de privacidade é pública e acessível" |
| Pré-condições | Navegador sem cookie de sessão. |
| Requisitos | [RNF01](requisitos.md#rnf01), [RNF19](requisitos.md#rnf19) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir /privacidade e rodar o axe.

Resultado esperado: O h1 é "Política de privacidade" e aparece "Seus direitos (LGPD, art. 18)". Zero violações.

### CT-E75

**O índice leva a cada seção, e a página cabe em 320 px.**

| Campo | Valor |
|---|---|
| Cenário | [CN23 · Proteção de dados](#cn23) |
| Teste | `tests/e2e/privacidade.spec.ts` › "a política leva cada seção pelo índice e não rola na horizontal em 320 px" |
| Pré-condições | Navegador sem cookie de sessão. |
| Requisitos | [RNF02](requisitos.md#rnf02), [RNF19](requisitos.md#rnf19) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Em /privacidade, clicar em Dúvidas e pedidos no índice.
2. Reduzir a largura para 320 px e rodar o axe.

Resultado esperado: A URL termina em #contato, com a seção à vista. Em 320 px não há rolagem horizontal. Zero violações.

### CT-E76

**Voltar leva ao rodapé da página inicial, de onde a pessoa saiu.**

| Campo | Valor |
|---|---|
| Cenário | [CN23 · Proteção de dados](#cn23) |
| Teste | `tests/e2e/privacidade.spec.ts` › "da página inicial, a política volta ao rodapé de onde a pessoa saiu" |
| Pré-condições | Navegador sem cookie de sessão. |
| Requisitos | [RNF19](requisitos.md#rnf19) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Em /, clicar em Política de privacidade no rodapé.
2. Clicar em Voltar para a página inicial.

Resultado esperado: A URL termina em /#rodape, com o rodapé à vista.

### CT-E77

**De Minha conta e da ajuda, Voltar leva à tela de origem.**

| Campo | Valor |
|---|---|
| Cenário | [CN23 · Proteção de dados](#cn23) |
| Teste | `tests/e2e/privacidade.spec.ts` › "de Minha conta e da ajuda, a política volta para a mesma tela" |
| Pré-condições | Pesquisador logado. |
| Requisitos | [RNF19](requisitos.md#rnf19) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Em /conta, abrir a política.
2. Clicar em Voltar para Minha conta.
3. Em /estudos, abrir a ajuda e, nela, a política.
4. Clicar em Voltar para a página anterior.

Resultado esperado: Logado, a ficha mostra "Baixar meus dados". Os dois Voltar levam a /conta e a /estudos.

### CT-E78

**A política abre em outra aba a partir das janelas, sem perder o que foi digitado.**

| Campo | Valor |
|---|---|
| Cenário | [CN23 · Proteção de dados](#cn23) |
| Teste | `tests/e2e/privacidade.spec.ts` › "das janelas de acesso, a política abre em outra aba, sem perder o que foi digitado, e voltar tenta fechar a aba" |
| Pré-condições | Navegador sem cookie de sessão. |
| Requisitos | [RNF19](requisitos.md#rnf19) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir /entrar e conferir o link.
2. Em /cadastrar, digitar o nome.
3. Clicar em Política de privacidade.
4. Na aba nova, clicar em Fechar esta aba e voltar.

Resultado esperado: A janela de Entrar também tem o link. A aba nova mostra a política, e o campo Nome continua preenchido na aba de origem. Voltar pede para fechar a aba; se o navegador recusar, segue para a página inicial. O teste troca window.close por um registro, porque o fechamento real trava o encerramento do Playwright no Chromium headless. O fechamento real foi conferido à parte, num script com Playwright, em 06/11/2026, e o caso manual CT-M23 repete a conferência.

### CT-E79

**O destino do Voltar nunca sai da ferramenta.**

| Campo | Valor |
|---|---|
| Cenário | [CN23 · Proteção de dados](#cn23) |
| Teste | `tests/e2e/privacidade.spec.ts` › "a política não aceita voltar para outro site" |
| Pré-condições | Nenhuma. |
| Requisitos | [RNF19](requisitos.md#rnf19) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir /privacidade?de= com https://exemplo.com, //exemplo.com, /\exemplo.com e /[tab]/exemplo.com.

Resultado esperado: Nos quatro casos, o link é "Voltar para a página inicial" e aponta para /.

### CT-E80

**Depois de 5 senhas erradas, o login bloqueia o e-mail.**

| Campo | Valor |
|---|---|
| Cenário | [CN23 · Proteção de dados](#cn23) |
| Teste | `tests/e2e/privacidade.spec.ts` › "depois de 5 senhas erradas o e-mail espera" |
| Pré-condições | Um e-mail de teste. |
| Requisitos | [RNF16](requisitos.md#rnf16) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Errar a senha 5 vezes em Entrar.
2. Tentar de novo.

Resultado esperado: Cada erro mostra "senha não conferem", e o foco vai ao resumo. A sexta tentativa mostra "Muitas tentativas com este e-mail".

### CT-E81

**Baixar meus dados entrega a conta em JSON, sem a senha.**

| Campo | Valor |
|---|---|
| Cenário | [CN23 · Proteção de dados](#cn23) |
| Teste | `tests/e2e/privacidade.spec.ts` › "Baixar meus dados entrega um JSON com a conta e sem a senha" |
| Pré-condições | Pesquisador logado. |
| Requisitos | [RF07](requisitos.md#rf07) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Em /conta, clicar em Baixar meus dados.

Resultado esperado: O arquivo se chama meus-dados-ferramenta-ueq-AAAA-MM-DD.json, traz o e-mail da conta e não tem senhaHash.

### CT-E82

**O participante lê a política a partir do termo, sem sair do link do estudo.**

| Campo | Valor |
|---|---|
| Cenário | [CN05 · Participação no estudo](#cn05) |
| Teste | `tests/e2e/questionario.spec.ts` › "a política de privacidade abre pelo termo, dentro do link do participante, e volta para ele" |
| Pré-condições | Estudo aberto. |
| Requisitos | [RF25](requisitos.md#rf25), [RNF19](requisitos.md#rnf19) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir o link.
2. Clicar em Política de privacidade.
3. Conferir os links da página e rodar o axe.
4. Clicar em Voltar.

Resultado esperado: A URL termina em /privacidade, com o h1 "Política de privacidade" e a seção "Se você respondeu um questionário". Não há barra da ferramenta e todo link fica em /r/ ou é âncora. Voltar leva ao termo. Zero violações.

### CT-E83

**Sem tradução, a política avisa no idioma da pessoa e marca o texto como português.**

| Campo | Valor |
|---|---|
| Cenário | [CN05 · Participação no estudo](#cn05) |
| Teste | `tests/e2e/questionario.spec.ts` › "sem tradução automática, a política avisa no idioma da pessoa e sai marcada como português" |
| Pré-condições | Estudo aberto, escrito em inglês; sem tradução da política no banco. |
| Requisitos | [RF34](requisitos.md#rf34), [RNF19](requisitos.md#rnf19) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir o link.
2. Clicar em Privacy policy.
3. Rodar o axe.

Resultado esperado: Aparece "This policy has not been translated into your language yet". O main tem lang=pt-BR, e o link é "Back". Zero violações.

### CT-E84

**Documento longo abre como índice, e cada seção abre em página própria, com o diagrama à vista.**

| Campo | Valor |
|---|---|
| Cenário | [CN18 · Documentação na ferramenta](#cn18) |
| Teste | `tests/e2e/documentacao.spec.ts` › "documento longo abre como índice, e cada seção em página própria com o diagrama à vista" |
| Pré-condições | Navegador sem cookie de sessão. |
| Requisitos | [RF63](requisitos.md#rf63) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir /documentacao/diagramas-de-sequencia e rodar o axe.
2. Clicar em 7. Convidar alguém para o estudo e rodar o axe.
3. Clicar em Próxima.
4. Clicar em Anterior.

Resultado esperado: O índice "Neste documento" tem 8 itens, sem nenhum diagrama na abertura. A seção tem endereço próprio, título de página com o documento, h1, "7 de 8" e o diagrama carregado e à vista sem rolar. Na última seção não há Próxima. Zero violações.

### CT-E85

**Voltar leva à página de onde a pessoa veio e, sem histórico, à página de cima.**

| Campo | Valor |
|---|---|
| Cenário | [CN18 · Documentação na ferramenta](#cn18) |
| Teste | `tests/e2e/documentacao.spec.ts` › "Voltar leva à página de onde a pessoa veio e, sem histórico, à página de cima" |
| Pré-condições | Navegador sem cookie de sessão. |
| Requisitos | [RF63](requisitos.md#rf63) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Numa seção de Diagramas de sequência, seguir o link para Arquitetura.
2. Clicar em Voltar.
3. Em outra aba, abrir direto o diagrama do modelo lógico.
4. Clicar em Voltar.

Resultado esperado: O link leva a /documentacao/arquitetura/implantacao. O primeiro Voltar retorna à seção de origem, em outro documento. Sem histórico, Voltar leva à abertura do documento.

### CT-E86

**Seção com muitas subseções vira índice, e os links de tabela e os endereços antigos acham a página certa.**

| Campo | Valor |
|---|---|
| Cenário | [CN18 · Documentação na ferramenta](#cn18) |
| Teste | `tests/e2e/documentacao.spec.ts` › "seção com muitas subseções vira índice, e o link de uma tabela leva à página da linha" |
| Pré-condições | Navegador sem cookie de sessão. |
| Requisitos | [RF65](requisitos.md#rf65) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir Casos de ponta a ponta e clicar em CT-E02.
2. Em Cenários, clicar em CT-E01.
3. Abrir /documentacao/casos-de-teste#ct-e03 e #ct-u01.
4. Abrir uma seção que não existe e uma de documento não publicado.

Resultado esperado: Cada caso tem página própria, sem violações. O fragmento antigo redireciona para a página nova, e #ct-u01 fica à vista na tabela do cenário. Seção inexistente e documento não publicado dão 404.

### CT-E87

**Documento lido inteiro fica numa página só, sem cliques a mais.**

| Campo | Valor |
|---|---|
| Cenário | [CN18 · Documentação na ferramenta](#cn18) |
| Teste | `tests/e2e/documentacao.spec.ts` › "documento lido inteiro fica numa página só, com o índice na ficha" |
| Pré-condições | Navegador sem cookie de sessão. |
| Requisitos | [RF63](requisitos.md#rf63) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir /documentacao (Visão geral).

Resultado esperado: As seções aparecem na mesma página, sem o índice "Neste documento", e a ficha lista as âncoras.

### CT-E88

**Enquanto a ação roda, o botão mostra que está processando e nada é enviado duas vezes.**

| Campo | Valor |
|---|---|
| Cenário | [CN03 · Gestão de estudos](#cn03) |
| Teste | `tests/e2e/estudos.spec.ts` › "enquanto cria o estudo o botão mostra que está processando, ignora novos cliques e no fim confirma" |
| Pré-condições | Pesquisador logado; o teste atrasa os envios em 1,2 s. |
| Requisitos | [RNF20](requisitos.md#rnf20) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Preencher Criar estudo e clicar em Criar estudo.
2. Clicar de novo no botão ocupado, duas vezes, e apertar Enter.
3. Esperar a página do estudo e rodar o axe.
4. Abrir a lista de estudos.

Resultado esperado: O botão diz "Criando o estudo…", com aria-busy e aria-disabled. A página do estudo mostra "Estudo criado com sucesso." e a lista tem um estudo só com aquele título. Zero violações.

### CT-E89

**A confirmação acompanha a rolagem, pode ser fechada e não volta ao recarregar.**

| Campo | Valor |
|---|---|
| Cenário | [CN03 · Gestão de estudos](#cn03) |
| Teste | `tests/e2e/estudos.spec.ts` › "a confirmação pode ser fechada e continua à vista depois de rolar a página" |
| Pré-condições | Pesquisador logado; janela de 800 × 400 px. |
| Requisitos | [RNF20](requisitos.md#rnf20) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Criar um estudo.
2. Rolar até o fim da página.
3. Clicar em Fechar na confirmação.
4. Recarregar.

Resultado esperado: A confirmação continua à vista depois de rolar e some ao fechar. O aviso sai do endereço, e recarregar não confirma de novo.

### CT-E90

**Criar a conta, sair e entrar confirmam na tela.**

| Campo | Valor |
|---|---|
| Cenário | [CN01 · Acesso e autenticação](#cn01) |
| Teste | `tests/e2e/autenticacao.spec.ts` › "criar a conta e entrar confirmam na tela" |
| Pré-condições | E-mail de teste novo. |
| Requisitos | [RF01](requisitos.md#rf01), [RF02](requisitos.md#rf02), [RNF20](requisitos.md#rnf20) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Criar a conta e pular o tour.
2. Sair e confirmar.
3. Entrar de novo.

Resultado esperado: "Conta criada com sucesso.", "Você saiu da sua conta." e "Você entrou na sua conta." aparecem em role=status, e o endereço fica limpo.

### CT-E91

**O termo informa tudo o que a LGPD e a Resolução CNS 510/2016 pedem, e a pessoa pode guardar uma via.**

| Campo | Valor |
|---|---|
| Cenário | [CN05 · Participação no estudo](#cn05) |
| Teste | `tests/e2e/questionario.spec.ts` › "o termo diz o tempo, como desistir, o que acontece depois de enviar, riscos, benefícios e quem responde, e tem uma via para guardar" |
| Pré-condições | Estudo aberto com dados opcionais, criado por um pesquisador de teste. |
| Requisitos | [RF25](requisitos.md#rf25) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir o link do participante.
2. Ler o termo e rodar o axe.
3. Abrir “Guardar uma via deste termo” e rodar o axe.
4. Voltar, escolher a idade e concordar.

Resultado esperado: O subtítulo traz a instituição. O termo diz "De 4 a 6 minutos, sem limite de tempo", fala dos dados opcionais, de “Sair sem enviar”, de que não há como retirar as respostas depois de enviar, da guarda enquanto durar a pesquisa, dos riscos, dos benefícios e do contato do responsável. A via tem "Imprimir ou salvar em PDF" e nenhum link para fora do estudo. O questionário mostra o tempo. Zero violações.

### CT-E92

**Sem a idade, ou com menos de 18 anos sem a autorização do responsável, nada é gravado.**

| Campo | Valor |
|---|---|
| Cenário | [CN23 · Proteção de dados](#cn23) |
| Teste | `tests/e2e/questionario.spec.ts` › "quem tem menos de 18 anos só participa com a autorização do responsável, e sem idade nada é gravado" |
| Pré-condições | Estudo aberto com dados opcionais. |
| Requisitos | [RF25](requisitos.md#rf25) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Concordar sem escolher a idade.
2. Escolher "Menos de 18 anos" e concordar sem a autorização.
3. Confirmar a autorização e concordar.
4. Responder, enviar e pular os dados opcionais.

Resultado esperado: Cada erro aparece em role=alert, com o foco no campo certo, e a autorização só aparece para "Menos de 18 anos". Com ela, o questionário abre, os dados opcionais têm "Menos de 18 anos" e a participação fica gravada como de menor de idade. Zero violações.

### CT-E93

**O formulário exige quem responde pela pesquisa e sugere o resto.**

| Campo | Valor |
|---|---|
| Cenário | [CN03 · Gestão de estudos](#cn03) |
| Teste | `tests/e2e/estudos.spec.ts` › "o estudo nasce com o responsável da conta e exige nome, contato e instituição, que vão para o termo" |
| Pré-condições | Pesquisador logado. |
| Requisitos | [RF13](requisitos.md#rf13) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir Criar estudo.
2. Apagar o nome do responsável, escrever um e-mail inválido e deixar a instituição vazia.
3. Tentar criar.
4. Preencher os três campos e criar.

Resultado esperado: O formulário já vem com o nome e o e-mail da conta e com sugestões de riscos e benefícios. Os três erros aparecem no resumo e nos campos. A prévia mostra "Ana Souza · PPGIa · PUCPR", e a ficha do estudo mostra o responsável e o contato.

### CT-E94

**O seletor da barra é um atalho para Minha conta › Idioma, sem sair da página.**

| Campo | Valor |
|---|---|
| Cenário | [CN24 · Idioma da ferramenta](#cn24) |
| Teste | `tests/e2e/idioma-interface.spec.ts` › "o seletor de idioma da barra troca a ferramenta e a conta sem sair da página" |
| Pré-condições | Conta nova, criada só com o teclado. |
| Requisitos | [RF08](requisitos.md#rf08) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir o seletor "Idioma: Português" na barra (no celular, dentro do Menu).
2. Rodar o axe com a lista aberta.
3. Fechar com Esc.
4. Abrir de novo e escolher "Deutsch".
5. Abrir Minha conta › Idioma.

Resultado esperado: A lista "Idioma da ferramenta" mostra os 37 idiomas, com Português marcado. Esc fecha e devolve o foco ao seletor. Depois de escolher o alemão, a página continua em /estudos, a barra mostra "Mein Konto", o foco volta ao seletor, agora "Sprache: Deutsch", e Minha conta › Idioma está em Deutsch. Zero violações.

### CT-E95

**Sem login, o seletor da barra também troca o idioma, e a escolha fica neste navegador.**

| Campo | Valor |
|---|---|
| Cenário | [CN24 · Idioma da ferramenta](#cn24) |
| Teste | `tests/e2e/idioma-interface.spec.ts` › "sem login, o seletor de idioma da barra fica guardado neste navegador" |
| Pré-condições | Sem login. |
| Requisitos | [RF08](requisitos.md#rf08) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir a Documentação.
2. Escolher "English" no seletor da barra.
3. Recarregar a página.

Resultado esperado: O foco volta ao seletor, agora "Language: English", e continua em inglês depois de recarregar.

### CT-E96

**Em cada cenário de validação, o painel e a planilha exportada batem com a planilha oficial.**

| Campo | Valor |
|---|---|
| Cenário | [CN15 · Validação contra a planilha oficial](#cn15) |
| Teste | `tests/e2e/planilha-oficial.spec.ts` › "cenário …: o painel e a planilha exportada batem com a planilha oficial", um por cenário: oficial-exemplo, grande, inconsistente, bordas, variancia-zero, negativo e extremos/n2 |
| Pré-condições | Estudo sem respostas. O esperado.json de cada cenário saiu da UEQ Data Analysis Tool V15 recalculada no Excel ([data/fixtures/LEIA-ME.md](../../data/fixtures/LEIA-ME.md)). |
| Requisitos | [RF59](requisitos.md#rf59), [RF61](requisitos.md#rf61), [RNF11](requisitos.md#rnf11) |
| Resultado em 18/11/2026 | Passou (celular e desktop, 7 cenários em cada) |

Passos:

1. Em Respostas › Importar respostas de um CSV, importar o respostas.csv do cenário na versão "Checkout da loja virtual".
2. Em Resultados, escolher essa versão.
3. Comparar a tabela Resultados por escala com o esperado.json.
4. Baixar Planilha oficial do UEQ (XLSX).

Resultado esperado: Em cada uma das 6 escalas, n, média, DP, IC95, alfa e benchmark iguais aos da planilha oficial, arredondados como o painel mostra ("—" onde a planilha dá erro). O arquivo se chama ueq_avaliacao-do-checkout-da-loja-virtual_planilha-oficial_checkout-da-loja-virtual_<aaaa-mm-dd>.xlsx, tem as respostas do arquivo importado em Data!A4, na mesma ordem, e pede ao Excel para recalcular ao abrir.

### CT-E97

**O formulário explica a diferença e o participante responde os 8 pares do UEQ-S.**

| Campo | Valor |
|---|---|
| Cenário | [CN16 · UEQ-S](#cn16) |
| Teste | `tests/e2e/ueq-s.spec.ts` › "o formulário explica a diferença e o participante responde os 8 pares do UEQ-S" |
| Pré-condições | Pesquisador com estudo do UEQ-S aberto, sem dados opcionais. |
| Requisitos | [RF62](requisitos.md#rf62), [RF25](requisitos.md#rf25) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir o link: o termo diz 8 pares e De 1 a 2 minutos.
2. Concordar e conferir os 8 grupos, com Item 4 de 8: Confuso ou Evidente e Item 7 de 8: Convencional ou Original.
3. Marcar a sexta posição nos 8 e enviar.
4. Abrir Resultados como pesquisador.
5. Abrir Editar estudo.

Resultado esperado: A visão geral diz UEQ-S, versão curta · 8 itens · 37 idiomas. Resultados leva a /resultados/ueq-s, com n = 1, pragmática 2,00, a geral sem alfa e sem a planilha do UEQ completo; axe sem violações. Na edição, a escolha aparece travada com o motivo.

### CT-E98

**Em cada cenário do UEQ-S, a aba UEQ-S e a planilha exportada batem com a planilha oficial do UEQ-S.**

| Campo | Valor |
|---|---|
| Cenário | [CN16 · UEQ-S](#cn16) |
| Teste | `tests/e2e/ueq-s.spec.ts` › "UEQ-S, cenário …: o painel e a planilha exportada batem com a planilha oficial do UEQ-S", um por cenário: oficial-exemplo, bordas, variancia-zero, negativo e n2 |
| Pré-condições | Estudo do UEQ-S sem respostas. O esperado.json de cada cenário saiu da planilha oficial do UEQ-S recalculada no Excel ([data/fixtures-ueq-s/LEIA-ME.md](../../data/fixtures-ueq-s/LEIA-ME.md)). |
| Requisitos | [RF61](requisitos.md#rf61), [RF62](requisitos.md#rf62), [RNF11](requisitos.md#rnf11) |
| Resultado em 18/11/2026 | Passou (celular e desktop, 5 cenários em cada) |

Passos:

1. Em Respostas › Importar respostas de um CSV, conferir que o formato pede 8 valores e importar o respostas.csv do cenário.
2. Em Resultados (aba UEQ-S), escolher a versão.
3. Comparar a tabela Resultados por escala com o esperado.json.
4. Baixar Planilha oficial do UEQ-S (XLSX).

Resultado esperado: Na pragmática, na hedônica e na geral, n, média, DP, IC95, alfa e benchmark iguais aos da planilha do UEQ-S, arredondados como o painel mostra. O arquivo termina em _planilha-oficial-ueq-s_checkout-da-loja-virtual_<aaaa-mm-dd>.xlsx, tem as respostas importadas em Data!A4, na mesma ordem, e pede recálculo ao abrir.

### CT-E99

**Num estudo do UEQ completo, a aba UEQ-S usa os 8 pares equivalentes e bate com a planilha do UEQ-S.**

| Campo | Valor |
|---|---|
| Cenário | [CN16 · UEQ-S](#cn16) |
| Teste | `tests/e2e/ueq-s.spec.ts` › "num estudo do UEQ completo, a aba UEQ-S usa os 8 pares equivalentes e bate com a planilha do UEQ-S" |
| Pré-condições | Estudo do UEQ completo com as 20 respostas do cenário basico. |
| Requisitos | [RF62](requisitos.md#rf62), [RNF11](requisitos.md#rnf11) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Em Resultados, abrir a sub-aba UEQ-S.
2. Escolher a versão.
3. Comparar a tabela com data/fixtures-ueq-s/do-ueq-basico/esperado.json.
4. Baixar Planilha oficial do UEQ-S (XLSX).

Resultado esperado: A aba explica de onde vêm os números; a tabela bate com a planilha do UEQ-S; a planilha baixada tem os 8 itens de cada participante na ordem e nos lados do UEQ-S; a aba não repete as respostas brutas e oferece os resultados do UEQ-S em CSV; axe sem violações.

### CT-E100

**A página inicial compara o UEQ e o UEQ-S.**

| Campo | Valor |
|---|---|
| Cenário | [CN16 · UEQ-S](#cn16) |
| Teste | `tests/e2e/ueq-s.spec.ts` › "a página inicial compara o UEQ e o UEQ-S" |
| Pré-condições | Sem login. |
| Requisitos | [RF62](requisitos.md#rf62) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir /#ueq-e-ueq-s.

Resultado esperado: A seção UEQ ou UEQ-S tem a tabela das diferenças (8 pares tirados dos 26, de 1 a 2 minutos) e os 8 pares, cada um lido como Item n: de … a …; axe sem violações.

### CT-E101

**AA nas telas do UEQ-S: reflow em 320 px, teclado, alto contraste e o estado travado.**

| Campo | Valor |
|---|---|
| Cenário | [CN16 · UEQ-S](#cn16) |
| Teste | `tests/e2e/ueq-s.spec.ts` › "AA: em 320 px nada rola na horizontal, e a escolha do questionário funciona só com o teclado" |
| Pré-condições | Pesquisador com estudo do UEQ-S. |
| Requisitos | [RF62](requisitos.md#rf62), [RNF01](requisitos.md#rnf01), [RNF02](requisitos.md#rnf02), [RNF03](requisitos.md#rnf03) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Em Criar estudo, focar UEQ completo e apertar a seta para baixo.
2. Reduzir a tela a 320 px e ligar o alto contraste.
3. Gravar respostas e abrir a aba UEQ-S, nos modos Uma versão e Comparar versões.
4. Abrir Editar estudo.
5. Abrir a página inicial em #ueq-e-ueq-s.

Resultado esperado: A seta marca UEQ-S, versão curta com o foco visível no cartão. Em 320 px nenhuma dessas telas rola na horizontal (WCAG 1.4.10), e o axe não acha violação WCAG 2.2 A e AA em nenhuma, inclusive com alto contraste. Na edição, os dois rádios ficam desligados.

### CT-E102

**Em croata, o questionário do UEQ-S usa os pares da lista oficial do UEQ-S, não os do UEQ completo.**

| Campo | Valor |
|---|---|
| Cenário | [CN16 · UEQ-S](#cn16) |
| Teste | `tests/e2e/ueq-s.spec.ts` › "em croata, o questionário do UEQ-S mostra os pares da lista oficial do UEQ-S" |
| Pré-condições | Estudo do UEQ-S aberto, com o idioma croata (hr). |
| Requisitos | [RF62](requisitos.md#rf62), [RF34](requisitos.md#rf34), [RNF01](requisitos.md#rnf01) |
| Resultado em 18/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir o link do participante.
2. Dizer que tem 18 anos ou mais e concordar com o termo.
3. Ler os itens 7 e 8 do questionário.

Resultado esperado: O item 7 diz konvencionalna e inventivna e o item 8 termina em predvodnička, como na lista oficial dos itens do UEQ-S (nos mesmos pares, o UEQ completo diz neoriginalan/originalan e uobičajen/nov); o axe não acha violação WCAG 2.2 A e AA.

### CT-E103

**Download demorado mostra o aviso até o arquivo chegar, com o mesmo nome.**

| Campo | Valor |
|---|---|
| Cenário | [CN03 · Gestão de estudos](#cn03) |
| Teste | `tests/e2e/aviso-espera.spec.ts` › "download demorado mostra o aviso até o arquivo chegar, com o mesmo nome" |
| Pré-condições | Estudo aberto com as 20 respostas da fixture basico; a exportação segurada por 2 s. |
| Requisitos | [RNF20](requisitos.md#rnf20) |
| Resultado em 23/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir Resultados.
2. Clicar em Planilha oficial do UEQ (XLSX).

Resultado esperado: "Preparando o arquivo…" e "O download começa sozinho assim que o arquivo ficar pronto." aparecem enquanto a planilha é gerada. O download chega com o nome datado de sempre, e o aviso some.

### CT-E104

**Download que falha avisa numa janela que fecha.**

| Campo | Valor |
|---|---|
| Cenário | [CN03 · Gestão de estudos](#cn03) |
| Teste | `tests/e2e/aviso-espera.spec.ts` › "download que falha avisa numa janela que fecha" |
| Pré-condições | Estudo aberto com respostas; a exportação das respostas brutas responde com erro 500. |
| Requisitos | [RNF20](requisitos.md#rnf20) |
| Resultado em 23/11/2026 | Passou (celular e desktop) |

Passos:

1. Abrir Resultados.
2. Clicar em Respostas brutas (CSV).
3. Clicar em Fechar.

Resultado esperado: Uma janela em role=alertdialog diz "Não foi possível baixar o arquivo." e "Verifique a conexão e tente de novo.", e Fechar a tira da tela.

### CT-E105

**Página que demora a carregar mostra o aviso até abrir.**

| Campo | Valor |
|---|---|
| Cenário | [CN03 · Gestão de estudos](#cn03) |
| Teste | `tests/e2e/aviso-espera.spec.ts` › "página que demora a carregar mostra o aviso até abrir" |
| Pré-condições | Estudo aberto; as requisições RSC do Next seguradas por 2 s. |
| Requisitos | [RNF20](requisitos.md#rnf20) |
| Resultado em 23/11/2026 | Passou (celular e desktop) |

Passos:

1. Na visão geral do estudo, clicar em Respostas.

Resultado esperado: "Carregando a página…" aparece até a página Respostas abrir, e some quando o endereço muda.

### CT-E106

**Formulário que demora repete no aviso o que o botão diz.**

| Campo | Valor |
|---|---|
| Cenário | [CN03 · Gestão de estudos](#cn03) |
| Teste | `tests/e2e/aviso-espera.spec.ts` › "formulário que demora repete no aviso o que o botão diz" |
| Pré-condições | Pesquisador logado em Minha conta › Dados cadastrais; a ação do servidor segurada por 2 s. |
| Requisitos | [RNF20](requisitos.md#rnf20) |
| Resultado em 23/11/2026 | Passou (celular e desktop) |

Passos:

1. Clicar em Salvar alterações.

Resultado esperado: O aviso diz "Salvando…" e "Aguarde um instante. Não feche nem atualize a página." enquanto a ação roda, e some quando ela termina.

### CT-E107

**A confirmação flutuante some sozinha em 5 s, e o tempo para com o mouse em cima.**

| Campo | Valor |
|---|---|
| Cenário | [CN03 · Gestão de estudos](#cn03) |
| Teste | `tests/e2e/estudos.spec.ts` › "a confirmação flutuante some sozinha em 5 s, e o tempo para com o mouse em cima" |
| Pré-condições | Pesquisador logado. |
| Requisitos | [RNF20](requisitos.md#rnf20) |
| Resultado em 04/12/2026 | Passou (celular e desktop) |

Passos:

1. Criar um estudo.
2. Deixar o mouse sobre o aviso "Estudo criado com sucesso." por 6 s.
3. Tirar o mouse de cima do aviso.

Resultado esperado: Com o mouse em cima, o aviso continua na tela depois dos 5 s. Sem o mouse, o relógio volta a andar e o aviso sai sozinho.

### CT-E108

**Cada idioma tem o próprio endereço, com canônico e hreflang, e o idioma fica no navegador.**

| Campo | Valor |
|---|---|
| Cenário | [CN24 · Idioma da ferramenta](#cn24) |
| Teste | `tests/e2e/busca.spec.ts` › "cada idioma tem o seu endereço, com canônico e hreflang, e o idioma fica no navegador" |
| Pré-condições | Navegador sem cookie. |
| Requisitos | [RNF27](requisitos.md#rnf27) |
| Resultado em 04/12/2026 | Passou (celular e desktop) |

Passos:

1. Abrir /?idioma=en.
2. Conferir o link canônico, os hreflang, a descrição e os dados estruturados.
3. Abrir /documentacao.

Resultado esperado: O canônico é /?idioma=en, há 38 hreflang (os 37 idiomas e o x-default, que é o inglês) e a barra está em inglês. A documentação continua em inglês e tem só os hreflang de português, inglês e x-default.

### CT-E109

**Num endereço com idioma, trocar o idioma pela barra troca o endereço junto.**

| Campo | Valor |
|---|---|
| Cenário | [CN24 · Idioma da ferramenta](#cn24) |
| Teste | `tests/e2e/busca.spec.ts` › "num endereço com idioma, trocar o idioma pela barra troca o endereço junto" |
| Pré-condições | Navegador sem cookie. |
| Requisitos | [RNF27](requisitos.md#rnf27) |
| Resultado em 04/12/2026 | Passou (celular e desktop) |

Passos:

1. Abrir /?idioma=en.
2. Escolher Deutsch no seletor de idioma da barra.

Resultado esperado: O endereço vira /?idioma=de e a barra fica em alemão.

### CT-E110

**robots.txt e sitemap.xml mostram as páginas públicas em cada idioma, e Entrar fica fora do índice.**

| Campo | Valor |
|---|---|
| Cenário | [CN24 · Idioma da ferramenta](#cn24) |
| Teste | `tests/e2e/busca.spec.ts` › "robots.txt e sitemap.xml mostram as páginas públicas em cada idioma, e Entrar fica fora do índice" |
| Pré-condições | Navegador sem cookie. |
| Requisitos | [RNF27](requisitos.md#rnf27) |
| Resultado em 04/12/2026 | Passou (celular e desktop) |

Passos:

1. Abrir /robots.txt.
2. Abrir /sitemap.xml.
3. Abrir /entrar.

Resultado esperado: O robots.txt bloqueia a área do pesquisador e aponta o sitemap. O sitemap lista a página inicial e a privacidade nos 37 idiomas e a documentação em português e inglês, sem área do pesquisador nem link de participante. Entrar tem noindex e aponta a página inicial como canônica.

### CT-E111

**renomeia uma versão na página do estudo, sem mudar o link.**

| Campo | Valor |
|---|---|
| Cenário | [CN03 · Gestão de estudos](#cn03) |
| Teste | `tests/e2e/estudos.spec.ts` › "renomeia uma versão na página do estudo, sem mudar o link" |
| Pré-condições | Pesquisador logado, com um estudo de 2 versões e a coleta aberta. |
| Requisitos | [RF26](requisitos.md#rf26) |
| Resultado em 08/12/2026 | Passou (celular e desktop) |

Passos:

1. Clicar em Renomear na versão 2.
2. Digitar o nome da versão 1, em minúsculas, e clicar em Salvar nome.
3. Digitar "Checkout novo" e clicar em Salvar nome.

Resultado esperado: O foco vai para o campo "Nome da versão 2". O nome repetido é recusado no próprio campo, que fica marcado como inválido, e a página passa no axe. Com o nome novo, o aviso diz "Versão renomeada para “Checkout novo”.", o título da versão muda, o foco volta para Renomear e o link da versão continua o mesmo.

### CT-E112

**cada versão tem o próprio link e a resposta vai para a versão do link.**

| Campo | Valor |
|---|---|
| Cenário | [CN05 · Participação no estudo](#cn05) |
| Teste | `tests/e2e/questionario.spec.ts` › "cada versão tem o próprio link e a resposta vai para a versão do link" |
| Pré-condições | Estudo aberto com 2 versões, sem dados demográficos. |
| Requisitos | [RF26](requisitos.md#rf26) |
| Resultado em 08/12/2026 | Passou (celular e desktop) |

Passos:

1. Na página do estudo, ler os dois links.
2. Abrir o link da versão 2, concordar e responder os 26 itens.
3. Recarregar a página do estudo.

Resultado esperado: A página mostra dois links diferentes, um por versão. Na tabela Coleta por versão, a versão 2 tem 1 resposta e a versão 1 continua com 0.

## Casos de unidade

Cada caso reúne os testes de unidade de uma mesma regra. A coluna Execuções conta os testes reais: um caso parametrizado roda uma vez por idioma ou por par de cores.

### CN08 · Cálculo UEQ

| ID | Arquivo | Função ou grupo | Resultado esperado | Execuções | Requisitos | Resultado em 18/11/2026 |
|---|---|---|---|---|---|---|
| <a id="ct-u01"></a>CT-U01 | `recodificar.test.ts` | `recodificar` | Com positivo à direita, 1 vira -3, 4 vira 0 e 7 vira 3 | 1 | [RF36](requisitos.md#rf36), [RNF25](requisitos.md#rnf25) | Passou |
| <a id="ct-u02"></a>CT-U02 | `recodificar.test.ts` | `recodificar` | Com positivo à esquerda, 1 vira 3, 4 vira 0 e 7 vira -3 | 1 | [RF36](requisitos.md#rf36), [RNF25](requisitos.md#rnf25) | Passou |
| <a id="ct-u03"></a>CT-U03 | `recodificar.test.ts` | `recodificar` | Recusa 0, 8, 3,5 e NaN, que não existem na escala de 1 a 7 | 6 | [RF36](requisitos.md#rf36) | Passou (6 de 6) |
| <a id="ct-u04"></a>CT-U04 | `recodificar.test.ts` | `recodificarParticipante` | Transforma o ponto do meio em 0 nos 26 itens | 1 | [RF36](requisitos.md#rf36) | Passou |
| <a id="ct-u05"></a>CT-U05 | `recodificar.test.ts` | `recodificarParticipante` | Aplica a polaridade de cada item: 7 em tudo dá +3 nos itens '+' e -3 nos itens '-' | 1 | [RF36](requisitos.md#rf36) | Passou |
| <a id="ct-u06"></a>CT-U06 | `recodificar.test.ts` | `recodificarParticipante` | Recusa participante sem as 26 respostas | 1 | [RF36](requisitos.md#rf36) | Passou |
| <a id="ct-u07"></a>CT-U07 | `estatistica.test.ts` | `media` | Devolve null sem valores e calcula a média simples | 2 | [RF37](requisitos.md#rf37), [RNF25](requisitos.md#rnf25) | Passou (2 de 2) |
| <a id="ct-u08"></a>CT-U08 | `estatistica.test.ts` | `desvioPadraoAmostral` | Null com n = 0 e n = 1, divisor n - 1 e zero quando todos são iguais | 3 | [RF37](requisitos.md#rf37) | Passou (3 de 3) |
| <a id="ct-u09"></a>CT-U09 | `estatistica.test.ts` | `intervaloConfianca95` | Média ± z · dp / √n; null sem dp (n = 1) e com dp = 0, como o #NUM! da planilha | 3 | [RF37](requisitos.md#rf37) | Passou (3 de 3) |
| <a id="ct-u10"></a>CT-U10 | `estatistica.test.ts` | `correlacao` | Correlação de Pearson; null sem variação ou com menos de 2 pares; recusa séries de tamanhos diferentes | 4 | [RF37](requisitos.md#rf37) | Passou (4 de 4) |
| <a id="ct-u11"></a>CT-U11 | `estatistica.test.ts` | `alfaCronbach` | Alfa padronizado k · r̄ / (1 + (k - 1) · r̄); 1 quando os itens andam juntos; null com menos de 2 itens, item sem variação (#DIV/0!), denominador zero ou um participante | 6 | [RF37](requisitos.md#rf37) | Passou (6 de 6) |
| <a id="ct-u12"></a>CT-U12 | `escalas.test.ts` | `escoresPorParticipante` | +3 em todas as escalas para quem marca sempre o polo positivo; média só dos itens da escala | 2 | [RF37](requisitos.md#rf37), [RNF25](requisitos.md#rnf25) | Passou (2 de 2) |
| <a id="ct-u13"></a>CT-U13 | `escalas.test.ts` | `faixaInterpretacao` | -0,8 e 0,8 são neutros; acima de 0,8 positiva, abaixo de -0,8 negativa | 2 | [RF38](requisitos.md#rf38) | Passou (2 de 2) |
| <a id="ct-u14"></a>CT-U14 | `escalas.test.ts` | `resultadoPorEscala` | Bordas n = 0, n = 1 e todos iguais, e média, dp, IC e alfa com dois participantes | 4 | [RF37](requisitos.md#rf37), [RNF25](requisitos.md#rnf25) | Passou (4 de 4) |
| <a id="ct-u15"></a>CT-U15 | `escalas.test.ts` | `resultadoPorItem` | Os 26 itens em ordem com média recodificada e distribuição de 1 a 7 | 1 | [RF41](requisitos.md#rf41) | Passou |
| <a id="ct-u16"></a>CT-U16 | `benchmark.test.ts` | `classificarBenchmark` | Uma média em cada uma das 5 faixas: excelente, bom, acima da média, abaixo da média e ruim | 8 | [RF40](requisitos.md#rf40) | Passou (8 de 8) |
| <a id="ct-u17"></a>CT-U17 | `benchmark.test.ts` | `classificarBenchmark` | Média igual ao limite fica na faixa de baixo; usa os limites da escala pedida; null sem média | 8 | [RF40](requisitos.md#rf40) | Passou (8 de 8) |
| <a id="ct-u18"></a>CT-U18 | `analisar-estudo.test.ts` | `analisarEstudo` | Estatísticas só com as participações incluídas na análise | 1 | [RF42](requisitos.md#rf42) | Passou |
| <a id="ct-u20"></a>CT-U20 | `analisar-estudo.test.ts` | `analisarEstudo` | Classifica no benchmark e calcula pragmática e hedônica pela média das escalas | 1 | [RF39](requisitos.md#rf39), [RF40](requisitos.md#rf40) | Passou |
| <a id="ct-u21"></a>CT-U21 | `analisar-estudo.test.ts` | `analisarEstudo` | Sinaliza alfa abaixo do mínimo do protocolo | 1 | [RF37](requisitos.md#rf37), [RF45](requisitos.md#rf45) | Passou |
| <a id="ct-u22"></a>CT-U22 | `analisar-estudo.test.ts` | `analisarEstudo` | Sem ninguém na análise devolve números null, sem quebrar | 1 | [RF42](requisitos.md#rf42), [RNF25](requisitos.md#rnf25) | Passou |

### CN09 · Respostas suspeitas

| ID | Arquivo | Função ou grupo | Resultado esperado | Execuções | Requisitos | Resultado em 18/11/2026 |
|---|---|---|---|---|---|---|
| <a id="ct-u19"></a>CT-U19 | `analisar-estudo.test.ts` | `analisarEstudo` | Avalia a suspeita de todas as participações, inclusive as excluídas | 1 | [RF42](requisitos.md#rf42), [RF51](requisitos.md#rf51) | Passou |
| <a id="ct-u23"></a>CT-U23 | `inconsistencia.test.ts` | `amplitudePorEscala` | Zero para respostas consistentes; reproduz o exemplo de perspicuidade do handbook (distância 5) | 2 | [RF51](requisitos.md#rf51) | Passou (2 de 2) |
| <a id="ct-u24"></a>CT-U24 | `inconsistencia.test.ts` | `respostasIguais` | Conta a posição mais repetida | 1 | [RF51](requisitos.md#rf51) | Passou |
| <a id="ct-u25"></a>CT-U25 | `inconsistencia.test.ts` | `marcarSuspeitos` | Suspeito com 3 escalas inconsistentes, não com 2; amplitude igual a 3 não é inconsistência | 7 | [RF51](requisitos.md#rf51) | Passou (7 de 7) |
| <a id="ct-u26"></a>CT-U26 | `inconsistencia.test.ts` | `marcarSuspeitos` | Suspeito com mais de 15 respostas iguais, não com exatamente 15 | 7 | [RF51](requisitos.md#rf51) | Passou (7 de 7) |
| <a id="ct-u27"></a>CT-U27 | `inconsistencia.test.ts` | `marcarSuspeitos` | Aponta os dois motivos quando as duas regras valem; lê os limiares da configuração | 7 | [RF51](requisitos.md#rf51) | Passou (7 de 7) |
| <a id="ct-u28"></a>CT-U28 | `fixtures.test.ts` | `fixtures conforme os LEIA-ME` | basico sem suspeitos; inconsistente marca exatamente as linhas 1, 6, 9 e 13; todos-1 e todos-7 caem na regra das respostas iguais | 3 | [RF51](requisitos.md#rf51) | Passou (3 de 3) |

### CN15 · Validação contra a planilha oficial

| ID | Arquivo | Função ou grupo | Resultado esperado | Execuções | Requisitos | Resultado em 18/11/2026 |
|---|---|---|---|---|---|---|
| <a id="ct-u29"></a>CT-U29 | `fixtures.test.ts` | `fixture … contra a planilha oficial` | Para cada um dos 11 cenários de data/fixtures: média, dp, n e IC95 de escalas e itens, alfa, benchmark, pragmática, hedônica, distribuição das respostas, escalas inconsistentes e respostas iguais por participante iguais aos da planilha, com tolerância de 1e-6; erro da planilha é null | 77 | [RNF11](requisitos.md#rnf11) | Passou (77 de 77) |
| <a id="ct-u70"></a>CT-U70 | `planilha-oficial.test.ts` | `preencherPlanilhaOficial` | Põe as respostas em Data!A4 e tira os 255 participantes de exemplo; mantém as linhas 1 a 3; põe o idioma em Read_First!B5, com um nome da aba Items para cada um dos 37 idiomas; grava o resultado de cada fórmula e ainda pede recálculo ao abrir; atualiza os números guardados nos gráficos e não mexe em estilos nem nas outras partes; tira as importâncias de exemplo da aba KPI_Calculation; sem participantes sai vazia; recusa mais de 1000 participantes e valores fora de 1 a 7 | 9 | [RF59](requisitos.md#rf59) | Passou (9 de 9) |
| <a id="ct-u79"></a>CT-U79 | `planilha-oficial-resultados.test.ts` | `planilha oficial … exportada com os resultados gravados` | Para cada um dos 11 cenários de data/fixtures e dos 9 de data/fixtures-ueq-s, os resultados gravados na planilha exportada (média, dp, n e IC95 de escalas e itens, alfa, benchmark, pragmática, hedônica, distribuição das respostas, escalas inconsistentes e respostas iguais por participante) iguais aos do esperado.json gerado pelo Excel, com tolerância relativa de 1e-12; erro da planilha é null | 20 | [RF59](requisitos.md#rf59), [RF62](requisitos.md#rf62), [RNF11](requisitos.md#rnf11) | Passou (20 de 20) |
| <a id="ct-u80"></a>CT-U80 | `planilha-calculo.test.ts` | `cálculo das fórmulas da planilha oficial` | Precedência e associatividade dos operadores; vazio comparado como 0 ou texto vazio, e texto acima de número; #DIV/0!, #VALUE! e #NUM! propagados; funções de intervalo ignoram texto e vazio, e COUNTA conta o texto vazio de fórmula; VAR, CORREL, COVARIANCE.S e CONFIDENCE; VLOOKUP sem diferenciar maiúsculas; inversa da normal com a precisão do NORM.S.INV | 7 | [RF59](requisitos.md#rf59), [RNF11](requisitos.md#rnf11) | Passou (7 de 7) |
| <a id="ct-u81"></a>CT-U81 | `email.test.ts` | `envio de e-mail` e `e-mails da ferramenta` | Sem as variáveis não envia e diz o que falta; põe o nome da ferramenta no remetente só quando ele vem sem nome; lê a porta com espaços e os valores colados com as aspas do .env; envia vários pela mesma conexão e devolve a resposta do servidor de quem falhou, sem a senha no log; o convite leva a Notificações e cita Aceitar e Recusar; o aviso de nova versão sai no idioma da conta, com os rótulos daquele idioma e da direita para a esquerda em árabe; os 17 textos novos estão traduzidos nos 36 idiomas | 8 | [RF23](requisitos.md#rf23) | Passou (8 de 8) |

### CN05 · Participação no estudo

| ID | Arquivo | Função ou grupo | Resultado esperado | Execuções | Requisitos | Resultado em 18/11/2026 |
|---|---|---|---|---|---|---|

### CN11 · Exportação em CSV

| ID | Arquivo | Função ou grupo | Resultado esperado | Execuções | Requisitos | Resultado em 18/11/2026 |
|---|---|---|---|---|---|---|
| <a id="ct-u31"></a>CT-U31 | `csv.test.ts` | `campoCsv` | Texto simples fica como está; ponto e vírgula e quebra de linha vão entre aspas; aspas internas são dobradas; ausente fica vazio | 5 | [RF56](requisitos.md#rf56) | Passou (5 de 5) |
| <a id="ct-u32"></a>CT-U32 | `csv.test.ts` | `documentoCsv` | Começa com BOM, usa ; e termina cada linha com CRLF; sai sem BOM quando pedido | 2 | [RF56](requisitos.md#rf56), [RF57](requisitos.md#rf57), [RF58](requisitos.md#rf58) | Passou (2 de 2) |
| <a id="ct-u33"></a>CT-U33 | `csv.test.ts` | `decimalCsv e slugDoTitulo` | Vírgula decimal e vazio para ausente; nome de arquivo sem acentos, espaços nem símbolos, e nunca vazio | 3 | [RF58](requisitos.md#rf58), [RNF22](requisitos.md#rnf22) | Passou (3 de 3) |
| <a id="ct-u34"></a>CT-U34 | `exportacoes.test.ts` | `linhasDaPlanilhaOficial` | Da fixture basico saem as mesmas linhas do respostas.csv original; deixa de fora quem está fora da análise | 2 | [RF59](requisitos.md#rf59) | Passou (2 de 2) |
| <a id="ct-u35"></a>CT-U35 | `exportacoes.test.ts` | `exportarBrutas` | BOM, cabeçalho e 26 colunas de itens; versão e demografia protegidas contra ;, aspas e quebra de linha | 2 | [RF56](requisitos.md#rf56) | Passou (2 de 2) |
| <a id="ct-u37"></a>CT-U37 | `exportacoes.test.ts` | `exportarRecodificadas` | Troca 1 a 7 por -3 a +3 com a polaridade corrigida | 1 | [RF57](requisitos.md#rf57) | Passou |
| <a id="ct-u38"></a>CT-U38 | `exportacoes.test.ts` | `exportarResultados` | Uma linha por escala, com vírgula decimal | 1 | [RF58](requisitos.md#rf58) | Passou |

### CN07 · Idiomas

| ID | Arquivo | Função ou grupo | Resultado esperado | Execuções | Requisitos | Resultado em 18/11/2026 |
|---|---|---|---|---|---|---|
| <a id="ct-u36"></a>CT-U36 | `exportacoes.test.ts` | `idioma nas exportações` | Diz em que idioma a pessoa respondeu e se a tradução é aprovada; importada sai com a origem e sem idioma | 2 | [RF52](requisitos.md#rf52), [RF61](requisitos.md#rf61) | Passou (2 de 2) |
| <a id="ct-u45"></a>CT-U45 | `idiomas.test.ts` | `os 37 idiomas do pacote oficial` | Os 37 idiomas estão completos, cada um tem os 26 pares em ordem, preenchidos e com termos diferentes, e a lista de códigos que o proxy usa é a mesma | 42 | [RF34](requisitos.md#rf34), [RNF10](requisitos.md#rnf10), [RNF27](requisitos.md#rnf27) | Passou (42 de 42) |
| <a id="ct-u46"></a>CT-U46 | `idiomas.test.ts` | `os 37 idiomas do pacote oficial` | O português é exatamente o de data/ueq-itens-ptbr.json, que alimenta o banco | 1 | [RNF10](requisitos.md#rnf10) | Passou |
| <a id="ct-u47"></a>CT-U47 | `idiomas.test.ts` | `os 37 idiomas do pacote oficial` | Marca os 9 idiomas sem tradução aprovada e os 3 da direita para a esquerda; toda correção guarda o par original e o motivo | 41 | [RF34](requisitos.md#rf34), [RNF10](requisitos.md#rnf10) | Passou (41 de 41) |
| <a id="ct-u48"></a>CT-U48 | `idiomas.test.ts` | `textos das telas` | Em cada idioma, nenhum texto vazio, os mesmos {marcadores} do português e o nome acessível de cada círculo com posição e polo | 38 | [RF34](requisitos.md#rf34), [RNF04](requisitos.md#rnf04) | Passou (38 de 38) |
| <a id="ct-u49"></a>CT-U49 | `idiomas.test.ts` | `plural e lista` | Plural na forma do idioma (com queda em other) e listas juntadas como o idioma junta | 2 | [RF34](requisitos.md#rf34) | Passou (2 de 2) |
| <a id="ct-u50"></a>CT-U50 | `idiomas.test.ts` | `negociarIdioma` | Escolhe o primeiro dos 37 pela preferência do navegador, aceita códigos antigos, cai no português e dá o lang de cada idioma | 3 | [RF34](requisitos.md#rf34) | Passou (3 de 3) |

### CN13 · Importação por CSV

| ID | Arquivo | Função ou grupo | Resultado esperado | Execuções | Requisitos | Resultado em 18/11/2026 |
|---|---|---|---|---|---|---|
| <a id="ct-u39"></a>CT-U39 | `importacao.test.ts` | `lerCsvDeRespostas` | Lê a fixture basico como o módulo UEQ | 5 | [RF61](requisitos.md#rf61) | Passou (5 de 5) |
| <a id="ct-u40"></a>CT-U40 | `importacao.test.ts` | `lerCsvDeRespostas` | Aceita vírgula, tabulação, BOM, aspas e separador sobrando; ignora linhas em branco mantendo o número real de cada linha | 6 | [RF61](requisitos.md#rf61) | Passou (6 de 6) |
| <a id="ct-u41"></a>CT-U41 | `importacao.test.ts` | `lerCsvDeRespostas` | Aponta por linha o número errado de valores e os valores fora da escala; recusa arquivo com linhas demais | 6 | [RF61](requisitos.md#rf61) | Passou (6 de 6) |

### CN10 · Painel de resultados

| ID | Arquivo | Função ou grupo | Resultado esperado | Execuções | Requisitos | Resultado em 18/11/2026 |
|---|---|---|---|---|---|---|
| <a id="ct-u42"></a>CT-U42 | `leitura-rapida.test.ts` | `leituraDeUmaVersao` | Reproduz a frase do protótipo r6; junta escalas da mesma faixa e cita as negativas; null sem média | 3 | [RF44](requisitos.md#rf44) | Passou (3 de 3) |
| <a id="ct-u43"></a>CT-U43 | `leitura-rapida.test.ts` | `leituraDaComparacao` | Aponta as duas maiores diferenças e a quem favorecem; diz quando as versões ficam próximas; com três versões conta as escalas em que cada uma lidera | 3 | [RF47](requisitos.md#rf47) | Passou (3 de 3) |
| <a id="ct-u44"></a>CT-U44 | `leitura-rapida.test.ts` | `formatarDecimal` | Vírgula, duas casas e traço para ausente | 1 | [RNF22](requisitos.md#rnf22) | Passou |

### CN14 · Cores e contraste

| ID | Arquivo | Função ou grupo | Resultado esperado | Execuções | Requisitos | Resultado em 18/11/2026 |
|---|---|---|---|---|---|---|
| <a id="ct-u51"></a>CT-U51 | `contraste.test.ts` | `contraste dos tokens de cor` | Cada par de texto do tema atinge 4,5:1 | 57 | [RNF06](requisitos.md#rnf06) | Passou (57 de 57) |
| <a id="ct-u52"></a>CT-U52 | `contraste.test.ts` | `contraste dos tokens de cor` | Cada borda de campo, foco e marcador de gráfico atinge 3:1 contra os fundos e as faixas do benchmark | 57 | [RNF06](requisitos.md#rnf06), [RNF07](requisitos.md#rnf07) | Passou (57 de 57) |

### CN16 · UEQ-S

| ID | Arquivo | Função ou grupo | Resultado esperado | Execuções | Requisitos | Resultado em 18/11/2026 |
|---|---|---|---|---|---|---|
| <a id="ct-u53"></a>CT-U53 | `ueq-s.test.ts` | `UEQ-S` | Os 8 itens do UEQ-S apontam pares do UEQ com escala e polaridade certas, na ordem; os limites do benchmark estão em ordem | 3 | [RF62](requisitos.md#rf62) | Passou (3 de 3) |
| <a id="ct-u71"></a>CT-U71 | `fixtures-ueq-s.test.ts` | `UEQ-S: fixture … contra a planilha oficial do UEQ-S` | Para cada um dos 9 cenários de data/fixtures-ueq-s: média, dp, n e IC95 da pragmática, da hedônica, da geral e dos 8 itens, alfa, benchmark, os três escores de cada participante, escalas inconsistentes, respostas iguais e a categoria do meio iguais aos da planilha do UEQ-S, com tolerância de 1e-6; erro da planilha é null | 54 | [RF62](requisitos.md#rf62), [RNF11](requisitos.md#rnf11) | Passou (54 de 54) |
| <a id="ct-u72"></a>CT-U72 | `fixtures-ueq-s.test.ts` | `UEQ-S: itens montados` e `fixture bordas` | Os 8 itens são os pares 11, 13, 20, 21, 6, 7, 10 e 15 do UEQ, com os lados trocados só nos itens 4 e 7; ida e volta entre o UEQ-S e os itens do UEQ não muda nenhuma resposta; no cenário bordas só as linhas 3, 4 e 7 são suspeitas | 3 | [RF62](requisitos.md#rf62) | Passou (3 de 3) |
| <a id="ct-u73"></a>CT-U73 | `planilha-oficial-ueq-s.test.ts` | `preencherPlanilhaOficial com o modelo do UEQ-S` | Põe as 8 respostas em Data!A4 e tira os 13 de exemplo; idioma em Read_First!B4, com um nome da aba Items para cada um dos 37 idiomas; grava o resultado de cada fórmula e ainda pede recálculo ao abrir; recusa participante sem os 8 valores | 6 | [RF62](requisitos.md#rf62) | Passou (6 de 6) |
| <a id="ct-u74"></a>CT-U74 | `exportacoes.test.ts` | `exportações do UEQ-S` | Respostas brutas com item01 a item08; recodificadas com x − 4; resultados com pragmática, hedônica e geral (sem alfa na geral), iguais à planilha; de um estudo do UEQ completo, a planilha do UEQ-S recebe os 8 itens equivalentes | 4 | [RF62](requisitos.md#rf62) | Passou (4 de 4) |
| <a id="ct-u75"></a>CT-U75 | `importacao.test.ts` | `lerCsvDeRespostas` | Num estudo do UEQ-S, lê 8 valores por linha e recusa as linhas com 26 | 1 | [RF61](requisitos.md#rf61), [RF62](requisitos.md#rf62) | Passou (1 de 1) |
| <a id="ct-u76"></a>CT-U76 | `termo.test.ts` | `condicoesDoTermo` | No UEQ-S, o termo diz 1 a 2 minutos (2 a 3 com dados opcionais) e, nos 37 idiomas, 8 pares onde o do UEQ diz 26 | 38 | [RF25](requisitos.md#rf25), [RF62](requisitos.md#rf62) | Passou (38 de 38) |
| <a id="ct-u77"></a>CT-U77 | `termos-ueq-s.test.ts` | `termos do UEQ-S em cada idioma` | Os 37 idiomas têm os 8 pares, todos diferentes; o português é o de data/ueq-s-itens-ptbr.json e o inglês é o do handbook; quem não está marcado como diferente repete o par do UEQ completo, com os lados trocados nos itens 4 e 7; os diferentes são exatamente italiano, croata, grego, turco, persa e chinês, com o item 7 em croata konvencionalna/inventivna | 4 | [RF62](requisitos.md#rf62), [RF34](requisitos.md#rf34) | Passou (4 de 4) |

### CN18 · Documentação na ferramenta

| ID | Arquivo | Função ou grupo | Resultado esperado | Execuções | Requisitos | Resultado em 18/11/2026 |
|---|---|---|---|---|---|---|
| <a id="ct-u54"></a>CT-U54 | `documentacao.test.ts` | `catálogo da documentação` | Todo documento e download do catálogo existe; cada documento tem um endereço só; todo .md de docs/documentacao está no catálogo; endereço fora do catálogo não vira documento | 3 | [RF63](requisitos.md#rf63), [RF65](requisitos.md#rf65) | Passou (3 de 3) |
| <a id="ct-u55"></a>CT-U55 | `documentacao.test.ts` | `diagramas` | Cada diagrama Mermaid dos documentos tem o SVG gerado e o arquivo-fonte igual ao do documento, e não sobra SVG sem uso | 3 | [RF63](requisitos.md#rf63), [RF64](requisitos.md#rf64) | Passou (3 de 3) |
| <a id="ct-u56"></a>CT-U56 | `documentacao.test.ts` | `destinoDoLink` | Link para outro documento abre na aba Documentação com a âncora; arquivo para baixar sai pela rota de download; o resto do repositório abre no GitHub; nenhum link relativo dos documentos aponta para arquivo que não existe | 4 | [RF65](requisitos.md#rf65) | Passou (4 de 4) |
| <a id="ct-u57"></a>CT-U57 | `documentacao.test.ts` | `renderizarMarkdown` | Título separado, âncoras iguais às do GitHub (inclusive repetidas), tabela numa região rolável com nome, links reescritos e diagrama como botão de ampliar com imagem de texto alternativo e o código à vista | 3 | [RF63](requisitos.md#rf63) | Passou (3 de 3) |
| <a id="ct-u64"></a>CT-U64 | `documentacao.test.ts` | `dividirDocumento` | Separa a abertura das seções sem confundir código com título; usa endereço sem acento; divide só a seção com 3 subseções ou mais; acha a página de cada âncora, inclusive de uma linha de tabela; resume pelo primeiro parágrafo; documento curto fica inteiro | 5 | [RF63](requisitos.md#rf63) | Passou (5 de 5) |
| <a id="ct-u65"></a>CT-U65 | `documentacao.test.ts` | `rota das âncoras em documentos divididos` | Leva à página da âncora, com fragmento só no meio da página; reescreve os links da seção; toda página de todo documento publicado tem título e não repete o h1 | 3 | [RF65](requisitos.md#rf65) | Passou (3 de 3) |

### CN10 · Painel de resultados: perfil dos participantes

| ID | Arquivo | Função ou grupo | Resultado esperado | Execuções | Requisitos | Resultado em 18/11/2026 |
|---|---|---|---|---|---|---|
| <a id="ct-u60"></a>CT-U60 | `perfil-demografico.test.ts` | `perfilDemografico` | Conta cada opção, quem preferiu não responder e quem pulou; escala ordenada fica na ordem da escala; gênero vai da maior para a menor; sem participações, as parcelas ficam em zero | 4 | [RF50](requisitos.md#rf50) | Passou (4 de 4) |

### CN21 · Equipe e notificações

| ID | Arquivo | Função ou grupo | Resultado esperado | Execuções | Requisitos | Resultado em 18/11/2026 |
|---|---|---|---|---|---|---|
| <a id="ct-u59"></a>CT-U59 | `modelo-email.test.ts` | `modelo dos e-mails` | Monta o HTML com o idioma, o botão, o link reserva e o rodapé; escapa o que vem do pesquisador; vira da direita para a esquerda em árabe, hebraico e persa; tem a mesma mensagem em texto puro | 4 | [RF23](requisitos.md#rf23) | Passou (4 de 4) |

### CN23 · Proteção de dados

| ID | Arquivo | Função ou grupo | Resultado esperado | Execuções | Requisitos | Resultado em 18/11/2026 |
|---|---|---|---|---|---|---|
| <a id="ct-u58"></a>CT-U58 | `cripto.test.ts` | `criptografia de campo` | Cifra e decifra com IV novo a cada vez; texto alterado ou outra chave não decifram; Json cifrado volta igual e o formato antigo continua legível; chave de tamanho errado é recusada; sem chave, guarda como veio | 6 | [RNF14](requisitos.md#rnf14) | Passou (6 de 6) |
| <a id="ct-u69"></a>CT-U69 | `termo.test.ts` | `condicoesDoTermo` e `lerIdade` | Lista as linhas do termo na ordem da tela; com dados opcionais, avisa e aumenta o tempo; com comitê de ética, mostra o comitê; em todos os idiomas, cita o botão de sair com o nome que ele tem; a idade só segue para maiores ou para menores com a autorização | 40 | [RF25](requisitos.md#rf25) | Passou (40 de 40) |

### CN24 · Idioma da ferramenta

| ID | Arquivo | Função ou grupo | Resultado esperado | Execuções | Requisitos | Resultado em 18/11/2026 |
|---|---|---|---|---|---|---|
| <a id="ct-u62"></a>CT-U62 | `catalogo.test.ts` | `catálogo da interface` | O catálogo está em dia com os t() e m() do código, só tem texto de tela, cada texto sabe de que arquivo vem, e nenhum é vazio | 4 | [RF08](requisitos.md#rf08) | Passou (4 de 4) |
| <a id="ct-u63"></a>CT-U63 | `catalogo.test.ts` | `tradutor` | Devolve o original sem tradução e interpola os marcadores; a chave muda com o idioma de origem, menos no português; marcadores desconhecidos ficam como estão | 3 | [RF08](requisitos.md#rf08), [RF35](requisitos.md#rf35) | Passou (3 de 3) |
| <a id="ct-u66"></a>CT-U66 | `catalogo.test.ts` | `mesmosMarcadores` | Aceita os marcadores em outra ordem e recusa marcador traduzido, sumido ou a mais | 1 | [RF08](requisitos.md#rf08) | Passou (1 de 1) |
| <a id="ct-u67"></a>CT-U67 | `claude.test.ts` | `traduzirLote` | Fica com a correção da revisão e manda a tela de cada texto; se a revisão falhar, fica a primeira tradução; tradução com marcadores diferentes é recusada; pedaços de frase mantêm os espaços das pontas; sem resposta da API, o lote fica sem tradução; o nome da ferramenta viaja como marcador e sai igual; termos do idioma e rótulos citados vão para a tradução e para a revisão; pedaço de frase não ganha ponto final | 9 | [RF08](requisitos.md#rf08) | Passou (9 de 9) |
| <a id="ct-u68"></a>CT-U68 | `rodadas.test.ts` | `rodadas da tradução` | Rótulo é texto curto sem pontuação de frase; acha os botões citados num texto, com a tradução já escolhida; prefere o rótulo mais longo e não confunde pedaço de palavra, minúscula ou marcador; os botões citados na ajuda existem como rótulos | 4 | [RF08](requisitos.md#rf08) | Passou (4 de 4) |
| <a id="ct-u78"></a>CT-U78 | `nome-da-ferramenta.test.ts` | `nome da ferramenta em cada idioma` | Tem um nome para cada um dos 37 idiomas, todos com a sigla UEQ; troca o nome nas frases traduzidas e no próprio nome, e deixa o português como está; frase sem tradução continua inteira em português, sem misturar o nome de outro idioma | 3 | [RF08](requisitos.md#rf08) | Passou (3 de 3) |

### CN25 · Cenários de demonstração

| ID | Arquivo | Função ou grupo | Resultado esperado | Execuções | Requisitos | Resultado em 18/11/2026 |
|---|---|---|---|---|---|---|
| <a id="ct-u61"></a>CT-U61 | `respostas-sinteticas.test.ts` | `respostas sintéticas dos cenários de demonstração` | Dá 26 valores de 1 a 7; quem respondeu com atenção nunca sai suspeito, e aleatória e iguais sempre saem; a média de cada escala fica perto do perfil; a mesma semente gera as mesmas respostas | 4 | [RF67](requisitos.md#rf67) | Passou (4 de 4) |

## Casos manuais

Feitos por pessoas, sem automação. Cada linha da tabela diz o que conferir.

| ID | Cenário | Grupo | Verificação | Requisitos | Situação |
|---|---|---|---|---|---|
| <a id="ct-m01"></a>CT-M01 | CN17 | Leitor de tela | Questionário completo do começo ao fim só ouvindo (NVDA + Firefox; VoiceOver + Safari ou TalkBack + Chrome) | [RNF04](requisitos.md#rnf04) | Não executado |
| <a id="ct-m02"></a>CT-M02 | CN17 | Leitor de tela | Ao entrar num item, o leitor anuncia o número, os dois termos e a posição | [RF27](requisitos.md#rf27), [RNF04](requisitos.md#rnf04) | Não executado |
| <a id="ct-m03"></a>CT-M03 | CN17 | Leitor de tela | O progresso é anunciado sem interromper a cada clique | [RF28](requisitos.md#rf28), [RNF04](requisitos.md#rnf04) | Não executado |
| <a id="ct-m04"></a>CT-M04 | CN17 | Leitor de tela | Ao enviar incompleto, o leitor anuncia o resumo e dá para ir ao item faltando | [RF29](requisitos.md#rf29), [RNF04](requisitos.md#rnf04) | Não executado |
| <a id="ct-m05"></a>CT-M05 | CN17 | Leitor de tela | No painel, o gráfico é anunciado com a descrição e a tabela é navegável por célula com o cabeçalho lido | [RNF04](requisitos.md#rnf04), [RNF08](requisitos.md#rnf08) | Não executado |
| <a id="ct-m06"></a>CT-M06 | CN17 | Leitor de tela | Mensagens de sucesso ("Coleta aberta") são anunciadas | [RNF04](requisitos.md#rnf04), [RNF20](requisitos.md#rnf20) | Não executado |
| <a id="ct-m07"></a>CT-M07 | CN17 | Teclado | Criar estudo, abrir coleta, responder, ver resultados e exportar sem mouse; foco sempre visível e em ordem lógica | [RNF03](requisitos.md#rnf03) | Não executado |
| <a id="ct-m08"></a>CT-M08 | CN17 | Visão | Zoom de 200% e 400%: nada corta, nada sobrepõe | [RNF02](requisitos.md#rnf02) | Não executado |
| <a id="ct-m09"></a>CT-M09 | CN17 | Visão | Daltonismo simulado no DevTools (protanopia, deuteranopia, tritanopia, acromatopsia): o gráfico continua legível | [RNF07](requisitos.md#rnf07) | Não executado |
| <a id="ct-m10"></a>CT-M10 | CN17 | Visão | Alto contraste do Windows: círculos do questionário e foco visíveis | [RNF06](requisitos.md#rnf06), [RNF07](requisitos.md#rnf07) | Não executado |
| <a id="ct-m11"></a>CT-M11 | CN17 | Visão | Espaçamento de texto aumentado (WCAG 1.4.12) não quebra o layout | [RNF01](requisitos.md#rnf01) | Não executado |
| <a id="ct-m12"></a>CT-M12 | CN17 | Celular real | Abrir o link pelo WhatsApp e responder com o polegar, sem toque acidental no círculo vizinho; o teclado virtual não cobre o campo nos dados opcionais | [RNF05](requisitos.md#rnf05), [RNF23](requisitos.md#rnf23) | Não executado |
| <a id="ct-m13"></a>CT-M13 | CN17 | Avaliação heurística | Cada membro avalia sozinho com as 10 heurísticas de Nielsen (tela, heurística, severidade 0 a 4, sugestão) e depois a equipe consolida | [RNF01](requisitos.md#rnf01), [RNF20](requisitos.md#rnf20), [RNF21](requisitos.md#rnf21) | Não executado |
| <a id="ct-m14"></a>CT-M14 | CN17 | Teste com usuários | 5 participantes respondem um estudo real; 2 a 3 pesquisadores criam estudo com 2 versões, abrem a coleta, interpretam o painel, tiram uma suspeita e exportam; registrar sucesso, tempo, erros e o UEQ da própria ferramenta | [RF13](requisitos.md#rf13), [RF24](requisitos.md#rf24), [RF43](requisitos.md#rf43) | Não executado |
| <a id="ct-m15"></a>CT-M15 | CN15 | Planilha oficial | Colar cada data/fixtures/**/respostas.csv na UEQ Data Analysis Tool V15, recalcular e copiar os resultados para esperado.json; abrir no Excel a planilha exportada pela ferramenta e conferir que recalcula com os mesmos números (data/fixtures/LEIA-ME.md); abrir a exportada no Modo de Exibição Protegido, sem recalcular, e comparar todas as células de todas as abas com as do Excel (scripts/planilha-oficial-celulas.ps1) | [RNF11](requisitos.md#rnf11) | Executado em 17/11/2026 com scripts/planilha-oficial.ps1 no Excel 16: 11 cenários, 6.543 valores iguais. Em 22/11/2026, com scripts/planilha-oficial-celulas.ps1: 7 cenários com respostas, o estudo vazio e um em japonês, 166.051 células cada, nenhuma diferença; no UEQ-S, 9 cenários e o vazio em chinês, 52.840 células cada, nenhuma diferença |
| <a id="ct-m16"></a>CT-M16 | CN09 | Script | Mudar um limiar em data/protocolo.json, rodar pnpm suspeitas:recalcular e conferir a coluna suspeita | [RF55](requisitos.md#rf55) | Não executado |
| <a id="ct-m17"></a>CT-M17 | CN08 | Seed | Rodar pnpm db:seed com um item inválido em data/ueq-itens-ptbr.json e conferir que o seed para dizendo qual item | [RF27](requisitos.md#rf27), [RNF10](requisitos.md#rnf10) | Não executado |
| <a id="ct-m18"></a>CT-M18 | CN17 | Revisão visual | Comparar cada tela com o PNG correspondente em docs/prototipos/alta-fidelidade/ | [RNF01](requisitos.md#rnf01) | Não executado |
| <a id="ct-m19"></a>CT-M19 | CN17 | Instalação | Num clone limpo, seguir o Como rodar do README e chegar à tela Entrar em http://localhost:3000 | [RNF24](requisitos.md#rnf24) | Não executado |
| <a id="ct-m20"></a>CT-M20 | CN17 | Leitor de tela | As janelas (Entrar, Criar conta, Sair, excluir, Compartilhar, ajuda) anunciam o título ao abrir, prendem o foco e devolvem o foco a quem abriu | [RNF04](requisitos.md#rnf04), [RNF21](requisitos.md#rnf21) | Não executado |
| <a id="ct-m21"></a>CT-M21 | CN17 | Leitor de tela | O número de avisos do sino é anunciado, e dá para aceitar um convite só ouvindo | [RF22](requisitos.md#rf22), [RNF04](requisitos.md#rnf04) | Não executado |
| <a id="ct-m22"></a>CT-M22 | CN17 | Leitor de tela | O tour guiado se entende só ouvindo, e dá para pular | [RF09](requisitos.md#rf09), [RNF04](requisitos.md#rnf04) | Não executado |
| <a id="ct-m23"></a>CT-M23 | CN17 | Leitor de tela | Na política de privacidade, o "Voltar" diz para onde vai, e o link das janelas de acesso avisa que abre em nova aba. Em Chrome, Firefox e Safari reais, "Fechar esta aba e voltar" fecha a aba e devolve a janela de cadastro com o que foi digitado | [RNF04](requisitos.md#rnf04), [RNF19](requisitos.md#rnf19) | Não executado |
| <a id="ct-m24"></a>CT-M24 | CN17 | Celular real | Link do participante aberto num estudo em outro idioma, e num idioma da direita para a esquerda (árabe, hebraico ou persa) | [RF34](requisitos.md#rf34) | Não executado |
| <a id="ct-m25"></a>CT-M25 | CN17 | Celular real | Política de privacidade aberta pelo termo de consentimento, no celular, e o "Voltar" leva de volta ao termo | [RF25](requisitos.md#rf25), [RNF19](requisitos.md#rnf19) | Não executado |
| <a id="ct-m26"></a>CT-M26 | CN16 | Planilha oficial do UEQ-S | Colar cada data/fixtures-ueq-s/*/respostas.csv na UEQ-S Data Analysis Tool V15, recalcular e copiar os resultados para esperado.json; abrir no Excel a planilha do UEQ-S exportada pela ferramenta e conferir que recalcula com os mesmos números (data/fixtures-ueq-s/LEIA-ME.md) | [RF62](requisitos.md#rf62), [RNF11](requisitos.md#rnf11) | Executado em 17/11/2026 com scripts/planilha-oficial-ueq-s.ps1 no Excel 16: 9 cenários, 8.520 valores iguais; os 9 arquivos exportados recalcularam sozinhos com diferença zero |

## Limitações

- **Benchmark do UEQ-S.** Os limites são os da planilha oficial do UEQ-S, que ainda vêm do UEQ completo. Os testes provam que a ferramenta usa os mesmos números da planilha, não que o benchmark represente bem a versão curta; o painel avisa isso.
- **Casos manuais.** Dos 26 casos manuais, 24 não foram executados, inclusive o teste com usuários previsto em [Fundamentos de IHC §6](../ihc.md#6-como-verificar-automação-não-basta).
- **Administração.** As páginas de Administração (contas, idiomas, proteção de dados e cenários) ainda não têm caso de ponta a ponta. Só a geração de respostas dos cenários tem teste ([CT-U61](#ct-u61)).
- **Serviços externos.** A chamada à API do Claude e o envio de e-mail não são exercitados nos testes: [CT-E67](#ct-e67) grava a tradução direto no banco, e [CT-U59](#ct-u59) e [CT-U81](#ct-u81) conferem o conteúdo do e-mail e o envio com um servidor SMTP simulado. O envio real se confere em produção, pelo e-mail de teste de Administração › Proteção de dados.
- **Painel em PDF em produção.** Os casos [CT-E39](#ct-e39) e [CT-E40](#ct-e40) rodam no ambiente local, com o Chromium do Playwright. O pacote usado na Vercel só é exercitado em produção.
- **Planilha oficial fora do Excel.** As planilhas exportadas (UEQ e UEQ-S) foram conferidas no Microsoft Excel 16 para Windows. LibreOffice, Google Planilhas e Numbers não foram testados: a planilha pede recálculo ao abrir, mas cada programa decide se obedece.
- **Requisitos sem caso de teste:** 5 dos 95 requisitos não têm caso de teste e são conferidos pelo passo Como verificar de cada um. A lista, com o motivo, está na [matriz de rastreabilidade](matriz-rastreabilidade.md#cobertura).
