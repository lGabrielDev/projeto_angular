import { Component, OnInit, signal } from '@angular/core';
import { FormGroup, ɵInternalFormsSharedModule, ReactiveFormsModule } from '@angular/forms';
import { UsuarioController } from '../../services/usuario-controller';
import { RegisterService } from '../../services/register-service';
import { Router, RouterLink } from '@angular/router';


@Component({
   selector: 'app-register-page',
   imports: [ɵInternalFormsSharedModule, ReactiveFormsModule, RouterLink],
   templateUrl: './register-page.html',
   styleUrl: './register-page.css',
})
export class RegisterPage implements OnInit {




   //dependencies
   usuarioController: UsuarioController;
   registerService: RegisterService;
   router: Router;


   //signals
   exibirMensagemCriadoComSucesso = signal<boolean>(false);

   //formulario
   formularioInsano!: FormGroup;


   //constructor
   constructor(usuarioController: UsuarioController,
      registerService: RegisterService,
      router: Router) {

      this.usuarioController = usuarioController;
      this.registerService = registerService;
      this.router = router;
   }

   // =================== lifecycle ===================
   ngOnInit(): void {
      this.formularioInsano = this.registerService.gerarFormulario();
   }



   // =================== backend ===================
   verificarSeUsuarioJaExisteNoBanco() {
      const username = this.formularioInsano.get('username')?.value;

      if (!username) return;

      this.usuarioController.verificarUsuarioExiste(username)
         .subscribe(res => {
            console.log(res.body);

            const usuarioJaExiste = res.body; // ⚠️ importante

            if (usuarioJaExiste) {
               this.formularioInsano.get('username')?.setErrors({
                  usuarioJaExisteError: true
               });
            }
         });
   }


   cadastrarUsuario() {

      this.formularioInsano.markAllAsTouched();


      if (this.formularioInsano.invalid) {
         return;
      }

      // tudo certin no formulario
      const usuario = this.formularioInsano.value;

      // chama backend
      this.usuarioController.criarUsuarioAdmin(usuario)
         .subscribe({
            next: (res) => {
               console.log('Usuário criado com sucesso:', res.body);

               // limpa form depois de criar
               this.formularioInsano.reset();

               this.router.navigate(['/login']);
            },

            error: (err) => {
               console.error('Erro ao criar usuário:', err);
            }
         });
   }
   // ============================== mensagens de erro ==============================
   exibirMensagemErro(nomeCampo: string): boolean {
      let formControl = this.formularioInsano.get(nomeCampo);
      return !!(formControl?.invalid && formControl?.touched);
   }

   getMensagemErro(nomeCampo: string): string {
      let formControl = this.formularioInsano.get(nomeCampo);
      if (formControl?.errors?.['required']) return 'Campo obrigatório';
      if (formControl?.errors?.['usuarioJaExisteError']) return 'Usuario Já existe';
      return '';
   }

}
