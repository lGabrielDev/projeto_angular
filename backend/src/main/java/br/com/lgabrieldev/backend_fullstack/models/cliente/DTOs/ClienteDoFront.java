package br.com.lgabrieldev.backend_fullstack.models.cliente.DTOs;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor

public class ClienteDoFront {
   
   //attributes

   private String nome;
   private String sobrenome;
   private String email;
   private String telefone;

   private String cep;
   private String numero_casa;
   private String rua;
   private String bairro;
   private String cidade;
   private String uf;


}
