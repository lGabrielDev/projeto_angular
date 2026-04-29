package br.com.lgabrieldev.backend_fullstack.models.pedido.enums;

import java.util.Arrays;

import br.com.lgabrieldev.backend_fullstack.errors.genericos.CampoNullException;


public enum EtapaPedido {
    RECEBIDO("Recebido"),
    PRODUCAO("Produção"),
    ENTREGUE("Entregue");


   private String etapa;

   private EtapaPedido(String etapa) {
      this.etapa = etapa;
   }

   // getters
   public String getEtapa() {
      return this.etapa;
   }

   public static EtapaPedido transormarStringEmEtapaEnum(String value) {
      if (value == null || value.isBlank()) {
         throw new CampoNullException("A etapa do pedido nao pode ser vazia");
      }

      try {
         return EtapaPedido.valueOf(value.trim().toUpperCase()); //UPPERCASE
      } catch (IllegalArgumentException e) {
         // Aqui você personaliza a mensagem!
         throw new CampoNullException("Etapa do pedido '" + value + "' é inválido. " +
               "Valores aceitos: " + Arrays.toString(EtapaPedido.values()));
      }
   }
}