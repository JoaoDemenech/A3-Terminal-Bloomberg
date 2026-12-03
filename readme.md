# Bloomberg Terminal Lite

Terminal financeiro e logístico 100% *client-side* desenvolvido com **HTML5, CSS3, Bootstrap 5 e JavaScript puro** para a **Atividade Avaliativa A3** da disciplina de *Usabilidade, Desenvolvimento Web, Mobile e Jogos Digitais* (**UniCuritiba**).

A aplicação reúne monitoramento de mercados globais, câmbio, ações com gráficos históricos, indicadores macroeconômicos, feed de notícias, simulador de portfólio (*Home Broker*) e rastreamento aéreo e marítimo em tempo real.

---

## Equipe e Divisão de Responsabilidades

O projeto é composto por **8 páginas Web funcionais** integradas por uma arquitetura modular compartilhada, distribuídas entre os 3 integrantes do grupo:

| Integrante | RA | Páginas e Módulos Desenvolvidos |
| :--- | :--- | :--- |
| **João Lucas Tavares Rodrigues** | `172313055` | `login.html` (Autenticação), `index.html` (Mercados & Câmbio) e `stocks.html` (Ações & Gráficos) |
| **Diego Felipe Gonçalves Jardim** | `172313303` | `portfolio.html` (Home Broker Simulado), `macro.html` (Indicadores & Conversor) e `news.html` (Notícias & Notas) |
| **João Vitor Demenech** | `1726111321` | `planes.html` (Radar Aéreo), `ships.html` (Radar Marítimo) e Núcleo Compartilhado (`css/style.css`, `js/global.js`, `js/app.js`, `js/config.js`) |

---

## Funcionalidades Implementadas

### Recursos Globais (Presentes em Todas as Telas)
- **Identidade Visual de Terminal:** Interface escura de alto contraste com tipografia monoespaçada, destaques em laranja (`#FF9900`) e indicadores visuais de alta (verde) e queda (vermelho).
- **Controle de Sessão:** Bloqueio de acesso direto às páginas internas sem autenticação prévia (`sessionStorage`).
- **Fita de Cotações (*Ticker*):** Barra animada no topo exibindo índices e moedas atualizados automaticamente a cada 60 segundos.
- **Relógio das Bolsas:** Horário local e status (`ABERTA` / `FECHADA`) em tempo real das bolsas **B3** (São Paulo), **NYSE** (Nova York) e **KRX** (Seul).
- **Saldo e Status das APIs:** Exibição permanente do saldo disponível em caixa na barra superior e badges de monitoramento (`ONLINE` / `OFFLINE`) no rodapé.
- **Atalhos de Teclado:** Navegação rápida entre as 7 telas internas utilizando `Alt + 1` até `Alt + 7`.

### Páginas do Sistema
1. **Login (`login.html`):** Tela de autenticação com validação em JavaScript e liberação de sessão.
2. **Mercados & Câmbio (`index.html`):** Cards dinâmicos com pontuação e variação de **IBOVESPA**, **S&P 500** (via ETF `SPY`) e **KOSPI** (via ETF `EWY`), cálculo de sentimento do mercado e tabela responsiva de câmbio (`USD`, `EUR`, `KRW`, `BTC`) com atualização manual (`REFRESH FEED`) e automática.
3. **Mercado de Ações (`stocks.html`):** *Screener* de ações com filtro por mercado (`TODOS`, `B3`, `NASDAQ`, `NYSE`, `GLOBAL`), pesquisa em tempo real por ticker ou empresa, consulta direta na API, gráfico histórico interativo (`Chart.js`) nos períodos `7D`, `1M` e `3M` e atalho para negociação no portfólio.
4. **Portfólio / Home Broker (`portfolio.html`):** Simulador de compra (`BUY`) e venda (`SELL`) utilizando cotações reais da API no momento da ordem, modal Bootstrap para depósito de fundos (`+ DEPOSITAR FUNDOS`), cálculo de preço médio, lucro/prejuízo em tempo real, extrato de operações e persistência no `localStorage`.
5. **Macro & Câmbio (`macro.html`):** Consulta em tempo real às taxas oficiais **Selic**, **CDI** e **IPCA**, acompanhada de conversor direto de Reais (`BRL`) para moedas fiduciárias e criptoativos.
6. **Notícias & Notas (`news.html`):** Mural de manchetes financeiras ao vivo com filtro por palavra-chave e bloco de notas lateral do operador salvo no `localStorage`.
7. **Radar Aéreo Global (`planes.html`):** Mapa interativo (`Leaflet.js`) com tráfego aéreo real em tempo real, painel lateral com indicativo de voo (*callsign*), altitude e velocidade, e atalhos rápidos para os hubs de **São Paulo**, **Nova York**, **Seul** e **Londres**.
8. **Radar de Navios Petroleiros (`ships.html`):** Mapa marítimo interativo filtrando embarcações do tipo petroleiro (*Tankers* AIS tipos `80–89`), tabela sincronizada (nome, MMSI, velocidade, destino e coordenadas) e exportação dos dados para `.csv`.

