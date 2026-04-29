export class ItemOrcamento implements ItemOrcamentoDto{
   //attributes
   titulo_item = "";
   quantidade = 0;
   valor_unit = 0;

   getSubtotal(){
      return this.quantidade * this.valor_unit;
   }
}