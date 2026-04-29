package br.com.lgabrieldev.backend_fullstack.models.pedido.DTOs;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

import br.com.lgabrieldev.backend_fullstack.models.orcamento.DTOs.OrcamentoMapper;
import br.com.lgabrieldev.backend_fullstack.models.pedido.Pedido;
import br.com.lgabrieldev.backend_fullstack.models.pedido.enums.EtapaPedido;

public class PedidoMapper {

   public static PedidoFullDto toFullDto(Pedido pedido) {
   if (pedido == null) return null;

   PedidoFullDto dto = new PedidoFullDto();

   // 1. pegamos os dados basicos
   dto.setId(pedido.getId());
   dto.setNumeroPedido(pedido.getNumeroPedido());
   dto.setCreatedAt(pedido.getCreatedAt());
   dto.setDataEntrega(pedido.getDataEntrega());
   dto.setEtapa(pedido.getEtapa());

   if (pedido.getOrcamento() != null) {

      // 2. copiamos o orcamento
      dto.setOrcamento(
         OrcamentoMapper.toFullDto(pedido.getOrcamento())
      );

      // 3. Copiamos os dados 
      if (pedido.getOrcamento().getPrazoEntrega() != null
            && pedido.getCreatedAt() != null) {

         LocalDate dataCriacao = pedido.getCreatedAt();

         LocalDate dataPrevista = dataCriacao.plusDays(
               pedido.getOrcamento().getPrazoEntrega()
         );

         dto.setDataPrevistaEntrega(dataPrevista);

         // 🔥 SEMPRE calcula diferença até hoje
         long diasRestantes = ChronoUnit.DAYS.between(
               LocalDate.now(),
               dataPrevista
         );

         dto.setDiasRestantes(diasRestantes);
         dto.setAtrasado(diasRestantes < 0);

         // 🔥 se já entregou, calcula diferença real
         if (pedido.getEtapa() == EtapaPedido.ENTREGUE
               && pedido.getDataEntrega() != null) {

            long diferencaEntrega = ChronoUnit.DAYS.between(
                  dataPrevista,
                  pedido.getDataEntrega()
            );

            dto.setDiasDiferencaEntrega(diferencaEntrega);
         } else {
            dto.setDiasDiferencaEntrega(null);
         }
      }
   }

   return dto;
}
}