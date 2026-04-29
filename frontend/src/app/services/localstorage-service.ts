import { Injectable } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { Orcamento } from '../DTOs/Orcamento';

@Injectable({
   providedIn: 'root',
})
export class LocalstorageService {
   //attributes
   nomeVariableLocalStorage: string = "orcamento_completo";

   //methods
   armazenarOrcamentoLocalStorage(formularioInsano: FormGroup): void {
      let formularioAsString = JSON.stringify(formularioInsano.value);
      localStorage.setItem(this.nomeVariableLocalStorage, formularioAsString);
   }

   pegarDadosLocalStorageEArmazenarNoFormulario(formularioCru: FormGroup) {
      let formularioNovoAsString: string | null = localStorage.getItem(this.nomeVariableLocalStorage);

      if (formularioNovoAsString != null) {
         let formularioAsJson: any | null = JSON.parse(formularioNovoAsString);
         //colocamos os dados do formulario antigo nesse atual
         formularioCru.patchValue(formularioAsJson);
      }
   }

   getQuantidadeItensSalvos(): number {
      let formularioNovoAsString: string | null = localStorage.getItem(this.nomeVariableLocalStorage);

      if (formularioNovoAsString != null) {
         let formularioAsJson = JSON.parse(formularioNovoAsString) as Orcamento;

         return formularioAsJson.itens.length;
         //colocamos os dados do formulario antigo nesse atual
      }
      return 0;
   }
}
