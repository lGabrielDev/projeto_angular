import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
   providedIn: 'root',
})
export class PedidosController {

   // ----------------- URL base
   // private URL = 'http://localhost:8080/pedidos';
   private URL = `${environment.apiUrl}/pedidos`;


   //dependencies
   httpClient: HttpClient;

   // ----------------- constructor
   constructor(httpClient: HttpClient) {

      this.httpClient = httpClient;
   }



   // ----------------- LISTAR PEDIDOS (com filtro opcional por etapa)
   listarPedidos(
      page: number,
      size: number,
      etapa: string | null,
      numeroPedido: number | null,
      campoParaOrdenar: string | null,
      ascOuDesc: string | null
   ): Observable<any> {

      const campo = campoParaOrdenar?.trim() || 'id';
      const sort = ascOuDesc?.trim() || 'DESC';

      const base = `${this.URL}?page=${page}&size=${size}&sort=${campo},${sort}`;

      let urlFinal = base;

      // 1. Se tem número do pedido → prioridade máxima
      if (numeroPedido) {
         urlFinal = `${base}&numeroPedido=${numeroPedido}`;
      }

      // 2. Senão, filtra por etapa


      else if (etapa && etapa.trim() !== '') {
         urlFinal = `${base}&etapa=${etapa}`;
      }

      return this.httpClient.get<any>(urlFinal, {
         observe: 'response'
      });
   }

   // ----------------- ALTERAR ETAPA DO PEDIDO
   alterarEtapa(id: number, etapa: string): Observable<any> {
      return this.httpClient.patch<any>(
         `${this.URL}/${id}/etapa`,
         { etapa },
         { observe: 'response' }
      );
   }

   // ----------------- BUSCAR PRÓXIMO NÚMERO DO PEDIDO
   buscarProximoNumero(): Observable<number> {
      return this.httpClient.get<number>(`${this.URL}/proximo-id`);
   }

   // ----------------- BUSCAR DADOS DO DASHBAORD de pedidos
   dadosDashboard(): Observable<any> {
      return this.httpClient.get<any>(
         `${this.URL}/dados-dashboard`
      );
   }


}