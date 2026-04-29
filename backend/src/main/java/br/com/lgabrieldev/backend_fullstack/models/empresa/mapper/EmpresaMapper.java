package br.com.lgabrieldev.backend_fullstack.models.empresa.mapper;

import br.com.lgabrieldev.backend_fullstack.models.empresa.Empresa;
import br.com.lgabrieldev.backend_fullstack.models.empresa.DTOs.EmpresaDto;

public class EmpresaMapper {

   public static EmpresaDto toDto(Empresa empresa) {
      return new EmpresaDto(
            empresa.getId(),
            empresa.getNome()
      );
   }
}