import { Injectable } from '@angular/core';
import { Orcamento } from '../DTOs/Orcamento';
import { ItemOrcamento } from '../DTOs/ItemOrcamento';

@Injectable({
   providedIn: 'root',
})
export class OrcamentoMapper {

   //converter o JSON do formulario para um objeto 'Orcamento'
   copiarDadosDoFormularioParaOrcamento(dadosFormulario: any, orcamento: Orcamento) {
      //copiando os inputs do cliente
      orcamento.cliente = dadosFormulario.cliente;
      orcamento.numero_orcamento = dadosFormulario.numero_orcamento;
      orcamento.data = dadosFormulario.data;
      orcamento.titulo = dadosFormulario.titulo;

      //copiando os inputs dos itens
      let itensDoFormulario: any[] = dadosFormulario.itens;
      let itensCorretos: ItemOrcamento[] = [];

      itensDoFormulario.map(itemFormularioFaltando1Campo => {
         let itemOrcamento = new ItemOrcamento();
         itemOrcamento.titulo_item = itemFormularioFaltando1Campo.titulo_item || '';
         itemOrcamento.quantidade = itemFormularioFaltando1Campo.quantidade || 0;
         itemOrcamento.valor_unit = itemFormularioFaltando1Campo.valor_unit || 0;

         itensCorretos.push(itemOrcamento);
      });
      orcamento.itens = itensCorretos; //adicionando ou removendo, a quantidade de itens do form e do 'orcamento' vai ser o mesmo. Safe!

      //copiando os inputs de observacao
      orcamento.observacao = dadosFormulario.observacao || '';
      orcamento.desconto = dadosFormulario.desconto || 0;
      orcamento.sinal = dadosFormulario.sinal || 0;
      orcamento.parcelas = dadosFormulario.parcelas || 0;
      orcamento.prazo_entrega = dadosFormulario.prazo_entrega || 0;
   }
}