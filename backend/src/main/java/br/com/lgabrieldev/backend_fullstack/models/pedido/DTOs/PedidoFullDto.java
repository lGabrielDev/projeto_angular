package br.com.lgabrieldev.backend_fullstack.models.pedido.DTOs;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import br.com.lgabrieldev.backend_fullstack.models.orcamento.DTOs.OrcamentoFullDto;
import br.com.lgabrieldev.backend_fullstack.models.pedido.enums.EtapaPedido;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class PedidoFullDto {

   // attributes
   private Long id;
   private Long numeroPedido; // id secundario de cada empresa
   private LocalDate createdAt;
   
   private EtapaPedido etapa;
   private OrcamentoFullDto orcamento;

   private LocalDate dataPrevistaEntrega;
   private LocalDate dataEntrega;
   
   private Long diasRestantes;
   private Boolean atrasado;
   private Long diasDiferencaEntrega;

   // getters

   public String getEtapaEnumCru() {
      return this.etapa != null ? this.etapa.name() : null;
   }

   public String getEtapaEnumBonitinha() {
      return this.etapa != null ? this.etapa.getEtapa() : null;
   }

   public String getCreatedAtPadraoBr() {
      if (this.createdAt == null)
         return null;

      DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy");
      return this.createdAt.format(formatter);
   }

}
