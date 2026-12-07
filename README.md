# Detran Car Purchase — ChainTech Academy (ServiceNow)

Aplicação escopada (`x_1385592_detran_0`) que automatiza a compra de um veículo
entre cidadãos, com aprovação do proprietário e do gerente estadual do Detran-SP (fictício).

## Fluxo da história

1. O **comprador** envia uma oferta pelo Service Portal (Record Producer).
2. O **proprietário** do veículo aceita ou rejeita.
3. O **gerente da região (por UF)** aprova ou rejeita.
4. Aprovação do gerente fecha a task como **Closed Complete**.
   Rejeição do dono, ou do gerente, ou ausência de gerente para a UF fecha como **Closed Incomplete**.

## Arquitetura

| Camada | Componente |
|---|---|
| Portal | Record Producer *Car Purchase Offer* (nome do carro, chassi, oferta) |
| Cliente | 4 Catalog Client Scripts: busca do carro por GlideAjax (nome e chassi), validação do valor (onChange e onSubmit) |
| Servidor | Script Include `CarApiService` (regras, validação, REST) e `CarApiAjax` (GlideAjax, ACL `snc_internal`) |
| Integração | REST Message **Detran Car API** / método **Get Car** (Basic Auth, perfil *Detran Integration*) |
| Dados | Tabela `x_1385592_detran_0_car_purchase_offer`, estende `task` (prefixo CPO) |
| Segurança | ACLs de registro: leitura (dono, comprador, gerente) e escrita (dono), UI Policies para campos bancários |
| Processo | Flow **Detran Car Purchase - Offer Approval**, Decision Table **Detran State Manager** (UF para gerente) e Action **Get State Manager** |

### Decisões de projeto

- **Validação em duas camadas**: o cliente avisa cedo, o servidor (Record Producer e Script Include) é a autoridade e aborta a criação se algo estiver inválido.
- **Proteção contra injeção na query**: nome do carro e chassi são validados por regex antes de entrar no `sysparm_query`.
- **Sem auto-oferta**: o comprador não pode ofertar por um veículo de que é o proprietário.
- **Sem duplicidade**: não permite duas ofertas ativas do mesmo comprador para o mesmo chassi.
- **Valor da oferta**: variável String com `parseMoney` (aceita `150000,50`, `150.000,50` e `R$ 150.000,50`); o campo da tabela é Currency (BRL).
- **Gerente por Decision Table**: a UF do veículo gera o gerente da região (Norte, Nordeste, Centro-Oeste, Sudeste e Sul).

## Estrutura do repositório

```
update-set/   Update set exportado (importar na instância destino)
src/          Código-fonte legível dos componentes (referência)
docs/         Roteiro de testes
```

## Como instalar

1. **Moeda BRL**: ative a moeda BRL em `fx_currency` (é dado da instância, não vai no update set).
2. **Importe** `update-set/detran-car-purchase-v1.0.xml` em *System Update Sets > Retrieved Update Sets*, faça **Preview** e **Commit**.
3. **Credencial da integração (obrigatório)**: a senha do usuário `detran.integration` **não está no repositório**.
   Abra o REST Message *Detran Car API*, em *Authentication* crie o perfil **Detran Integration** (Basic Auth) com o usuário e a senha do guia do desafio e selecione-o.
4. **Ative o Flow** *Detran Car Purchase - Offer Approval* (se não estiver ativo).
5. **Permissões entre escopos**: o app usa `sys_user` (leitura) e `sys_decision_multi_result` (leitura), além das APIs do REST (já incluídas no update set como *Cross scope privileges*).

## Personas para teste (Impersonate)

| Papel | Usuário |
|---|---|
| Comprador | Beth Anglin |
| Proprietários | Abel Tuter, Beth Anglin, Bow Ruggeri, Chuck Tomasi, David Loo, Fred Luddy, Kevin Edd, Simone Lundie, Zane Sulikowski |
| Gerentes | Norte: Abraham Lincoln, Nordeste: Charles Beckley, Centro-Oeste: George Washington, Sudeste: Taylor Vreeland, Sul: Megan Burke |

Roteiro completo em [`docs/testes.md`](docs/testes.md).

## Resultados de teste validados

| Cenário | Resultado |
|---|---|
| Dono aceita e gerente aprova | Closed Complete |
| Dono rejeita | Closed Incomplete |
| Dono aceita e gerente rejeita | Closed Incomplete |
| UF sem gerente | Closed Incomplete |
| Oferta de dono para o próprio carro | Bloqueada |
| Oferta duplicada para o mesmo chassi | Bloqueada |

## Limitações conhecidas

- A Action *Get State Manager* extrai o nome do gerente do texto do resultado da Decision Table (`Gerente Responsável: <nome>`). Depende desse formato e de nomes de usuário únicos.
- Work notes do Flow não são visíveis para quem não é admin (não há ACL específica de leitura do journal).
- Não implementados (itens opcionais da história): contraproposta e e-mails de notificação.

## Segurança

- Nenhuma senha, token ou credencial está no repositório.
- O perfil Basic Auth foi retirado do update set de propósito.
