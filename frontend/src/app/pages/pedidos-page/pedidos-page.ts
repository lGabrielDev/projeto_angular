
import { Component, OnInit, signal } from '@angular/core';
import { CabecalhoComponent } from "../../components/cabecalho-component/cabecalho-component";
import { PedidosController } from './pedidos-controller';
import { CommonModule } from '@angular/common';
import { state } from '@angular/animations';

@Component({
   selector: 'app-pedidos-page',
   imports: [CabecalhoComponent, CommonModule],
   templateUrl: './pedidos-page.html',
   styleUrl: './pedidos-page.css',
})
export class PedidosPage implements OnInit {

   // ---------------------- LISTA ----------------------
   pedidosPaginaAtual = signal<any[]>([]);
   paginaAtual = signal<number>(0);
   pedidosPorPagina: number = 10;

   totalPedidos = signal<number>(0);
   totalPages = signal<number>(0);

   // ---------------------- FILTROS ----------------------
   filtroEtapa = signal<string | null>('RECEBIDO'); //inicializa assim
   filtroNumeroPedido = signal<number | null>(null);

   // ---------------------- alerta de sucesso ----------------------
   exibirAlertaSucesso = signal<boolean>(false);
   mensagemSucesso = signal<string>('');

   // ---------------------- Servidor ----------------------
   servidorDesligado = signal<boolean>(false);

   // ---------------------- infos do dashboard ----------------------
   pedidosRecebidos = signal<number>(0);
   pedidosProducao = signal<number>(0);
   pedidosEntregues = signal<number>(0);

   // ---------------------- destacar pedido por #ID ----------------------
   pedidoSelecionadoId = signal<number | null>(null);
   orcamentoIdDoPedidoSelecionado = signal<number | null>(null);

   // ---------------------- Dependencies ----------------------
   pedidosController: PedidosController;

   constructor(pedidosController: PedidosController) {
      this.pedidosController = pedidosController;
   }

   // ---------------------- LIFECYCLE ----------------------
   ngOnInit(): void {

      //pegamos o orcamento #ID informado pela pagina 'orcamentos'
      const orcamentoId = history.state?.orcamentoIdState;

      //se a pagina de pedidos foi chamada pela pagina de orcamentos
      if (orcamentoId) {
         this.orcamentoIdDoPedidoSelecionado.set(orcamentoId);
         this.exibirAlertaSucesso.set(true);
         this.mensagemSucesso.set('Pedido criado com sucesso!');

         //pintamos temporariamente o pedido #tal e depois removemos
         setTimeout(() => {
            this.orcamentoIdDoPedidoSelecionado.set(null);
         }, 2500);

         //exibimos a mensagem de sucesso
         setTimeout(() => {
            this.exibirAlertaSucesso.set(false);
         }, 2500);


      }



      this.carregarPedidos();
      this.carregarDadosDashboard();
   }

   // ---------------------- BACKEND ----------------------
   carregarPedidos() {
      this.pedidosController.listarPedidos(
         this.paginaAtual(),
         this.pedidosPorPagina,
         this.filtroEtapa(),
         this.filtroNumeroPedido(),
         'id',
         'DESC'
      ).subscribe({

         next: (res) => {
            this.pedidosPaginaAtual.set(res.body.content);
            this.totalPedidos.set(res.body.totalElements);
            this.totalPages.set(res.body.totalPages);

            this.servidorDesligado.set(false);

            console.log(res.body.content);

         },
         error: (err) => {
            console.error('Erro ao carregar pedidos', err);
            this.servidorDesligado.set(true);
         }
      });
   }

   carregarDadosDashboard() {
      this.pedidosController.dadosDashboard().subscribe({
         next: (res) => {
            this.pedidosRecebidos.set(res.pedidosRecebidos);
            this.pedidosProducao.set(res.pedidosProducao);
            this.pedidosEntregues.set(res.pedidosEntregues);
         }
      });
   }

