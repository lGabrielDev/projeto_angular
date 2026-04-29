import { Routes } from '@angular/router';

import { HomePage } from './pages/home-page/home-page';
import { OrcamentosPage } from './pages/orcamentos-page/orcamentos-page';
import { ClientesPage } from './pages/clientes-page/clientes-page';
import { PedidosPage } from './pages/pedidos-page/pedidos-page';
import { LoginPage } from './pages/login-page/login-page';
import { guardinhaDeRotas } from './interceptors/guardinha-de-rotas';
import { guardinhaDeLogin } from './interceptors/guardinha-de-login';
import { ConteudoPadrao } from './layout/conteudo-padrao/conteudo-padrao';
import { RegisterPage } from './pages/register-page/register-page';

export const routes: Routes = [

   // 🔓 LOGIN (SEM LAYOUT)
   {
      path: 'login',
      component: LoginPage,
      title: "Login",
      canActivate: [guardinhaDeLogin]
   },
   {
      path: 'register',
      component: RegisterPage,
      title: "Register",
      canActivate: [guardinhaDeLogin]

   },

   // 🔒 ÁREA LOGADA (COM LAYOUT)
   {
      path: '',
      component: ConteudoPadrao,
      canActivate: [guardinhaDeRotas],
      children: [
         {
            path: '',
            redirectTo: 'home',
            pathMatch: 'full'
         },

         {
            path: 'home',
            component: HomePage,
            title: "Painel"
         },
         {
            path: 'orcamentos',
            component: OrcamentosPage,
            title: "Orçamentos"
         },
         {
            path: 'clientes',
            component: ClientesPage,
            title: "Clientes"
         },
         {
            path: 'pedidos',
            component: PedidosPage,
            title: "Pedidos"
         }
      ]
   },

   // fallback (opcional, mas recomendado)
   {
      path: '**',
      redirectTo: 'login'
   }
];