package br.com.lgabrieldev.backend_fullstack.models.pedido.DTOs;

import br.com.lgabrieldev.backend_fullstack.models.pedido.enums.EtapaPedido;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor

public class EtapaPedidoDto {

   private EtapaPedido etapa;
}
