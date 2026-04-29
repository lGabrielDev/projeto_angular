import { Injectable } from '@angular/core';
import { FormArray, FormGroup, Validators } from '@angular/forms';

@Injectable({
   providedIn: 'root',
})
export class AtualizarValidators {

   atualizarValidatorsGeral(formularioInsano: FormGroup, subtotal: number, total: number) {
      this.atualizarValidatorsDesconto(formularioInsano, subtotal);
      this.atualizarValidatorsPagamento(formularioInsano, total); // Unificamos Sinal e Parcelas
      this.atualizarValidatorsPrazoEntrega(formularioInsano);
   }

   atualizarValidatorsDesconto(formularioInsano: FormGroup, subtotal: number) {
      const campo = formularioInsano.get('desconto');
      const valorAtual = campo?.value || 0;

      // Se o valor for maior que 0, ele deve seguir as regras
      if (valorAtual > 0) {
         campo?.setValidators([Validators.required, Validators.min(1)]);

         if (valorAtual > subtotal) {
            campo?.setErrors({ descontoUltrapassado: true });
         }
      } else {
         // Se for 0 ou vazio, limpa tudo (não é obrigatório)
         campo?.clearValidators();
         campo?.setErrors(null);
      }
      campo?.updateValueAndValidity({ emitEvent: false });
   }

   // Lógica de dependência: se preencheu sinal, exige parcela e vice-versa
   atualizarValidatorsPagamento(formularioInsano: FormGroup, total: number) {
      const campoSinal = formularioInsano.get('sinal');
      const campoParcelas = formularioInsano.get('parcelas');

      const valorSinal = campoSinal?.value || 0; // Garantimos que seja número
      const valorParcelas = campoParcelas?.value || 0;

      // 1. Limpamos validadores e erros específicos de 'required' e 'sinalUltrapassado'
      // mas mantemos o fluxo de validação limpo para reavaliar
      campoSinal?.setErrors(null);
      campoParcelas?.setErrors(null);

      // 2. VALIDAÇÃO MESTRE: Sinal nunca pode ser maior que o total
      // Essa regra roda independente de ter parcelas ou não
      if (valorSinal > total) {
         campoSinal?.setErrors({ sinalUltrapassado: true });
      }

      // 3. REGRA: Se preencheu SINAL, as PARCELAS tornam-se obrigatórias
      if (valorSinal > 0) {
         campoParcelas?.setValidators([Validators.required, Validators.min(1), Validators.max(12)]);

         if (valorParcelas < 1) {
            campoParcelas?.setErrors({ required: true });
         }
      }

      // 4. REGRA: Se preencheu PARCELAS, valida o range
      if (valorParcelas > 0) {
         campoParcelas?.setValidators([Validators.required, Validators.min(1), Validators.max(12)]);
      }

      // 5. Se ambos estiverem zerados, removemos as obrigatoriedades
      if (valorSinal === 0 && valorParcelas === 0) {
         campoSinal?.clearValidators();
         campoParcelas?.clearValidators();
      }

      campoSinal?.updateValueAndValidity({ emitEvent: false });
      campoParcelas?.updateValueAndValidity({ emitEvent: false });
   }


   atualizarValidatorsPrazoEntrega(formularioInsano: FormGroup) {
      const campo = formularioInsano.get('prazo_entrega');
      const valorAtual = campo?.value || 0;

      if (valorAtual > 0) {
         campo?.setValidators([Validators.required, Validators.min(1)]);
      } else {
         campo?.clearValidators();
         campo?.setErrors(null);
      }
      campo?.updateValueAndValidity({ emitEvent: false });
   }
}