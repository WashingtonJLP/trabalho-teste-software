# Casos de teste — Sistema de estoque

Todos os casos estão **não executados**. Cada caso parte de dados isolados; usar a massa inicial abaixo, salvo indicação contrária. Para entradas parcialmente especificadas, manter os demais campos válidos; usar IDs novos nos cadastros e arquivos temporários nos testes de persistência.

## Massa de dados

Categorias: C01 — Informática; C02 — Periféricos; C03 — Acessórios.

| ID | SKU | Nome | Descrição | categoryId | unitPrice | quantity | minimumQuantity |
|---|---|---|---|---|---:|---:|---:|
| P01 | TEC001 | Teclado | Teclado USB | C01 | 100 | 10 | 3 |
| P02 | MOU001 | Mouse | Mouse óptico | C02 | 50 | 5 | 5 |
| P03 | CAB001 | Cabo USB | Cabo de 1 metro | C02 | 20 | 0 | 2 |

Histórico inicialmente vazio. Os códigos de erro indicam o campo `code` da exceção `BusinessError`.

## ProductService

| ID | Método | Cenário / entrada | Resultado esperado |
|---|---|---|---|
| CT001 | `create` | Produto válido, SKU novo | Cadastrado com ID gerado |
| CT002 | `create` | SKU TEC001 duplicado | DUPLICATE_SKU |
| CT003 | `create` | SKU ` tec001 ` | DUPLICATE_SKU |
| CT004 | `create` | Nome vazio | INVALID_INPUT |
| CT005 | `create` | Categoria inexistente | NOT_FOUND |
| CT006 | `create` | Preço -1 | INVALID_INPUT |
| CT007 | `create` | Preço 0 | Cadastrado |
| CT008 | `create` | Quantidade -1 | INVALID_INPUT |
| CT009 | `create` | Quantidade 1,5 | INVALID_INPUT |
| CT010 | `create` | Quantidade 0 | Cadastrado |
| CT011 | `list` | Massa inicial | Três produtos |
| CT012 | `list` | Repositório vazio | Lista vazia |
| CT013 | `search` | TEC001 | Teclado |
| CT014 | `search` | tecla | Teclado |
| CT015 | `search` | ` MOUSE ` | Mouse |
| CT016 | `search` | Termo inexistente | Lista vazia |
| CT017 | `search` | Termo vazio | INVALID_INPUT |
| CT018 | `update` | P01, preço 120 | Preço atualizado |
| CT019 | `update` | ID inexistente | NOT_FOUND |
| CT020 | `update` | P01, SKU MOU001 | DUPLICATE_SKU |
| CT021 | `update` | P01, manter SKU | Atualização permitida |
| CT022 | `update` | Categoria inexistente | NOT_FOUND |
| CT023 | `update` | Preço -10 | INVALID_INPUT |
| CT024 | `update` | P01, quantity 20 (entrada fora do tipo ProductUpdate) | Saldo permanece 10 |
| CT025 | `delete` | P03 sem saldo nem histórico | Excluído |
| CT026 | `delete` | P01 com saldo positivo | PRODUCT_IN_USE |
| CT027 | `delete` | P03 após entrada e saída de 1 | PRODUCT_IN_USE |
| CT028 | `delete` | ID inexistente | NOT_FOUND |

## CategoryService

| ID | Método | Cenário / entrada | Resultado esperado |
|---|---|---|---|
| CT029 | `create` | Eletrônicos | Cadastrada |
| CT030 | `create` | Informática | DUPLICATE_CATEGORY |
| CT031 | `create` | ` informática ` | DUPLICATE_CATEGORY |
| CT032 | `create` | Nome vazio | INVALID_INPUT |
| CT033 | `create` | ` Eletrônicos ` | Nome sem espaços externos |
| CT034 | `list` | Massa inicial | Três categorias |
| CT035 | `list` | Repositório vazio | Lista vazia |
| CT036 | `search` | C01 | Informática |
| CT037 | `search` | perif | Periféricos |
| CT038 | `search` | Termo inexistente | Lista vazia |
| CT039 | `search` | Termo vazio | INVALID_INPUT |
| CT040 | `update` | C03 para Eletrônicos | Atualizada |
| CT041 | `update` | C03 para Informática | DUPLICATE_CATEGORY |
| CT042 | `update` | C03 mantendo nome | Permitido |
| CT043 | `update` | ID inexistente | NOT_FOUND |
| CT044 | `update` | Nome vazio | INVALID_INPUT |
| CT045 | `delete` | C03 sem produtos | Excluída |
| CT046 | `delete` | C01 vinculada a produto | CATEGORY_IN_USE |
| CT047 | `delete` | ID inexistente | NOT_FOUND |

