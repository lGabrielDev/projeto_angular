package br.com.lgabrieldev.backend_fullstack.auth.DTOs;

import br.com.lgabrieldev.backend_fullstack.auth.models.usuario.enums.Cargo;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class UsuarioAdminCadastradoComSucessoDto {
   
   //attributes
   private String username;
   private Cargo cargo;
   private String nomeEmpresa;
   private String mensagemSucesso;
}