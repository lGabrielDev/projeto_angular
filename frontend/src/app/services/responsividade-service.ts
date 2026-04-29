import { Injectable, signal } from '@angular/core';

@Injectable({
   providedIn: 'root',
})
export class ResponsividadeService {

   //signals
   menuAberto = signal<boolean>(false);
   versaoMobileAtiva = signal<boolean>(false);


   //verificar responsividade
   verificarResponsividade() {
      const isMobile = window.innerWidth < 1800;

      // só atualiza se mudou (evita re-render atoa)
      if (this.versaoMobileAtiva() !== isMobile) {
         this.versaoMobileAtiva.set(isMobile);
      }


   }

}
