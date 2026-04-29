import { Component, OnInit, signal } from '@angular/core';
import { UsuarioController } from '../../services/usuario-controller';
import { Router, RouterLink } from '@angular/router';
import { FormGroup, ɵInternalFormsSharedModule, ReactiveFormsModule } from '@angular/forms';
import { LoginService } from '../../services/login-service';
import { Subject, takeUntil } from 'rxjs';
import { JwtService } from '../../services/jwt-service';


@Component({
   selector: 'app-login-page',
   imports: [ɵInternalFormsSharedModule, ReactiveFormsModule, RouterLink],
   templateUrl: './login-page.html',
   styleUrl: './login-page.css',
})
export class LoginPage implements OnInit {

   //dependencies
   usuarioController: UsuarioController;
   router: Router;
   loginService: LoginService;
   destruidorSubscribe = new Subject<void>();
   jwtService: JwtService;

   //formulario
   formularioInsano!: FormGroup;

   //signals
   exibirMensagemUsuarioNaoEncontrado = signal<boolean>(false);
   mensagemErroLogin = signal<string>('');
   usuarioLogado = signal<string>('');




   //constructors
   constructor(usuarioController: UsuarioController, router: Router, loginService: LoginService, jwtService: JwtService
) {
      this.usuarioController = usuarioController;
      this.router = router;
      this.loginService = loginService;
      this.jwtService = jwtService;

   }


   //lifecycle
   ngOnInit(): void {
      this.formularioInsano = this.loginService.gerarFormulario();

      this.ligarObservadores();


   }


   // ============================== observadores ==============================
   ligarObservadores(): void {
      this.observarMudancasNoCampoUsername();
      this.observarMudancasNoCampoPassword();
   }


   observarMudancasNoCampoUsername() {
      this.formularioInsano.get('username')?.valueChanges
         .pipe(takeUntil(this.destruidorSubscribe))
         .subscribe(value => {
            this.exibirMensagemUsuarioNaoEncontrado.set(false);

         });
   }


   observarMudancasNoCampoPassword() {
      this.formularioInsano.get('password')?.valueChanges
         .pipe(takeUntil(this.destruidorSubscribe))
         .subscribe(value => {
            this.exibirMensagemUsuarioNaoEncontrado.set(false);

         });
   }




   // ============================== logar ==============================
   logar() {
      this.formularioInsano.markAllAsTouched();

      let username = this.formularioInsano.get('username')?.value;
      let password = this.formularioInsano.get('password')?.value;

      //fomulario preenchido bonitinho
      if (this.formularioInsano.valid) {

         this.usuarioController.login(username, password).subscribe({
            next: (res) => {
               console.log(res);

               //pegamos o token gerado
               let token = res.body.token;
               localStorage.setItem('token', token)
               this.router.navigate(['/home']);

               //decodificamos o token e salvamos no localstorage
               this.jwtService.salvarTokenLocalStorage(token);
            
            },

            error: (err) => {
               this.mensagemErroLogin.set(err.error.errorMessage);
               this.exibirMensagemUsuarioNaoEncontrado.set(true);
            }
         })
      }

   }


   // ============================== mensagens de erro ==============================
   exibirMensagemErro(nomeCampo: string): boolean {
      let formControl = this.formularioInsano.get(nomeCampo);
      return !!(formControl?.invalid && formControl?.touched);
   }

   getMensagemErro(nomeCampo: string): string {
      let formControl = this.formularioInsano.get(nomeCampo);
      if (formControl?.errors?.['required']) return 'Campo obrigatório';
      return '';
   }

}
