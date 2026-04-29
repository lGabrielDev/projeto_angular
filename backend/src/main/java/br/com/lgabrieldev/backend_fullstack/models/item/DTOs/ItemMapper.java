package br.com.lgabrieldev.backend_fullstack.models.item.DTOs;

import br.com.lgabrieldev.backend_fullstack.models.item.Item;

public class ItemMapper {
   


   public static ItemFullDto toFullDto(Item itemBanco) {
        if (itemBanco == null) return null;

        ItemFullDto dto = new ItemFullDto();
        dto.setId(itemBanco.getId());
        dto.setTitulo_item(itemBanco.getTitulo_item());
        dto.setQuantidade(itemBanco.getQuantidade());
        dto.setValor_unit(itemBanco.getValor_unit());
        dto.setSubtotal(itemBanco.getSubtotal()); 
        return dto;
    }
}
