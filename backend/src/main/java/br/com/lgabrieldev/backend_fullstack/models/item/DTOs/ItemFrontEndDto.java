package br.com.lgabrieldev.backend_fullstack.models.item.DTOs;

import java.math.BigDecimal;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ItemFrontEndDto {

   //attributes
   private String titulo_item;
   private Integer quantidade;
   private BigDecimal valor_unit;


   //getters
  public BigDecimal getSubtotal() {

         if (quantidade == null || valor_unit == null) {
            return BigDecimal.ZERO;
         }

         return valor_unit.multiply(BigDecimal.valueOf(quantidade));
      }
}
