package br.com.lgabrieldev.backend_fullstack.models.item.DTOs;

import java.math.BigDecimal;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class ItemFullDto {

   // attributes
   private Long id;
   private String titulo_item;
   private Integer quantidade;
   private BigDecimal valor_unit;
   private BigDecimal subtotal;

   //constructors
   

}
