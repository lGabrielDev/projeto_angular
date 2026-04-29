package br.com.lgabrieldev.backend_fullstack.models.orcamento.DTOs;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import br.com.lgabrieldev.backend_fullstack.models.item.DTOs.ItemFrontEndDto;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class OrcamentoFrontEndDto {
   // attributes
   // private Integer numero_orcamento;
   private Long cliente;
   private String titulo;
   // @JsonFormat(pattern = "yyyy-MM-dd")
   // private LocalDate data;
   private List<ItemFrontEndDto> itens;

   private BigDecimal desconto;
   private String observacao;
   private BigDecimal sinal;
   private Integer parcelas;
   private Integer prazo_entrega;
   private String tipoServico;

   // constructors
   public BigDecimal getSubtotal() {

      if (itens == null || itens.isEmpty()) {
         return BigDecimal.ZERO;
      }
      return itens.stream()
            .filter(i -> i != null && i.getSubtotal() != null)
            .map(ItemFrontEndDto::getSubtotal)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
   }

   public BigDecimal getTotal() {

      BigDecimal desc = (desconto != null) ? desconto : BigDecimal.ZERO;
      BigDecimal total = getSubtotal().subtract(desc);
      return total.max(BigDecimal.ZERO);
   }

   public BigDecimal getTotalMenosSinal() {

      BigDecimal valorSinal = (sinal != null) ? sinal : BigDecimal.ZERO;
      BigDecimal total = getTotal().subtract(valorSinal);
      return total.max(BigDecimal.ZERO);
   }

   public BigDecimal getValorParcela() {

      if (parcelas == null || parcelas <= 0) {
         return BigDecimal.ZERO;
      }
      return getTotalMenosSinal()
            .divide(BigDecimal.valueOf(parcelas), 2, RoundingMode.HALF_UP);
   }

   public BigDecimal getDesconto() {
      return (desconto != null) ? desconto : BigDecimal.ZERO;
   }

   public BigDecimal getSinal() {
      return (sinal != null) ? sinal : BigDecimal.ZERO;
   }

   public Integer getParcelas() {
      return (this.parcelas == null) ? 0 : this.parcelas;
   }

   public Integer getQuantidadeItens() {
      return (itens != null) ? itens.size() : 0;
   }
   // toString()

}
