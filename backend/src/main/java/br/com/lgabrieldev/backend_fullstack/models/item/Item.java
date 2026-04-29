package br.com.lgabrieldev.backend_fullstack.models.item;

import java.math.BigDecimal;
import br.com.lgabrieldev.backend_fullstack.models.orcamento.Orcamento;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "itens_orcamento")
@Data
@NoArgsConstructor
public class Item {

   // attributes
   @Id
   @GeneratedValue(strategy = GenerationType.IDENTITY)
   private Long id;

   @Column(nullable = false)
   private String titulo_item;

   @Column(nullable = false)
   private Integer quantidade;

   @Column(nullable = false, precision = 10, scale = 2)
   private BigDecimal valor_unit;


   @ManyToOne(fetch = FetchType.LAZY)
   @JoinColumn(name = "orcamento_id") // Nome da coluna FK no banco
    private Orcamento orcamento;

    @Column(precision = 10, scale = 2)
    private BigDecimal subtotal;


   //getters
   public BigDecimal getSubtotal() {

   if (valor_unit == null || quantidade == null) {
      return BigDecimal.ZERO;
   }

   return valor_unit.multiply(BigDecimal.valueOf(quantidade));
}
}
