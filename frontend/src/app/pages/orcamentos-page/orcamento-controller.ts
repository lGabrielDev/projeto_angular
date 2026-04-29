import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
   providedIn: 'root',
})
export class OrcamentoController {
   //URLs
   private URL = `${environment.apiUrl}/orcamentos`;

   //dependencies
   httpClient: HttpClient;

   //constructor
   constructor(httpClient: HttpClient) {
      this.httpClient = httpClient;
   }


   // -------------- cadastro --------------
   criarOrcamento(orcamento: any): Observable<any> {
      return this.httpClient.post<any>(
         this.URL,
         orcamento,
         { observe: 'response' }
      );
   }


   // -------------- listar todos --------------
   listarOrcamentos(
      page: number,
      size: number,
      titulo: string | null,
      nomeCliente: string | null,
      status: string | null,
      campoParaOrdenar: string | null,
      ascOuDesc: string | null
   ): Observable<any> {

      let campo = campoParaOrdenar && campoParaOrdenar.trim() !== '' ? campoParaOrdenar : 'id';
      let sort = ascOuDesc && ascOuDesc.trim() !== '' ? ascOuDesc : 'DESC';

      let url = `${this.URL}?page=${page}&size=${size}&sort=${campo},${sort}`;
      if (campo !== 'id') {
         url += `&sort=id,ASC`;
      }

      if (titulo && titulo.trim() !== '') {
         url += `&titulo=${titulo}`;
      }

      if (nomeCliente && nomeCliente.trim() !== '') {
         url += `&nomeCliente=${nomeCliente}`;
      }

      // PADRÃO: Se tiver qualquer texto (que não seja vazio), ele filtra. 
      // Se for '', o IF ignora e a URL vai sem o filtro de status.
      if (status && status.trim() !== '') {
         url += `&status=${status}`;
      }

      return this.httpClient.get<any>(
         url,
         { 
            observe: 'response'
            
         },
         
      );


   }


   // -------------- delete --------------
   deletarOrcamento(id: number): Observable<any> {
      return this.httpClient.delete<any>(
         `${this.URL}/${id}`,
         { observe: 'response' }
      );
   }

   // -------------- editar --------------
   editarOrcamento(id: number, orcamento: any): Observable<any> {
      return this.httpClient.put<any>(
         `${this.URL}/${id}`, // http://localhost:8080/orcamentos/10)
         orcamento,
         { observe: 'response' }
      );
   }

   // -------------- editar somente status --------------
   alterarStatus(id: number, novoStatus: string, motivoCancelamento: string | null = null): Observable<any> {
  return this.httpClient.patch<any>(
    `${this.URL}/${id}/status`,
    {
      novoStatus,
      motivoCancelamento
    },
    {
      observe: 'response'
    }
  );
}


   // -------------- retorna o proximo orcamento #ID da sequencia --------------
   // -------------- buscar próximo ID (sugestão) --------------
   buscarProximoIdDaSequencia(): Observable<number> {
      return this.httpClient.get<number>(`${this.URL}/proximo-id`);
   }
}
