import { Component, HostListener, OnInit, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { JwtService } from '../../services/jwt-service';
import { ResponsividadeService } from '../../services/responsividade-service';

@Component({
   selector: 'app-cabecalho-component',
   imports: [],
   templateUrl: './cabecalho-component.html',
   styleUrl: './cabecalho-component.css',
})
export class CabecalhoComponent implements OnInit {

   //dependencies
   titleService: Title; //essa service  'Title' ja vem no Angular por padrao.
   jwtService: JwtService;
   responsividadeService: ResponsividadeService;

   //signals
   versaoMobileAtiva = signal<boolean>(false);
   menuAberto = signal<boolean>(false);

   //constructors
   public constructor(titleService: Title, jwtService: JwtService, responsividadeService: ResponsividadeService) {
      this.titleService = titleService;
      this.jwtService = jwtService;
      this.responsividadeService = responsividadeService;
   }

   // ============================== lifecycle ==============================
   ngOnInit(): void {
      this.verificarResponsividade();
   }


   // ============================== title da rota ativa ==============================
   get titleDaRotaAtiva() {
      return this.titleService.getTitle();
   }



   // ============================== mobile ==============================
   verificarResponsividade() {
      const isMobile = window.innerWidth < 1800;

      // só atualiza se mudou (evita re-render atoa)
      if (this.versaoMobileAtiva() !== isMobile) {
         this.versaoMobileAtiva.set(isMobile);

      }
   }


   abrirMenu() {
      this.responsividadeService.menuAberto.set(true);
   }

   // ============================== escutando teclas / eventos ==============================
   @HostListener('window:resize')
   onResize() {
      this.verificarResponsividade();
   }
}
