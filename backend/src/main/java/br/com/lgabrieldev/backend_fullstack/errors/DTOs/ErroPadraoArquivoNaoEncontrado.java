package br.com.lgabrieldev.backend_fullstack.errors.DTOs;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@AllArgsConstructor
@NoArgsConstructor
@Data

public class ErroPadraoArquivoNaoEncontrado {

   //attributes
   private Integer status;
   private String motivo;
   private String methodAconteceuException;
   private String nomeArquivo;
   private String caminhoDoArquivo;
   private String nomeCaminhoArquivo;
   
}
