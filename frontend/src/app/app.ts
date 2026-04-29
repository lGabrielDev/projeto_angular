import { Component, OnInit, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { JwtService } from './services/jwt-service';


@Component({
   selector: 'app-root',
   imports: [RouterOutlet],
   templateUrl: './app.html',
   styleUrl: './app.css'
})
export class App implements OnInit {
   protected readonly title = signal('fullstack_angular');


   //dependencies
   router: Router;
   jwtService: JwtService;


   //constructors
   constructor(router: Router, jwtService: JwtService) {
      this.router = router;
      this.jwtService = jwtService;
   }

   //lifecycle
   ngOnInit(): void {

   }




   // ============================== esta na pagina de login ==============================
   estaNaPaginaDeLogin(): boolean {
      return this.router.url === '/login';
   }


   // ============================== limpamos a mensagem de boas vindas ==============================



}
