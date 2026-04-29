package br.com.lgabrieldev.backend_fullstack.models.endereco.DTOs;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor

public class EnderecoFullDto {
   // attributes
   private Long id;
   private String cep;
   private String rua;
   private String bairro;
   private String cidade;
   private String uf;
   private String numero_casa;
   private Long clienteId;
}
