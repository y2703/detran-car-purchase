# Roteiro de testes

Todos os testes partem do **Service Portal** impersonando a compradora (Beth Anglin).

## 1. Caminho feliz
1. Impersone **Beth Anglin**, abra o Record Producer e informe nome e chassi de um carro cujo dono não seja ela.
2. Confira que **Car Info** preenche sozinho e envie com uma oferta válida (ex.: `150000,50`).
3. No registro: **UF**, **Assigned to** (dono) e **Purchase Offer** preenchidos, Seller Decision = Pending.
4. Impersone o **dono**, escolha **Seller Decision = Accept** (preencha os dados bancários) e salve.
5. O registro vai para **Work in Progress**, com **State Manager** da região e **Approval = Requested**.
6. Impersone o **gerente**, abra **My Approvals** e clique em **Approve**.
7. Resultado esperado: **Closed Complete**.

## 2. Dono rejeita
Repita 1 a 3. Impersone o dono, **Seller Decision = Rejected**. Esperado: **Closed Incomplete**.

## 3. Gerente rejeita
Repita 1 a 5. Impersone o gerente e clique em **Reject**. Esperado: **Closed Incomplete**.

## 4. Validações
| Teste | Esperado |
|---|---|
| Chassi com menos de 17 caracteres | Aviso no campo, envio bloqueado |
| Carro inexistente | Mensagem de veículo não encontrado, envio bloqueado |
| Oferta vazia, zero ou texto | Aviso no campo, envio bloqueado |
| Comprador é o dono do carro | Bloqueado |
| Segunda oferta ativa para o mesmo chassi | Bloqueado |
| Dono visualiza oferta de outro dono | Sem acesso (ACL) |

## 5. Verificação por Background Script (admin)
Troque `CPO...` pelo número do registro:

```javascript
var gr = new GlideRecord('x_1385592_detran_0_car_purchase_offer');
gr.addQuery('number', 'CPO...');
gr.query();
if (gr.next()) {
    gs.info('State: ' + gr.getDisplayValue('state'));
    gs.info('Seller Decision: ' + gr.getDisplayValue('seller_decision'));
    gs.info('UF: ' + gr.getDisplayValue('uf'));
    gs.info('State Manager: ' + gr.getDisplayValue('state_manager'));
    gs.info('Approval: ' + gr.getDisplayValue('approval'));
}
```
