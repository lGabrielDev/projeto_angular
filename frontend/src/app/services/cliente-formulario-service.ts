import { Injectable } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { disabled } from '@angular/forms/signals';

@Injectable({
   providedIn: 'root',
})
export class ClienteFormularioService {


   gerarFormulario(): FormGroup {

      let formGroupInsano: FormGroup = new FormGroup({
         // Campos principais com proteção contra null
         nome: new FormControl('', { validators: [Validators.required, Validators.maxLength(25)], nonNullable: true }),
         sobrenome: new FormControl('', { validators: [Validators.maxLength(40)], nonNullable: true }),
         email: new FormControl('', { validators: [Validators.email, Validators.maxLength(37)], nonNullable: true }),
         telefone: new FormControl('', { nonNullable: true }),

         // Campos de endereço
         cep: new FormControl('', { nonNullable: true }),

         // Para campos desabilitados com nonNullable, a sintaxe correta é passar o valor inicial e o estado
         rua: new FormControl({ value: '', disabled: true }, { nonNullable: true }),
         bairro: new FormControl({ value: '', disabled: true }, { nonNullable: true }),
         cidade: new FormControl({ value: '', disabled: true }, { nonNullable: true }),
         uf: new FormControl({ value: '', disabled: true }, { nonNullable: true }),
         numero_casa: new FormControl({ value: '', disabled: true }, { nonNullable: true })
      });

      return formGroupInsano;
   }


   gerarFormControlPesquisaPorNome() {
      let formControlPesquisaPorNome: FormControl = new FormControl('');
      return formControlPesquisaPorNome;
   }


   gerarFormControlFiltroGeral() {
      let formControlFiltroGeral: FormControl = new FormControl('');
      formControlFiltroGeral.setValue('todos');
      return formControlFiltroGeral;
   }


   // -------------------- auxiliares --------------------
   pegarDadosDoClienteSelecionadoEInputarNoFormulario(cliente: ClienteDto | null, formulario: FormGroup): void {

      if (!cliente) return;

      // 1. Injeta os dados básicos
      formulario.patchValue({
         nome: cliente.nome,
         sobrenome: cliente.sobrenome,
         email: cliente.email,
         telefone: cliente.telefone,
         cep: cliente.enderecoCompleto?.cep,
         rua: cliente.enderecoCompleto?.rua,
         bairro: cliente.enderecoCompleto?.bairro,
         cidade: cliente.enderecoCompleto?.cidade,
         uf: cliente.enderecoCompleto?.uf,
         numero_casa: cliente.enderecoCompleto?.numero_casa
      });
   }



   // -------------------- reset --------------------
   zerarCamposEndereco(formulario: FormGroup): void {
      formulario.patchValue({
         rua: '',
         bairro: '',
         cidade: '',
         uf: ''
      });
   }


   resetarCampoNumero(formularioInsano: FormGroup): void {
      const campoNumero = formularioInsano.get('numero_casa');
      campoNumero?.setValue('');
      campoNumero?.disable();
      campoNumero?.clearValidators();
      campoNumero?.updateValueAndValidity();
   }

   habilitarCampoNumero(formularioInsano: FormGroup) {
      let campoNumero = formularioInsano.get('numero_casa');

      campoNumero?.enable();
      campoNumero?.setValidators([Validators.required, Validators.maxLength(50)]);
      campoNumero?.updateValueAndValidity(); // Garante que o Angular perceba a mudança
      campoNumero?.markAsTouched();
   }

   resetarFiltroNome(formControlPesquisaPorNome: FormControl): void {
      formControlPesquisaPorNome.setValue('', { emitEvent: false });
   }

   resetarFiltroGeral(formControlFiltroGeral: FormControl): void {
      formControlFiltroGeral.setValue('todos', { emitEvent: false });
   }



   limparFormulario(formulario: FormGroup) {
      formulario.reset();
      this.resetarCampoNumero(formulario);

      formulario.markAsUntouched();
      formulario.markAsPristine();
   }


}
