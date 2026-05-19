# App Sorting

## Estrutura do projeto

- [index.html](index.html) — interface principal.
- [script.js](script.js) — lógica JavaScript (busca e navegação entre itens).
- [styles.css](styles.css) — estilos da aplicação.
- `base.json` — (opcional) arquivo de dados usado pela aplicação.

## Requisitos

- Navegador moderno (Chrome, Edge, Firefox).
- Não há dependências externas; funciona abrindo `index.html` diretamente.

## Como executar

Opções rápidas:

- Abrir diretamente: abra o arquivo [index.html](index.html) no navegador.
-
- Servidor local (recomendado para evitar problemas de CORS):

```bash
# Python 3
python -m http.server 8000
# então abra http://localhost:8000 no navegador
```

## Uso

1. Digite o número do pedido no campo "Pedido".
2. Clique em "Separar" para carregar o pedido.
3. Siga as instruções na tela para separar itens e avançar.
4. Quando todos os itens forem separados, o popup de sucesso será mostrado.

## Desenvolvimento

- As principais interações estão em [script.js](script.js).
- Estilos e layout em [styles.css](styles.css).
- Ajuste textos e labels em [index.html](index.html) conforme necessário.

## Contribuição

Pull requests são bem-vindos. Abra uma issue para discutir mudanças maiores.

![alt text](image.png)
