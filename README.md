# Gerenciamento de estoque

Sistema de estoque com interface de terminal em português do Brasil. O projeto é o Trabalho Prático 2 da disciplina de Teste e Manutenção de Software da PUC Minas, semestre 2026/2. A primeira etapa entrega o software que servirá de base para os testes automatizados e a análise de cobertura da equipe.

## Tecnologias

- TypeScript em modo estrito.
- Node.js 22.17 ou superior e npm.
- Módulos nativos do Node.js para terminal, identificação e acesso a arquivos.
- JSON para persistência local e Git para controle de versão.

## Instalação e execução

Na raiz do repositório, execute:

```powershell
npm install
npm run dev
```

Para verificar tipos, compilar e executar a versão compilada:

```powershell
npm run typecheck
npm run build
npm start
```

Se a política de execução do PowerShell bloquear o script `npm.ps1`, use `npm.cmd` nos mesmos comandos.

Cadastre uma categoria antes de cadastrar um produto. O terminal mostra os IDs necessários para associar produtos a categorias e registrar movimentações. Use vírgula ou ponto nos preços decimais, sem separador de milhares.

## Funcionalidades

- Cadastro, listagem, busca, atualização e exclusão de produtos e categorias.
- Busca de produtos por SKU exato ou trecho do nome. Busca de categorias por ID ou trecho do nome.
- Registro de entradas e saídas. Consulta de saldo e histórico geral ou por produto.
- Relatórios de estoque baixo, produtos sem estoque, valor total e total de unidades.

## Regras de negócio

- SKUs de produtos e nomes de categorias são únicos, ignorando maiúsculas, minúsculas e espaços nas extremidades. O nome do produto é obrigatório e a categoria deve existir.
- O preço deve ser finito e não negativo. As quantidades devem ser inteiros não negativos dentro do limite seguro do JavaScript. Entradas e saídas exigem quantidade positiva, e uma saída depende de saldo suficiente.
- Após o cadastro inicial, apenas movimentações alteram o saldo. Cada movimentação válida grava a quantidade, o tipo, o ID do produto e a data junto com a atualização do saldo.
- Categorias associadas a produtos e produtos com saldo positivo ou histórico de movimentações têm exclusão bloqueada.
- O estoque é considerado baixo quando o saldo é menor ou igual à quantidade mínima. Produtos zerados também podem aparecer nesse relatório.

## Organização

```text
src/
  cli/           Menus, leitura de entradas e apresentação dos resultados
  errors/        Erros de negócio com códigos estáveis
  models/        Tipos de produtos, categorias e movimentações
  repositories/  Contrato de persistência, validação dos dados e acesso ao JSON
  services/      Operações de produtos, categorias, estoque e relatórios
  validators/    Validação de produtos e quantidades
  index.ts       Ponto de entrada e montagem dos serviços
data/            Arquivos locais gerados em execução
dist/            JavaScript gerado pelo build
```

Os serviços recebem um repositório pelo construtor. O contrato permite fornecer uma implementação em memória em testes futuros. Os serviços de cadastro aceitam um gerador de IDs, e o serviço de estoque aceita um relógio.

## Persistência local

O sistema cria `data/inventory.json` no primeiro uso. A gravação substitui o arquivo completo depois de preparar uma cópia temporária, mantendo o saldo e o histórico juntos. Se o JSON estiver inválido ou inconsistente, o sistema informa o caminho do arquivo e preserva seu conteúdo. Um bloqueio impede gravações simultâneas. Se uma interrupção abrupta deixar `data/inventory.json.lock` para trás, confirme que nenhuma instância está em execução antes de removê-lo.
