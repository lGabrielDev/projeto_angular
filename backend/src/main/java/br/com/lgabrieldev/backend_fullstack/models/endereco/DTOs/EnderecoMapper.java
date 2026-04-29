package br.com.lgabrieldev.backend_fullstack.models.endereco.DTOs;

import br.com.lgabrieldev.backend_fullstack.models.endereco.Endereco;

public class EnderecoMapper {

    public static EnderecoFullDto toFullDto(Endereco endereco) {
        if (endereco == null) return null;

        EnderecoFullDto dto = new EnderecoFullDto();
        dto.setId(endereco.getId());
        dto.setCep(endereco.getCep());
        dto.setRua(endereco.getRua());
        dto.setBairro(endereco.getBairro());
        dto.setCidade(endereco.getCidade());
        dto.setUf(endereco.getUf());
        dto.setNumero_casa(endereco.getNumero_casa());

        // Mapeia apenas o ID para evitar o loop
        if (endereco.getCliente() != null) {
            dto.setClienteId(endereco.getCliente().getId());
        }

        return dto;
    }
}