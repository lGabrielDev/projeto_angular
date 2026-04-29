import { Component, signal } from '@angular/core';
import { NavComponent } from "../../components/nav-component/nav-component";
import { RouterOutlet } from '@angular/router';


@Component({
   selector: 'app-conteudo-padrao',
   imports: [NavComponent, RouterOutlet],
   templateUrl: './conteudo-padrao.html',
   styleUrl: './conteudo-padrao.css',
})
export class ConteudoPadrao {


   //mobile
   versaoMobileAtiva = signal<boolean>(true);


   //================================== mobile ==============================
   verificarResponsividade() {
      const isMobile = window.innerWidth < 1800;

      // só atualiza se mudou (evita re-render atoa)
      if (this.versaoMobileAtiva() !== isMobile) {
         this.versaoMobileAtiva.set(isMobile);
      }
   }

}
