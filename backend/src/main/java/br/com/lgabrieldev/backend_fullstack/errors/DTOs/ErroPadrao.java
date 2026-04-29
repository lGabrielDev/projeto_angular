package br.com.lgabrieldev.backend_fullstack.errors.DTOs;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class ErroPadrao {
   
   //attributes
   private Integer status;
   private String errorMessage;
}
