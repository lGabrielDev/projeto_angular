import { Injectable, signal } from '@angular/core';
import { jwtDecode } from 'jwt-decode';
import { InformacoesTokenInterface } from '../DTOs/interfaces/InformacoesTokenInterface';

@Injectable({
   providedIn: 'root',
})
export class JwtService {

   infoToken = signal<InformacoesTokenInterface | null>(null);

   constructor() {
      this.carregarDoLocalStorage();
   }


   //================================= local storage =================================
   salvarTokenLocalStorage(token: string) {
      localStorage.setItem('token', token);

      const decoded: any = jwtDecode(token);


      this.infoToken.set({
         username: decoded.sub,
         userId: decoded.userId,
         empresaId: decoded.empresaId,
         empresaNome: decoded.nomeEmpresa
      });

      console.log(this.infoToken());
   }


   private carregarDoLocalStorage() {
      const token = localStorage.getItem('token');

      if (token) {
         const decoded: any = jwtDecode(token);

         this.infoToken.set({
            username: decoded.sub,
            userId: decoded.userId,
            empresaId: decoded.empresaId,
            empresaNome: decoded.nomeEmpresa
         });
      }
   }

   //================================= extrair dados do token =================================
   get userId() {
      return this.infoToken()?.userId;
   }


   get username() {
      return this.infoToken()?.username;
   }

   get empresaId() {
      return this.infoToken()?.empresaId;
   }
   get empresaNome() {
      return this.infoToken()?.empresaNome;
   }

}