## InventoryService

| ID | Método | Cenário / entrada | Resultado esperado |
|---|---|---|---|
| CT048 | `receive` | P01, 5 | Saldo 15 |
| CT049 | `receive` | P03, 1 | Saldo 1 |
| CT050 | `receive` | P01, 0 | INVALID_INPUT |
| CT051 | `receive` | P01, -1 | INVALID_INPUT |
| CT052 | `receive` | P01, 2,5 | INVALID_INPUT |
| CT053 | `receive` | ID inexistente, 1 | NOT_FOUND |
| CT054 | `receive` | P01, Number.MAX_SAFE_INTEGER | INVALID_INPUT |
| CT055 | `withdraw` | P01, 3 | Saldo 7 |
| CT056 | `withdraw` | P01, 10 | Saldo 0 |
| CT057 | `withdraw` | P01, 11 | INSUFFICIENT_STOCK |
| CT058 | `withdraw` | P01, 0 | INVALID_INPUT |
| CT059 | `withdraw` | P01, -1 | INVALID_INPUT |
| CT060 | `withdraw` | P01, 1,5 | INVALID_INPUT |
| CT061 | `withdraw` | P03, 1 | INSUFFICIENT_STOCK |
| CT062 | `withdraw` | ID inexistente, 1 | NOT_FOUND |
| CT063 | `balance` | Sem ID | Três produtos |
| CT064 | `balance` | P01 | Lista com P01 e saldo 10 |
| CT065 | `balance` | ID inexistente | NOT_FOUND |
| CT066 | `history` | Após entrada e saída | Duas movimentações |
| CT067 | `history` | P01 após movimentar P01 e P02 | Somente movimentações de P01 |
| CT068 | `history` | Histórico vazio | Lista vazia |
| CT069 | `history` | ID inexistente | NOT_FOUND |
| CT070 | `receive` | P01, 1, relógio fixo | Movimentação com productId P01, tipo entrada, quantidade 1 e data ISO do relógio |
| CT071 | `withdraw` | P01, 11 | INSUFFICIENT_STOCK; saldo e histórico inalterados |

## ReportService

| ID | Método | Cenário / entrada | Resultado esperado |
|---|---|---|---|
| CT072 | `lowStock` | Saldo inferior ao mínimo | Produto incluído |
| CT073 | `lowStock` | Saldo igual ao mínimo | Produto incluído |
| CT074 | `lowStock` | Saldo superior ao mínimo | Produto excluído do relatório |
| CT075 | `lowStock` | Massa inicial | Mouse e Cabo USB |
| CT076 | `outOfStock` | Massa inicial | Cabo USB |
| CT077 | `outOfStock` | Todos com saldo positivo | Lista vazia |
| CT078 | `totalValue` | Massa inicial | 1250 |
| CT079 | `totalValue` | Estoque vazio | 0 |
| CT080 | `totalUnits` | Massa inicial | 15n |
| CT081 | `totalUnits` | Estoque vazio | 0n |
| CT082 | `totalUnits` | Dois produtos com Number.MAX_SAFE_INTEGER unidades cada | 18014398509481982n |

## Validadores

| ID | Método | Cenário / entrada | Resultado esperado |
|---|---|---|---|
| CT083 | `requiredText` | Teclado | Teclado |
| CT084 | `requiredText` | ` Teclado ` | Teclado |
| CT085 | `requiredText` | String vazia | INVALID_INPUT |
| CT086 | `requiredText` | Somente espaços | INVALID_INPUT |
| CT087 | `normalizeText` | ` INFORMÁTICA ` | informática |
| CT088 | `isValidPrice` | 100,50 | true |
| CT089 | `isValidPrice` | 0 | true |
| CT090 | `isValidPrice` | -0,01 | false |
| CT091 | `isValidPrice` | NaN | false |
| CT092 | `isValidPrice` | Infinity | false |
| CT093 | `isValidPrice` | String "100" | false |
| CT094 | `isValidQuantity` | 0 | true |
| CT095 | `isValidQuantity` | 1 | true |
| CT096 | `isValidQuantity` | -1 | false |
| CT097 | `isValidQuantity` | 1,5 | false |
| CT098 | `isValidQuantity` | Number.MAX_SAFE_INTEGER | true |
| CT099 | `isValidQuantity` | Number.MAX_SAFE_INTEGER + 1 | false |
| CT100 | `isValidQuantity` | String "10" | false |
| CT101 | `validateQuantity` | 10 | Sem exceção |
| CT102 | `validateQuantity` | -1 | INVALID_INPUT |
| CT103 | `validateMovementQuantity` | 1 | Sem exceção |
| CT104 | `validateMovementQuantity` | 0 | INVALID_INPUT |
| CT105 | `validateMovementQuantity` | -1 | INVALID_INPUT |
| CT106 | `validateMovementQuantity` | 1,5 | INVALID_INPUT |
| CT107 | `validateProduct` | Dados válidos | Produto validado |
| CT108 | `validateProduct` | SKU vazio | INVALID_INPUT |
| CT109 | `validateProduct` | Nome vazio | INVALID_INPUT |
| CT110 | `validateProduct` | categoryId vazio | INVALID_INPUT |
| CT111 | `validateProduct` | unitPrice negativo | INVALID_INPUT |
| CT112 | `validateProduct` | minimumQuantity negativa | INVALID_INPUT |
| CT113 | `validateProduct` | Descrição vazia | Produto validado |

