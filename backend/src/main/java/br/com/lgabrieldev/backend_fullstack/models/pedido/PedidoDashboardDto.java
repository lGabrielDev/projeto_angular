package br.com.lgabrieldev.backend_fullstack.models.pedido;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class PedidoDashboardDto {
   
   //attributes
   private Integer pedidosRecebidos;
   private Integer pedidosProducao;
   private Integer pedidosEntregues;

}
