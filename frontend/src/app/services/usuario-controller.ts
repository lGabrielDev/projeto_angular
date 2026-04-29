import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { UsuarioAdminCadastroDTO } from '../DTOs/interfaces/UsuarioAdminCadastroDTO';
import { environment } from '../../environments/environment';


@Injectable({
   providedIn: 'root',
})
export class UsuarioController {

   //URLs
   // private URL_AUTH = 'http://localhost:8080/auth';
   // private URL_USUARIOS = 'http://localhost:8080/usuarios';

   // O navegador vai entender: "URL atual do site" + "/api/auth"
   // por debaixo dos panos, ele ta fazendo ...... 
   // http://12.3.4_ip_da_propria_vps:80/api/auth
   private URL_AUTH = `${environment.apiUrl}/auth`; //proprio endereco da vps. navegador pega o endereco digitado em cima

   // O navegador vai entender: "URL atual do site" + "/api/usuarios"
   private URL_USUARIOS = `${environment.apiUrl}/usuarios`;

   //dependencies
   httpClient: HttpClient;

   //constructor
   constructor(httpClient: HttpClient) {
      this.httpClient = httpClient;
   }


   // ================= logar usuario =================
   login(username: string, password: string) {
      return this.httpClient.post<any>(
         this.URL_AUTH + '/login',
         { username, password },
         { observe: 'response' }
      );
   }


   // ================= criar usuario admin =================
   criarUsuarioAdmin(usuario: UsuarioAdminCadastroDTO) {
      return this.httpClient.post<any>(
         this.URL_USUARIOS + '/admin',
         usuario,
         { observe: 'response' }
      );
   }

   // ================= criar usuario comum =================
   criarUsuarioComum(usuario: any) {
      return this.httpClient.post<any>(
         this.URL_USUARIOS + '/comum',
         usuario,
         { observe: 'response' }
      );
   }

   // ================= usuario existe =================
   verificarUsuarioExiste(username: string) {
      return this.httpClient.get<boolean>(
         this.URL_USUARIOS + `/exists/${username}`,
         { observe: 'response' }
      );
   }


}
