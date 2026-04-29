import { Component, HostListener, OnInit, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from "@angular/router";
import { MatSidenavModule } from "@angular/material/sidenav";
import { ResponsividadeService } from '../../services/responsividade-service';


@Component({
   selector: 'app-nav-component',
   imports: [RouterLink, RouterLinkActive, MatSidenavModule],
   templateUrl: './nav-component.html',
   styleUrl: './nav-component.css',
})
export class NavComponent implements OnInit {

   //dependencies
   router: Router;

   //signals
   versaoMobileAtiva = signal<boolean>(false)
   responsividadeService: ResponsividadeService;


   //constructors
   constructor(router: Router, responsividadeService: ResponsividadeService) {
      this.router = router;
      this.responsividadeService = responsividadeService;
   }


   // ======================== lifecycle ========================
   ngOnInit(): void {
      this.verificarResponsividade();
   }

   // ======================== logout ========================
   logout() {
      localStorage.removeItem('token');
      this.router.navigate(['/login']);
      this.fecharMenu();
   }

   // ======================== mobile ========================
   verificarResponsividade() {
      const isMobile = window.innerWidth < 1800;

      // só atualiza se mudou (evita re-render atoa)
      if (this.versaoMobileAtiva() !== isMobile) {
         this.versaoMobileAtiva.set(isMobile);


      }


   }

   fecharMenu() {
      this.responsividadeService.menuAberto.set(false);
   }


   // ================================ escutando teclas ================================

   @HostListener('window:resize')
   onResize() {
      this.verificarResponsividade();
   }
}