---

## Integrações com APIs

O sistema consome **8 serviços externos** com tratamento de dados em tempo real:

| API / Serviço | Finalidade na Aplicação | Autenticação |
| :--- | :--- | :--- |
| **AwesomeAPI** | Cotações de câmbio em tempo real (`USD`, `EUR`, `KRW`, `BTC`) e conversor de moedas | Pública (sem chave) |
| **BrasilAPI** | Indicadores macroeconômicos oficiais (`Selic`, `CDI` e `IPCA`) | Pública (sem chave) |
| **Brapi (`brapi.dev`)** | Cotações, índice `IBOV` (`^BVSP`) e séries históricas de ações da B3 | Exige `brapiToken` |
| **Finnhub (`finnhub.io`)** | Cotações de ações globais/EUA, ETFs (`SPY`, `EWY`), histórico e notícias | Exige `finnhubToken` |
| **RSS2JSON** | Feed alternativo de notícias econômicas (*BBC Business* e *G1 Economia*) | Pública (sem chave) |
| **ADSB.lol + CorsProxy.io** | Rastreamento de aeronaves ADS-B em tempo real sem bloqueio de CORS | Exige `corsProxyKey` |
| **Digitraffic Marine AIS** | Localização e dados de navios petroleiros em tempo real | Pública (sem chave) |
| **CARTO Basemaps** | Camada visual escura (*Dark Matter*) dos mapas Leaflet (alternativa automática: Esri Dark Gray) | Exige `cartoKey` (opcional) |

---

## Bootstrap, Responsividade e Usabilidade (UX)

- **Bootstrap 5.3.3:** Utilizado na estruturação de grids (`container-fluid`, `row`, `col-*`), tabelas responsivas (`table-responsive`), cards, formulários, botões, grupos de filtros e modal de depósito de fundos.
- **Usabilidade e Acessibilidade:** Navegação padronizada em todas as telas, hierarquia visual clara, feedback imediato de status das APIs no rodapé, atalhos de teclado e adaptação completa para telas de desktop, tablets e smartphones.

---

## Estrutura de Arquivos

```text
├── index.html          # Painel de mercados e câmbio
├── login.html          # Tela de autenticação
├── stocks.html         # Lista de ações, filtros e gráfico histórico
├── portfolio.html      # Simulador de compra/venda e carteira
├── macro.html          # Indicadores Selic, CDI, IPCA e conversor
├── news.html           # Feed de notícias financeiras e bloco de notas
├── planes.html         # Radar aéreo global (Leaflet + ADS-B)
├── ships.html          # Radar marítimo de petroleiros (Leaflet + AIS)
├── README.md           # Documentação do projeto
├── css/
│   └── style.css       # Identidade visual, tema escuro e responsividade
└── js/
    ├── config.js       # Configuração das chaves de API
    ├── global.js       # Cabeçalho, fita de cotações, relógios, login e rodapé
    ├── app.js          # Motor central de requisições HTTP e helpers
    ├── login.js        # Validação de credenciais e sessão
    ├── markets.js      # Lógica da tela de mercados e câmbio
    ├── stocks.js       # Filtros, busca e gráfico Chart.js de ações
    ├── portfolio.js    # Operações de compra/venda e cálculo de carteira
    ├── macro.js        # Taxas macroeconômicas e conversor cambial
    ├── news.js         # Listagem de notícias e persistência de notas
    ├── planes.js       # Mapa e lista de voos em tempo real
    └── ships.js        # Mapa marítimo, tabela de navios e exportação CSV
```

---

## Como Executar o Projeto

1. Clone ou baixe este repositório e abra a pasta no **VS Code**.
2. Configure suas chaves gratuitas no arquivo **`js/config.js`**:
   ```javascript
   window.TERMINAL_CONFIG = {
     finnhubToken: 'SUA_CHAVE_FINNHUB',     // https://finnhub.io/register
     brapiToken: 'SUA_CHAVE_BRAPI',         // https://brapi.dev/login
     cartoKey: 'SUA_CHAVE_CARTO',           // https://carto.com/basemaps/apikey/
     corsProxyKey: 'SUA_CHAVE_CORSPROXY'    // https://console.corsproxy.io
   };
   ```
3. Inicie um servidor local utilizando a extensão **Live Server** do VS Code.
4. Acesse pelo navegador através do endereço **`http://localhost:5500/login.html`** *(utilize `localhost` em vez de `127.0.0.1` para compatibilidade com a validação de domínio do CorsProxy no radar aéreo)*.
5. Credenciais padrão de acesso:
   - **Usuário:** `admin`
   - **Senha:** `1234`