## JsonRepository

| ID | Método | Cenário / entrada | Resultado esperado |
|---|---|---|---|
| CT114 | `read` | Arquivo inexistente | Cria arquivo com arrays vazios |
| CT115 | `read` | JSON válido | Dados recuperados |
| CT116 | `read` | Sintaxe JSON inválida | CORRUPTED_DATA |
| CT117 | `read` | Estrutura JSON inválida | CORRUPTED_DATA |
| CT118 | `update` | Inserir categoria válida | Dados persistidos |
| CT119 | `update` | Inserir dados inconsistentes | INVALID_INPUT |
| CT120 | `update` | Callback lança exceção | Arquivo original inalterado |
| CT121 | `update` | Arquivo .lock já existente | STORAGE_BUSY |
| CT122 | `update` | Alteração válida | Lock removido |
| CT123 | `update` | Callback lança exceção após obter lock | Lock removido |
| CT124 | `read` | Arquivo corrompido | Conteúdo original preservado |
| CT125 | `update / read` | Gravar e abrir nova instância no mesmo caminho | Dados recuperados |

## Integridade dos dados

| ID | Método | Cenário / entrada | Resultado esperado |
|---|---|---|---|
| CT126 | `isInventoryData` | Massa inicial | true |
| CT127 | `isInventoryData` | Três arrays vazios | true |
| CT128 | `isInventoryData` | null | false |
| CT129 | `isInventoryData` | Sem products | false |
| CT130 | `isInventoryData` | Categoria com nome vazio | false |
| CT131 | `isInventoryData` | IDs de categorias duplicados | false |
| CT132 | `isInventoryData` | Nomes de categorias duplicados | false |
| CT133 | `isInventoryData` | IDs de produtos duplicados | false |
| CT134 | `isInventoryData` | SKUs duplicados | false |
| CT135 | `isInventoryData` | Categoria de produto inexistente | false |
| CT136 | `isInventoryData` | Preço negativo | false |
| CT137 | `isInventoryData` | Saldo negativo | false |
| CT138 | `isInventoryData` | Tipo de movimentação inválido | false |
| CT139 | `isInventoryData` | Movimentação de quantidade 0 | false |
| CT140 | `isInventoryData` | Data inválida | false |
| CT141 | `isInventoryData` | Movimentação de produto inexistente | false |
| CT142 | `isInventoryData` | P03 saldo 0 com histórico de uma entrada de 1 | false |
| CT143 | `isInventoryData` | P01 saldo 10 com histórico de entrada 1 e saída 1 | true |

## Interface de terminal e inicialização

| ID | Método | Cenário / entrada | Resultado esperado |
|---|---|---|---|
| CT144 | `main` | Arquivo válido | Menu apresentado |
| CT145 | `runMenu` | Opção inexistente | Mensagem de opção inválida |
| CT146 | `runMenu` | Opção 0 no menu principal | Programa encerrado |
| CT147 | `runMenu` | Opção 0 no submenu | Retorna ao menu principal |
| CT148 | `runMenu` | Preço 10,50 | Interpretado como 10,50 |
| CT149 | `runMenu` | Preço 10.50 | Interpretado como 10,50 |
| CT150 | `runMenu` | Texto em campo numérico | Erro; menu continua |
| CT151 | `runMenu` | Listar produtos sem registros | Mensagem de nenhum registro |
| CT152 | `runMenu` | Atualizar produto deixando campos vazios | Valores mantidos |
| CT153 | `runMenu` | Descrição `-` na atualização | Descrição limpa |
| CT154 | `runMenu` | Operação viola regra de negócio | Erro; sistema continua |
| CT155 | `runMenu` | Fim da entrada (EOF) | Programa encerrado |
| CT156 | `index.ts` | Inicialização direta com JSON corrompido | Mensagem de erro e código de saída 1 |
