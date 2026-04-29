package br.com.lgabrieldev.backend_fullstack.models.cliente.DTOs;

import java.util.ArrayList;
import java.util.List;
import br.com.lgabrieldev.backend_fullstack.models.endereco.DTOs.EnderecoFullDto;
import br.com.lgabrieldev.backend_fullstack.models.orcamento.DTOs.OrcamentoFullDto;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class ClienteFullDto {

   // attributes
   private Long id;
   private Long numeroCliente; //id secundario por empresa
   private String nome;
   private String sobrenome;
   private String email;
   private String telefone;
   private Boolean pendente;
   private EnderecoFullDto enderecoCompleto;
   private List<OrcamentoFullDto> orcamentos = new ArrayList<>();

}
