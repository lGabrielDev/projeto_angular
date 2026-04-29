package br.com.lgabrieldev.backend_fullstack.auth.DTOs;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class UsuarioParaLogarDto {
   
   //attributes
   private String username;
   private String password;
}