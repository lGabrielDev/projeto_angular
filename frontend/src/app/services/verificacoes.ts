import { Injectable } from '@angular/core';
import { AbstractControl, FormControl, FormGroup } from '@angular/forms';
import { Orcamento } from '../DTOs/Orcamento';
import { FormularioService } from './formulario-service';

@Injectable({
   providedIn: 'root',
})
export class Verificacoes {

   //dependencies
   formularioService: FormularioService;

   //constructor
   constructor(formularioService: FormularioService) {
      this.formularioService = formularioService;
   }


   //maximo de itens permitidos sao 6
   limiteDe6ItensJaFoiAtingido(quantidadeItens: number): boolean {
      return quantidadeItens == 6;
   }

   // limitar a quantidade de caracteres no 'quantidade' em 2
   limiteDeCharacteresDigitado(valor: string, quantidadeCharacteres: number): boolean {
      return valor.length > quantidadeCharacteres;
   }

   // limitar a quantidade de rows de um textarea
   limiteDeRowsAtingido(textArea: string, limiteDeRows: number): boolean {
      let totalQuebrasLinha = textArea.match(/\n/g)?.length ?? 0;
      return totalQuebrasLinha >= (limiteDeRows - 1);

   }



}
