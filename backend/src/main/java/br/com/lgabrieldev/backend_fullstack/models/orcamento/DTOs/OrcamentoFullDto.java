package br.com.lgabrieldev.backend_fullstack.models.orcamento.DTOs;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import br.com.lgabrieldev.backend_fullstack.models.item.DTOs.ItemFullDto;
import br.com.lgabrieldev.backend_fullstack.models.orcamento.enums.MotivoCancelamento;
import br.com.lgabrieldev.backend_fullstack.models.orcamento.enums.TipoServico;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class OrcamentoFullDto {

   // attributes
   private Long id;
   private Long numeroOrcamento;
   private String titulo;
   private LocalDate data;
   private LocalDate dataAprovacao;
   private BigDecimal desconto;
   private String observacao;
   private BigDecimal sinal;
   private Integer parcelas;
   private BigDecimal valorParcela;
   private Integer prazo_entrega;
   private List<ItemFullDto> itens = new ArrayList<>();
   private Long clienteId;
   private String nomeCliente;
   private Integer quantidadeItens;
   private BigDecimal subtotal;
   private BigDecimal total;
   private String status;
   private MotivoCancelamento motivoCancelamento;
   private TipoServico tipoServico;


   //getters
   public String getMotivoCancelamento() {
      return this.motivoCancelamento != null ? this.motivoCancelamento.name() : null;
   }

   public String getMotivoCancelamentoStringBonitinha() {
      return this.motivoCancelamento != null ? this.motivoCancelamento.getMotivo() : null;
   }
   
   public String getTipoServicoEnumCru() {
      return this.tipoServico != null ? this.tipoServico.name() : null;
   }
  
   public String getTipoServicoStringBonitinha() {
         return this.tipoServico != null ? this.tipoServico.getTipo() : null;
   }

   

}
