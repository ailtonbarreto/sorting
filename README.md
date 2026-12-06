# App Sorting

## Estrutura do projeto

- [index.html](index.html) — interface principal.
- [script.js](script.js) — lógica JavaScript (busca e navegação entre itens).
- [styles.css](styles.css) — estilos da aplicação.
- [base.json](base.json) — URL da API usada para carregar os pedidos.

## Requisitos

- Navegador moderno (Chrome, Edge, Firefox).
- Não há dependências externas.
- A API deve permitir requisições do navegador (CORS).

## Como executar

Inicie um servidor local para que a aplicação possa carregar sua configuração:

```bash
# Python 3
python -m http.server 8000
# então abra http://localhost:8000 no navegador
```

Os pedidos são carregados de `https://api-webstore.onrender.com/picking`, que deve retornar um array JSON com os campos `PEDIDO`, `EMISSAO`, `STATUS`, `SKU`, `QTD` e `LOCALIZACAO`. O campo `DESCRICAO` também pode estar presente. A URL pode ser alterada em [base.json](base.json). Depois que todas as unidades de um pedido forem confirmadas, a aplicação envia um `PATCH` para `/pedido/:pedidoId/separado` na mesma origem da API; o servidor deve disponibilizar essa rota e permitir `PATCH` via CORS.

Na separação, cada registro retornado pela API é tratado separadamente. A pessoa deve confirmar o SKU uma vez por unidade: um registro com `QTD: 4` solicita quatro confirmações. O progresso mostra unidades confirmadas sobre a soma de `QTD` do pedido.

## Uso

1. Digite o número do pedido no campo "Pedido".
2. Clique em "Separar" para carregar o pedido.
3. Siga as instruções na tela para separar itens e avançar.
4. Quando todas as unidades forem separadas e a API confirmar a atualização do status, o popup de sucesso será mostrado. Se a atualização falhar, a aplicação informa o erro e permite tentar novamente.

## Desenvolvimento

- As principais interações estão em [script.js](script.js).
- Estilos e layout em [styles.css](styles.css).
- Ajuste textos e labels em [index.html](index.html) conforme necessário.

## Contribuição

Pull requests são bem-vindos. Abra uma issue para discutir mudanças maiores.

![alt text](image.png)
