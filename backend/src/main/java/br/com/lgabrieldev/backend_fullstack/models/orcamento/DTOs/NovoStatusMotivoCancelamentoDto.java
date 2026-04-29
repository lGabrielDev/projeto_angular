package br.com.lgabrieldev.backend_fullstack.models.orcamento.DTOs;

import br.com.lgabrieldev.backend_fullstack.models.orcamento.enums.MotivoCancelamento;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class NovoStatusMotivoCancelamentoDto {

   //attributes
   private String novoStatus;
   private MotivoCancelamento motivoCancelamento;
}
