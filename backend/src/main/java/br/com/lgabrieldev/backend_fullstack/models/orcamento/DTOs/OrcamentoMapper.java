package br.com.lgabrieldev.backend_fullstack.models.orcamento.DTOs;

import br.com.lgabrieldev.backend_fullstack.models.item.DTOs.ItemFullDto;
import br.com.lgabrieldev.backend_fullstack.models.item.DTOs.ItemMapper;
import br.com.lgabrieldev.backend_fullstack.models.orcamento.Orcamento;

import java.util.ArrayList;
import java.util.List;

public class OrcamentoMapper {

   public static OrcamentoFullDto toFullDto(Orcamento orcamento) {
      if (orcamento == null)
         return null;

      OrcamentoFullDto dto = new OrcamentoFullDto();

      // Mapeando campos básicos
      dto.setId(orcamento.getId());
      dto.setNumeroOrcamento(orcamento.getNumeroOrcamento());
      dto.setTitulo(orcamento.getTitulo());
      dto.setData(orcamento.getData());
      dto.setDataAprovacao(orcamento.getDataAprovacao());
      dto.setDesconto(orcamento.getDesconto());
      dto.setSinal(orcamento.getSinal());
      dto.setParcelas(orcamento.getParcelas());
      dto.setValorParcela(orcamento.getValorParcela());
      dto.setPrazo_entrega(orcamento.getPrazoEntrega());
      dto.setObservacao(orcamento.getObservacao());
      dto.setStatus(orcamento.getStatus());
      //enums
      dto.setMotivoCancelamento(orcamento.getMotivoCancelamento());
      dto.setTipoServico(orcamento.getTipoServico());
      //calculos
      dto.setQuantidadeItens(orcamento.getQuantidadeItens());
      dto.setSubtotal(orcamento.getSubtotal());
      dto.setTotal(orcamento.getTotal());


      // Mapeando o ID do cliente (evita trazer o objeto Cliente inteiro)
      if (orcamento.getCliente() != null) {
         dto.setClienteId(orcamento.getCliente().getId());
         dto.setNomeCliente(orcamento.getCliente().getNome());
      }

      // Mapeando a lista de itens usando o ItemMapper
      if (orcamento.getItens() != null) {
         List<ItemFullDto> itensDto = new ArrayList<>();
         orcamento.getItens().forEach(itemDoBanco -> {
            itensDto.add(ItemMapper.toFullDto(itemDoBanco));
         });
         dto.setItens(itensDto);
      }

      return dto;
   }
}
