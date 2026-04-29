interface OrcamentoDto {
   //attributes
   cliente: string;
   numero_orcamento: string;
   data: string;
   titulo: string;

   itens: ItemOrcamentoDto[];

   observacao: string;
   desconto: number;
   sinal: number;
   parcelas: number;
   prazo_entrega: number;
}