   alterarEtapaPedido(pedido: any, novaEtapa: string) {

      //etapa igual ou 'ENTREGUE' nao
      if (pedido.etapa === novaEtapa) return;
      if (pedido.etapa === 'ENTREGUE') return;

      const etapaAnterior = pedido.etapa;

      this.pedidosController.alterarEtapa(pedido.id, novaEtapa).subscribe({
         next: (res) => {


            //como ja pegamos a lista do banco, n precisamos solicitar a lista do banco novamente
            this.pedidosPaginaAtual.update(lista =>
               lista.map(p =>
                  p.id === pedido.id
                     ? {
                        ...p,
                        etapa: novaEtapa,
                        dataEntrega: res.body.dataEntrega,
                        dataPrevistaEntrega: res.body.dataPrevistaEntrega,

                        diasDiferencaEntrega: res.body.diasDiferencaEntrega,
                        diasRestantes: res.body.diasRestantes,
                        atrasado: res.body.atrasado

                     }
                     : p
               )
            );

            this.carregarDadosDashboard();
            this.carregarPedidos();

         },
         error: (err) => {
            console.error('Erro ao alterar etapa', err);

            this.pedidosPaginaAtual.update(lista =>
               lista.map(p =>
                  p.id === pedido.id
                     ? { ...p, etapa: etapaAnterior }
                     : p
               )
            );
         }
      });
   }



   // ---------------------- FILTROS ----------------------

   filtrarPorEtapa(etapa: string | null) {
      this.filtroEtapa.set(etapa);
      this.filtroNumeroPedido.set(null); // limpa outro filtro
      this.paginaAtual.set(0);
      this.carregarPedidos();
   }

   buscarPorNumero(numero: number | null) {
      this.filtroNumeroPedido.set(numero);
      this.filtroEtapa.set(null); // limpa etapa
      this.paginaAtual.set(0);
      this.carregarPedidos();
   }

   limparFiltros() {
      this.filtroEtapa.set(null);
      this.filtroNumeroPedido.set(null);
      this.paginaAtual.set(0);
      this.carregarPedidos();
   }

   // ---------------------- PAGINAÇÃO ----------------------

   proximaPagina() {
      if (this.paginaAtual() + 1 < this.totalPages()) {
         this.paginaAtual.update(v => v + 1);
         this.carregarPedidos();
      }
   }

   paginaAnterior() {
      if (this.paginaAtual() > 0) {
         this.paginaAtual.update(v => v - 1);
         this.carregarPedidos();
      }
   }

   // ---------------------- HELPERS ----------------------

   get numeroDoPrimeiroPedido(): number {
      if (this.totalPedidos() === 0) return 0;
      return (this.paginaAtual() * this.pedidosPorPagina) + 1;
   }

   get numeroDoUltimoPedido(): number {
      let calculado = (this.paginaAtual() + 1) * this.pedidosPorPagina;
      return calculado > this.totalPedidos() ? this.totalPedidos() : calculado;
   }


   // -------------------- prazo de entrega e dias restantes -----------------
   formatarDiasRestantes(pedido: any): string {

      const dias = pedido.diasRestantes;

      // sem prazo informado
      if (dias === null || dias === undefined) return 'Sem prazo';

      // prazo não definido corretamente (0 no seu caso)
      if (pedido.orcamento?.prazo_entrega == null || pedido.orcamento?.prazo_entrega === 0) {
         return 'Sem prazo';
      }

      // hoje
      if (dias === 0) return 'Entrega hoje';

      if (dias === 1) return 'Entrega amanhã';

      // futuro
      if (dias > 0) return `Faltam ${dias} dias`;

      // passado
      if (dias === -1) return 'Atrasado 1 dia';

      return `Atrasado ${Math.abs(dias)} dias`;
   }

   formatarDiasDeEntrega(pedido: any): string {

      const dias = pedido.diasDiferencaEntrega;

      if (dias === null || dias === undefined) return 'Entregue';

      if (dias === 0) return 'Entregue no prazo';

      if (dias > 0) {
         return `Atrasado ${dias} ${dias === 1 ? 'dia' : 'dias'}`;
      }

      return `Entregue ${Math.abs(dias)} ${Math.abs(dias) === 1 ? 'dia' : 'dias'} antes`;
   }


   // ---------------------- destacar pedido por #ID ----------------------
   destacarPedido(pedido: any) {

      this.orcamentoIdDoPedidoSelecionado.set(pedido.orcamento.id);

   }



}