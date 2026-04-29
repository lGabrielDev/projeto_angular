import { ItemOrcamento } from "./ItemOrcamento";

export class Orcamento implements OrcamentoDto {
   //attributes
   cliente = '';
   numero_orcamento = '';
   titulo = "";
   data = '';

   itens: ItemOrcamento[] = []

   observacao = "";
   desconto = 0;
   sinal = 0;
   parcelas = 0;
   prazo_entrega = 0;

   getSubtotal(): number {
      if (!this.itens || this.itens.length === 0) return 0;

      return this.itens.reduce((total, item) => {
         return total + (item?.getSubtotal?.() ?? 0);
      }, 0);
   }


   getTotal(): number {
      const subtotal = this.getSubtotal();
      const desconto = Number(this.desconto) || 0;

      return subtotal - desconto;
   }


   getTotalMenosSinal(): number {
      const total = this.getTotal();
      const sinal = Number(this.sinal) || 0;

      return total - sinal;
   }


   getValorParcela(): number {
      const total = this.getTotalMenosSinal();
      const parcelas = Number(this.parcelas) || 1;

      if (parcelas <= 0) return total; // evita divisão por 0

      return total / parcelas;
   }

}