package br.com.lgabrieldev.backend_fullstack.models.cliente.DTOs;

import java.util.stream.Collectors;
import br.com.lgabrieldev.backend_fullstack.models.cliente.Cliente;
import br.com.lgabrieldev.backend_fullstack.models.endereco.DTOs.EnderecoMapper;
import br.com.lgabrieldev.backend_fullstack.models.orcamento.DTOs.OrcamentoMapper;

public class ClienteMapper {

    public static ClienteFullDto toFullDto(Cliente cliente) {
        if (cliente == null) return null;

        ClienteFullDto dto = new ClienteFullDto();
        
        // 1. Atributos básicos
        dto.setId(cliente.getId());
        dto.setNome(cliente.getNome());
        dto.setSobrenome(cliente.getSobrenome());
        dto.setEmail(cliente.getEmail());
        dto.setTelefone(cliente.getTelefone());
        dto.setPendente(cliente.getPendente());
        dto.setNumeroCliente(cliente.getNumeroCliente());

        // 2. Mapeia o Endereço usando o EnderecoMapper
        if (cliente.getEnderecoCompleto() != null) {
            dto.setEnderecoCompleto(EnderecoMapper.toFullDto(cliente.getEnderecoCompleto()));
        }

        // 3. Mapeia a lista de Orçamentos usando o OrcamentoMapper
        if (cliente.getOrcamentos() != null) {
            dto.setOrcamentos(
                cliente.getOrcamentos().stream()
                    .map(OrcamentoMapper::toFullDto)
                    .collect(Collectors.toList())
            );
        }

        return dto;
    }
}