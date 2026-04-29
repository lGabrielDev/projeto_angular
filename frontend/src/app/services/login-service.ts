import { Injectable } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';

@Injectable({
   providedIn: 'root',
})
export class LoginService {


   // gerar form
   gerarFormulario(): FormGroup {

      return new FormGroup({
         // No gerarFormulario
         username: new FormControl('', [Validators.required]),
         password: new FormControl('', [Validators.required]),
      });
   }

}
