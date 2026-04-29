import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
   providedIn: 'root',
})
export class ClienteController {

   //URLs
   private URL = `${environment.apiUrl}/clientes`;
      
   

   //dependencies
   httpClient: HttpClient;

   //constructor
   constructor(httpClient: HttpClient) {
      this.httpClient = httpClient;
   }

   // -------------- listar clientes, filtrando por pagina e size --------------
  listarTodos(page: number, size: number, filtroPendente: boolean | null, nome: string | null, idCliente: number | null): Observable<any> {

  const base = `${this.URL}?page=${page}&size=${size}&sort=id,desc`;
  
  let urlFinal = base;

  // 1. Se tem ID, ele mata os outros filtros
  if (idCliente) {
    urlFinal = `${base}&idCliente=${idCliente}`;
  } 
  // 2. Senão, segue sua lógica original
  else if (nome && nome.trim() !== '' && filtroPendente !== null) {
   
    urlFinal = `${base}&nome=${nome}&pendente=${filtroPendente}`;
  }
  else if (nome && nome.trim() !== '') {
   
    urlFinal = `${base}&nome=${nome}`;
  }
  else if (filtroPendente !== null) {
   
    urlFinal = `${base}&pendente=${filtroPendente}`;
  }

  return this.httpClient.get<any>(urlFinal, { observe: 'response' });
}



   //---------- buscar por ID --------------
   buscarPorId(id: number): Observable<any> {
      // Ex: http://localhost:8080/clientes/10
      return this.httpClient.get<any>(`${this.URL}/${id}`, { observe: 'response' });
   }

   // -------------- cadastro --------------
   criarCliente(cliente: any): Observable<any> {
      return this.httpClient.post<any>(
         this.URL,
         cliente,
         { observe: 'response' }
      );
   }

   // -------------- atualizar --------------
   editarCliente(id: number, cliente: any): Observable<any> {
      return this.httpClient.put<any>(
         `${this.URL}/${id}`, // http://localhost:8080/clientes/10)
         cliente,            
         { observe: 'response' }
      );
   }

   // -------------- delete --------------
   deletarCliente(id: number): Observable<any> {
         return this.httpClient.delete<any>(
            `${this.URL}/${id}`, 
            { observe: 'response' }
         );
   }


   // -------------- retorna o proximo cliente #ID da sequencia --------------
      buscarProximoIdDaSequencia(): Observable<any> {
         return this.httpClient.get<any>(`${this.URL}/proximo-id`, { observe: 'response' });
      }
}
