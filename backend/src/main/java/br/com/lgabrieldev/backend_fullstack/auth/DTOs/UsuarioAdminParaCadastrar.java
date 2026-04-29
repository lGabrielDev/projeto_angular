package br.com.lgabrieldev.backend_fullstack.auth.DTOs;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class UsuarioAdminParaCadastrar {
   
   //attributes
   private String username;
   private String password;
   private String nomeEmpresa;
}