package br.com.lgabrieldev.backend_fullstack.models.orcamento.enums;

import java.util.Arrays;

import br.com.lgabrieldev.backend_fullstack.errors.genericos.CampoNullException;

public enum TipoServico {
   MOVEL_PLANEJADO("Móvel Planejado"),
   PINTURA("Pintura"),
   FORMICA("Aplicação de fórmica"),
   REGULAGEM("Regulagem");

   private String tipo;

   private TipoServico(String tipo) {
      this.tipo = tipo;
   }

   // getters
   public String getTipo() {
      return tipo;
   }

   public static TipoServico transormarStringEmTipoServico(String value) {
      if (value == null || value.isBlank()) {
         throw new CampoNullException("O tipo de serviço não pode estar vazio.");
      }

      try {
         return TipoServico.valueOf(value.trim().toUpperCase());
      } catch (IllegalArgumentException e) {
         // Aqui você personaliza a mensagem!
         throw new CampoNullException("Tipo de serviço '" + value + "' é inválido. " +
               "Valores aceitos: " + Arrays.toString(TipoServico.values()));
      }
   }
}