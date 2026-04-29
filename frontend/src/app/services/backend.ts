import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Orcamento } from '../DTOs/Orcamento';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
   providedIn: 'root',
})
export class Backend {

   //attributes
   private URL = `${environment.apiUrl}/gerar_pdf`;
   

   //dependencies
   httpClient: HttpClient;

   //constructor
   constructor(httpClient: HttpClient) {
      this.httpClient = httpClient;
   }


   // ------- endpoints gerar PDF -------
   gerarPDF(orcamento: any): Observable<HttpResponse<Blob>> { //blob seria um array de byte[]
      return this.httpClient.post(
         this.URL,
         orcamento,
         { responseType: 'blob', observe: 'response' }
      );
   }



   // ------- endpoints VIACEP -------
   buscarCep(cep: string): Observable<HttpResponse<any>> {
      let url = `https://viacep.com.br/ws/${cep}/json/`;
      return this.httpClient.get<any>(
         url, { observe: 'response' }
      );
   }






}
