import { Injectable } from '@angular/core';
import { AbstractControl, FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { Orcamento } from '../DTOs/Orcamento';
import { maxLength } from '@angular/forms/signals';

@Injectable({
   providedIn: 'root',
})
export class FormularioService {



   gerarFormulario(quantidadeDeItens: number): FormGroup {

      let formGroupSemItens: FormGroup = new FormGroup({
         // No FormularioService
         // No gerarFormulario
         cliente: new FormControl('', [Validators.required]),
         titulo: new FormControl('', [Validators.required, Validators.maxLength(65)]),
         tipoServico: new FormControl('', [Validators.required]),
         numero_orcamento: new FormControl(0, [Validators.required]),

         itens: new FormArray(
            [
               //colocamos depois
            ]
         ),
         tem_parcela: new FormControl(false, []),
         tem_prazo_entrega: new FormControl(false, []),
         tem_desconto: new FormControl(false, []),


         desconto: new FormControl(0, []),
         observacao: new FormControl('', [Validators.maxLength(300)]),
         sinal: new FormControl(0, []),
         parcelas: new FormControl(0, []),
         prazo_entrega: new FormControl(0, []),
      });

      //caso nao tenha item - 0 itens
      if (quantidadeDeItens == 0) {
         this.adicionarNovoFormGroupItem(formGroupSemItens);
      }
      else {
         for (let i = 0; i < quantidadeDeItens; i++) {
            this.adicionarNovoFormGroupItem(formGroupSemItens);
         }
      }


      return formGroupSemItens;
   }

   obterItens(formulario: FormGroup): FormArray {
      return formulario.get('itens') as FormArray;
   }

   adicionarNovoFormGroupItem(formulario: FormGroup) {
      let formArray = formulario.get('itens') as FormArray;
      formArray.push(
         new FormGroup({
            titulo_item: new FormControl('', [Validators.required, Validators.maxLength(75)]),
            quantidade: new FormControl(0, [Validators.required, Validators.min(1)]),
            valor_unit: new FormControl(0, [Validators.required, Validators.min(1)])
         })
      );
   }

   removerFormGroupItem(itensDoFormulario: FormArray, index: number) {

      itensDoFormulario.removeAt(index);
   }


   removerCharacteresAmaisDoFormControl(
      formGroupPai: FormGroup,
      itensFormGroups: AbstractControl[],
      formControlNameQueAconteceu: string,
      valorInputado: string,
      quantidadeCharacteresPermitido: number,
      indexDaArray?: number
   ) {
      let formGroupParaAlterar: FormGroup;

      if (indexDaArray != undefined) {
         formGroupParaAlterar = itensFormGroups[indexDaArray] as FormGroup;
      }
      else {
         formGroupParaAlterar = formGroupPai;
      }
      let formControl: FormControl = formGroupParaAlterar.get(formControlNameQueAconteceu) as FormControl; //formControl que vamos alterar
      let valorCortado = valorInputado.slice(0, quantidadeCharacteresPermitido); //a partir do 3 character, cortamos tudo
      formControl.setValue(Number.parseInt(valorCortado));
   }


   // ------------ filtros ------------
   gerarFormControlPesquisaPorTitulo(): FormControl {
      return new FormControl('');
   }

   gerarNovoFormControl(): FormControl {
      return new FormControl('');
   }








}
