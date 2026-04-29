import { ChangeDetectorRef, Component, ElementRef, HostListener, OnDestroy, OnInit, signal, ViewChild } from '@angular/core';
import { CabecalhoComponent } from "../../components/cabecalho-component/cabecalho-component";
import { FormControl, FormGroup } from '@angular/forms';
import { ClienteFormularioService } from '../../services/cliente-formulario-service';
import { ReactiveFormsModule } from '@angular/forms';
import { Backend } from '../../services/backend';
import { NgxMaskDirective } from 'ngx-mask';
import { ClienteController } from './cliente-controller';
import { debounceTime, Subject, takeUntil } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
   selector: 'app-clientes-page',
   imports: [CabecalhoComponent, ReactiveFormsModule, NgxMaskDirective
   ],
   templateUrl: './clientes-page.html',
   styleUrl: './clientes-page.css',
})
export class ClientesPage implements OnInit, OnDestroy {

   //variables
   clientesPaginaAtual = signal<ClienteDto[]>([]);
   paginaAtual = signal<number>(0);
   clientesPorPagina: number = 12;
   totalClientes = signal<number>(0);
   totalPages = signal<number>(0);
   clienteSelecionado = signal<ClienteDto | null>(null);
   mensagemSucesso = signal<string>('');
   modoEdicao = signal<boolean>(false);

   //filtros
   filtroPendente = signal<boolean | null>(null);
   filtroNome = signal<string | null>(null);
   filtroIdCliente = signal<number | null>(null);

   //variables de exibição
   exibirModalAdicionarCliente = signal(false)
   exibirModalConfirmarDelete = signal(false)
   exibirAlertaSucesso = signal(false);
   servidorDesligado = signal<boolean>(false);
   exibirConteudo3PontinhosCard = signal<boolean>(false);
   exibirConteudo3PontinhosAside = signal<boolean>(false);
   exibirMensagemClienteNaoPossuiTelefone = signal<boolean>(false);
   travaScroll = signal(false);
   idDoProximoCliente = signal<number>(0);



   //mobile
   versaoMobileAtiva = signal<boolean>(false);
   exibirAsideInformacoesCliente = signal<boolean>(true);

   //formulario
   destruidorSubscribe = new Subject<void>();
   formularioInsano!: FormGroup;
   formControlPesquisaPorNome!: FormControl;
   formControlFiltroGeral!: FormControl;
   cepErrado = signal<boolean>(false);

   //dependencies
   clienteFormularioService: ClienteFormularioService;
   backend: Backend;
   clienteController: ClienteController;
   cdr: ChangeDetectorRef;
   router: Router;
   activatedRoute: ActivatedRoute;


   //escutando teclas



   //elementos

   @ViewChild('contentDoAsideElemento') contentAsideElemento!: ElementRef;


   //constructor
   constructor(
      clienteFormularioService: ClienteFormularioService,
      backend: Backend,
      clienteController: ClienteController,
      cdr: ChangeDetectorRef,
      router: Router,
      activatedRoute: ActivatedRoute
   ) {
      this.clienteFormularioService = clienteFormularioService;
      this.backend = backend;
      this.clienteController = clienteController;
      this.cdr = cdr;
      this.router = router;
      this.activatedRoute = activatedRoute;
   }


   //lifecycle
   ngOnInit(): void {

      //cards
      console.clear();
      this.formularioInsano = this.clienteFormularioService.gerarFormulario();
      this.formControlPesquisaPorNome = this.clienteFormularioService.gerarFormControlPesquisaPorNome();
      this.formControlFiltroGeral = this.clienteFormularioService.gerarFormControlFiltroGeral();
      this.ligarObservadores();


      // Pega o ID direto do snapshot (sem precisar de subscribe se for só no load)
      let paramIdCliente = this.activatedRoute.snapshot.queryParamMap.get('id');
      if (paramIdCliente) {
         this.carregarClienteEspecifico(Number(paramIdCliente));
      } else {
         // Se não veio nada, carrega a lista padrãozona
         this.carregarClientes();
      }


      //versao mobile
      this.verificarResponsividade();



   }


   ngOnDestroy(): void {
   }


   // --------------------------------------------- observadores ---------------------------------------------
   ligarObservadores() {
      this.observarMudancasNoFiltroDeNome();
      this.observarMudancasNoCampoNome();
      this.observarMudancasNoFiltroGeral();
   }



   observarMudancasNoFiltroDeNome() {
      this.formControlPesquisaPorNome.valueChanges
         .pipe(
            takeUntil(this.destruidorSubscribe),
            debounceTime(300)
         )
         .subscribe(value => {

            // 1. Atualiza a variável global de filtro de nome
            this.filtroNome.set(value);
            this.filtroIdCliente.set(null);
            // 2. Volta para a primeira página dos resultados
            this.paginaAtual.set(0);
            // 3. Dispara a busca no banco de dados
            this.carregarClientes();

         });
   }

   observarMudancasNoFiltroGeral() {
      this.formControlFiltroGeral.valueChanges
         .pipe(
            takeUntil(this.destruidorSubscribe)
         )
         .subscribe(value => {

            this.aplicarFiltros(value);
            this.paginaAtual.set(0);
            this.filtroIdCliente.set(null);
            // 3. Dispara a busca no banco de dados

            this.carregarClientes();

         });
   }


   observarMudancasNoCampoNome() {
      this.formularioInsano.get('nome')?.valueChanges
         .pipe(
            takeUntil(this.destruidorSubscribe),
         )
         .subscribe(value => {

            if (value.length > 25) {
               //
            }

         });
   }


   // --------------------------------------------- MOBILE ---------------------------------------------
   verificarResponsividade() {
      const isMobile = window.innerWidth < 1800;

      // só atualiza se mudou (evita re-render atoa)
      if (this.versaoMobileAtiva() !== isMobile) {
         this.versaoMobileAtiva.set(isMobile);

         if (isMobile) {
            this.exibirAsideInformacoesCliente.set(false);
         } else {
            this.exibirAsideInformacoesCliente.set(true);
         }
      }

      
   }


   abrirModalInformacoesCliente() {
      this.exibirAsideInformacoesCliente.set(true);

      //travar o scroll do body sempre que um modal estiver ativo
      this.controlarScrollBody();
   }

   fecharModalInformacoesCliente() {
      if (this.versaoMobileAtiva()) {
         this.exibirAsideInformacoesCliente.set(false);
      }

      //travar o scroll do body sempre que um modal estiver ativo
      this.controlarScrollBody();
   }

   // ----------------------------------- modal cadastro -----------------------------------
   abrirModalCadastrarOuEditarCliente(ativarEdicao: boolean, event?: Event) {
      event?.stopPropagation();

      this.exibirModalAdicionarCliente.set(true);
      this.formularioInsano.reset();
      this.clienteFormularioService.resetarCampoNumero(this.formularioInsano);


      //mobile
      if (this.versaoMobileAtiva()) {
         this.fecharModalInformacoesCliente();
      }

      //ativamos modo edicao
      if (ativarEdicao) {
         this.modoEdicao.set(true);

         this.clienteFormularioService.pegarDadosDoClienteSelecionadoEInputarNoFormulario(this.clienteSelecionado(), this.formularioInsano);


         if (this.clienteSelecionado()?.enderecoCompleto.cep) {
            this.clienteFormularioService.habilitarCampoNumero(this.formularioInsano);
         }
      }

      //modo de criacao
      else {
         this.buscarProximoIdDaSequencia();

      }


      //travar o scroll do body sempre que um modal estiver ativo
      this.controlarScrollBody();



   }

   fecharModalCadastrarOuEditarCliente() {
      this.exibirModalAdicionarCliente.set(false);

      this.formularioInsano.reset();
      this.clienteFormularioService.resetarCampoNumero(this.formularioInsano);
      this.modoEdicao.set(false);

      //mobile
      if (this.versaoMobileAtiva()) {
         this.fecharModalInformacoesCliente();
      }


      //travar o scroll do body sempre que um modal estiver ativo
      this.controlarScrollBody();
   }

   // --------------------------------------------- scroll ---------------------------------------------
   controlarScrollBody() {
      const algumModalAberto =
         this.exibirModalAdicionarCliente() ||
         this.exibirModalConfirmarDelete() ||
         this.exibirAsideInformacoesCliente();

      if (algumModalAberto) {
         document.body.classList.add('no-scroll');
      } else {
         document.body.classList.remove('no-scroll');
      }
   }


   // ----------------------------------- modal confirmar delete -----------------------------------
   abrirModalConfirmarDelete(event?: Event) {
      event?.stopPropagation();

      this.exibirModalConfirmarDelete.set(true);

      //mobile
      if (this.versaoMobileAtiva()) {
         this.fecharModalInformacoesCliente();
      }


      //travar o scroll do body sempre que um modal estiver ativo
      this.controlarScrollBody();

   }



   fecharModalConfirmarDelete() {
      this.exibirModalConfirmarDelete.set(false);

      //travar o scroll do body sempre que um modal estiver ativo
      this.controlarScrollBody();
   }


   //---------------------- viacep ----------------------
   buscarCep() {
      console.clear();

      let formControl = this.formularioInsano.get('cep');
      let cep = this.formularioInsano.get('cep')?.value;

      // SITUAÇÃO 1: Campo vazio
      if (!cep || cep === '') {
         this.clienteFormularioService.zerarCamposEndereco(this.formularioInsano);
         this.cepErrado.set(false);
         this.clienteFormularioService.resetarCampoNumero(this.formularioInsano); // <-- Reset aqui
         return;
      }

      if (formControl?.valid) {
         this.backend.buscarCep(cep).subscribe({
            next: (response) => {
               let body = response.body;

               // SITUAÇÃO 2: Sucesso total
               if (body && !body.erro) {
                  this.clienteFormularioService.habilitarCampoNumero(this.formularioInsano);

                  // Se estiver editando, talvez não queira limpar o valor aqui, 
                  // mas para "Novo Cliente" o setValue('') faz sentido.

                  this.formularioInsano.patchValue({
                     cep: body.cep,
                     rua: body.logradouro,
                     bairro: body.bairro,
                     cidade: body.localidade,
                     uf: body.uf
                  });


                  this.cepErrado.set(false);
               }
               // SITUAÇÃO 3: CEP com 8 dígitos mas inexistente
               else {
                  this.cepErrado.set(true);
                  this.clienteFormularioService.zerarCamposEndereco(this.formularioInsano);
                  this.formularioInsano.get('cep')?.setErrors({ cepInexistente: true });
                  this.clienteFormularioService.resetarCampoNumero(this.formularioInsano); // <-- Reset aqui
               }
            },
            // SITUAÇÃO 4: Erro de conexão/servidor
            error: (error) => {
               this.cepErrado.set(true);
               console.log(error);
               this.clienteFormularioService.zerarCamposEndereco(this.formularioInsano);
               this.clienteFormularioService.resetarCampoNumero(this.formularioInsano); // <-- Reset aqui
            }
         });
      }

      // SITUAÇÃO 5: CEP inválido (menos de 8 dígitos, etc)
      else {
         this.cepErrado.set(true);
         this.clienteFormularioService.zerarCamposEndereco(this.formularioInsano);
         this.clienteFormularioService.resetarCampoNumero(this.formularioInsano); // <-- Reset aqui
      }
   }


   // ---------------------- mensagens de erro ----------------------
   exibirMensagemErro(nomeCampo: string): boolean {
      let formControl = this.formularioInsano.get(nomeCampo);
      return !!(formControl?.invalid && formControl?.touched);
   }


   getMensagemErro(nomeCampo: string): string {

      let formControl = this.formularioInsano.get(nomeCampo) as FormControl;

      // Se não encontrar o controle ou não houver erros, retorna vazio
      if (!formControl || !formControl.errors) return '';
      if (formControl.errors['required']) return 'Campo vazio';

      //erros no campo 'cep'
      if (nomeCampo == 'cep') {
         if (formControl.errors['mask']) return 'Siga esse padrão \'00000-000\'';
         if (formControl.errors['cepInexistente']) return 'CEP não existe!';
      }
      //erros no campo 'telefone'
      if (nomeCampo == 'telefone') {
         if (formControl.errors['mask']) return 'Siga esse padrão \'(00) 0 0000-0000\'';
      }
      //erros no campo 'email'
      if (nomeCampo == 'email') {
         if (formControl.errors['maxlength']) {
            let erro = formControl.errors['maxlength'];
            let precisaApagar = erro.actualLength - erro.requiredLength;
            return `Apague ${precisaApagar} ${precisaApagar === 1 ? 'caractere' : 'caracteres'}`;
         }
         if (formControl.errors['email']) return 'Digite um e-mail válido (ex: nome@gmail.com)';
      }

      if (nomeCampo == 'nome') {
         if (formControl?.errors?.['maxlength']) {
            let erro = formControl.errors['maxlength'];
            let precisaApagar = erro.actualLength - erro.requiredLength;
            return `Apague ${precisaApagar} ${precisaApagar === 1 ? 'caractere' : 'caracteres'}`;
         }
      }

      if (nomeCampo == 'sobrenome') {
         if (formControl?.errors?.['maxlength']) {
            let erro = formControl.errors['maxlength'];
            let precisaApagar = erro.actualLength - erro.requiredLength;
            return `Apague ${precisaApagar} ${precisaApagar === 1 ? 'caractere' : 'caracteres'}`;
         }
      }

      if (nomeCampo == 'numero_casa') {
         if (formControl?.errors?.['maxlength']) {
            let erro = formControl.errors['maxlength'];
            let precisaApagar = erro.actualLength - erro.requiredLength;
            return `Apague ${precisaApagar} ${precisaApagar === 1 ? 'caractere' : 'caracteres'}`;
         }
      }




      return 'erro qualquer';

   }



   // ------------------------------------ filtros ------------------------------------
   aplicarFiltros(filtroAtivo: string) {

      if (filtroAtivo === 'pendentes') {
         this.filtroPendente.set(true);
      } else if (filtroAtivo === 'todos') {
         this.filtroPendente.set(null);
      } else {
         this.filtroPendente.set(false);
      }
      // Sempre reseta para a primeira página ao filtrar
      this.paginaAtual.set(0);

      this.carregarClientes(); // Recarrega com o novo valor de 'this.filtroPendente'





   }


   // ------------------------------------ paginacao ------------------------------------
   proximaPagina() {
      // 1. Verificamos se ainda existem páginas para avançar
      if (this.paginaAtual() + 1 < this.totalPages()) {
         // 2. Aumenta o contador
         this.paginaAtual.update(valor => valor + 1);
         // 3. Chama o método que você já criou para buscar os dados

         this.carregarClientes();

      }



   }

   paginaAnterior() {
      // 1. Só volta se a página atual for maior que 0
      if (this.paginaAtual() > 0) {
         // 2. Diminui o contador
         this.paginaAtual.update(value => value - 1);;

         // 3. Busca os dados da página anterior
         this.carregarClientes();
      }


   }


   mudarPaginaComScroll(evento: WheelEvent) {
      // 2. Se a trava for true, não faz nada
      if (this.travaScroll()) return;

      // 3. Verifica a direção e chama seus métodos originais
      if (evento.deltaY > 0) {
         this.proximaPagina();
      } else if (evento.deltaY < 0) {
         this.paginaAnterior();
      }

      // 4. Ativa a trava usando o .set() do Signal
      this.travaScroll.set(true);

      // 5. Destrava após 600ms
      setTimeout(() => {
         this.travaScroll.set(false);
      }, 300);
   }


   get numeroDoPrimeiroClienteDaPaginaAtual(): number {
      if (this.totalClientes() === 0) return 0;
      return (this.paginaAtual() * this.clientesPorPagina) + 1;
   }


   get numeroDoUltimoClienteDaPaginaAtual(): number {
      let calculado = (this.paginaAtual() + 1) * this.clientesPorPagina;
      return calculado > this.totalClientes() ? this.totalClientes() : calculado;
   }


   // ---------------- Manipular cliente ----------------
   selecionarCliente(cliente: ClienteDto) {

      this.clienteSelecionado.set(cliente);


      //scrol do aside vai pra cima
      this.scrollarAsideInformacoesDoClientePraCima();

      //removemos a mensagem de cliente nao tem whatsapp
      this.exibirMensagemClienteNaoPossuiTelefone.set(false);

      //remove o conteudo dos 3 pontinhos
      this.exibirConteudo3PontinhosCard.set(false);
      this.exibirConteudo3PontinhosAside.set(false);

      // mobile
      if (this.versaoMobileAtiva()) {
         this.exibirAsideInformacoesCliente.set(true);
          this.controlarScrollBody(); // 🔥 FALTAVA ISSO
      }



   }


   // ---------------- 3 pontinhos ----------------
   abrirConteudo3PontinhosDoClienteSelecionado(evento: Event, cliente: ClienteDto | null) {

      //nao ativa o click do pai, que no caso eh atualizar o aside
      evento.stopPropagation();

      if (!cliente) {
         return;
      }

      // Se o menu JÁ ESTÁ aberto para este mesmo cliente, a intenção é FECHAR
      if (this.exibirConteudo3PontinhosCard() && this.clienteSelecionado()?.id === cliente.id) {
         this.exibirConteudo3PontinhosCard.set(false);
      } else {
         // Caso contrário, seleciona o novo cliente e abre o menu
         //tem q ser nessa ordem
         this.clienteSelecionado.set(cliente);
         this.exibirConteudo3PontinhosAside.set(false);
         this.exibirConteudo3PontinhosCard.set(true);
      }




   }

   abrirConteudo3PontinhosDoAside(evento: Event, cliente: ClienteDto | null) {

      evento.stopPropagation();

      if (!cliente) {
         return;
      }

      if (this.exibirConteudo3PontinhosAside() && this.clienteSelecionado()?.id === cliente.id) {
         this.exibirConteudo3PontinhosAside.set(false);
      } else {
         this.exibirConteudo3PontinhosCard.set(false);
         this.clienteSelecionado.set(cliente);
         this.exibirConteudo3PontinhosAside.set(true);
      }

   }


   // -------------------- navegacao ------------------
   verificarSePaginaClientesFoiAcionadaPelaPaginaOrcamentos() {
      this.activatedRoute.queryParamMap.subscribe(params => {
         let paramClienteId = params.get('id');

         //setamos o cliente especifico
         //alteramos o filtro de pesquisa por nome
         if (paramClienteId) {
            this.carregarClienteEspecifico(Number(paramClienteId)); //alterar algo errado
         }
      });
   }



   // ------------------------------------------------------ backend ------------------------------------------------------
   carregarClientes() {


      this.clienteController.listarTodos(this.paginaAtual(), this.clientesPorPagina, this.filtroPendente(), this.filtroNome(), this.filtroIdCliente()).subscribe({
         next: (res) => {
            this.clientesPaginaAtual.set(res.body.content);
            //atualizamos variables da página atual
            this.totalClientes.set(res.body.totalElements);
            this.totalPages.set(res.body.totalPages);


            //atualizamos a aside para o cliente mais recente CONTUNARRRRRRRRRRRRR

            //o cliente selecionado sempre comeca em NULL
            //se voce clicar em algum cliente, o cliente selecionado nao é mais NULL
            //so vai executar se o cliente selecionado for NULL
            if (!this.clienteSelecionado()) {
               let ultimoClienteAdicionado = res.body.content[0];
               this.clienteSelecionado.set(ultimoClienteAdicionado);
            }

         },
         error: (err) => {
            console.error('Erro ao carregar clientes', err);
            this.servidorDesligado.set(true);
         }
      });


   }


   criarCliente() {

      // 1. Validamos se o formulário está preenchido corretamente
      if (this.formularioInsano.invalid || this.cepErrado()) {
         this.formularioInsano.markAllAsTouched();
         return;
      }

      // 2. Chamamos o service passando o .value (o JSON do formulário)
      let dadosDoFormulario = this.formularioInsano.getRawValue();
      let dadosLimpos = this.deixarInputsLimpoSemCaracteresEspeciais(dadosDoFormulario);




      //limpamos os traços do telefone e cep
      this.clienteController.criarCliente(dadosLimpos).subscribe({

         next: (res) => {



            // 3. Sucesso! Agora limpamos a casa:
            this.fecharModalCadastrarOuEditarCliente();
            this.formularioInsano.reset();
            this.paginaAtual.set(0);

            //zeramos filtros gerais
            this.filtroPendente.set(false);
            this.clienteFormularioService.resetarFiltroGeral(this.formControlFiltroGeral);
            //zeramos filtro pesquisa por nome
            this.filtroNome.set('');
            this.clienteFormularioService.resetarFiltroNome(this.formControlPesquisaPorNome);

            this.carregarClientes();


            // 5. Exibimos mensagem de sucesso e removemos depois de x segundos
            this.exibirAlertaSucesso.set(true);
            this.mensagemSucesso.set('Cliente cadastrado com sucesso!');
            setTimeout(() => {
               this.exibirAlertaSucesso.set(false)

            }, 2500);


            // 6. Removemos mensagem de servidor desligado
            this.servidorDesligado.set(false);

            //atualizamos o aside para os dados desse cliente recem criado
            this.clienteSelecionado.set(res.body); //ou o cliente [0] poderia ser

            //removemos a mensagem de erro de whatsappp
            this.exibirMensagemClienteNaoPossuiTelefone.set(false);

            //resetamos formulario
            this.formularioInsano.reset();
            this.clienteFormularioService.resetarCampoNumero(this.formularioInsano);

            //scrolamos pra cima o aside
            this.scrollarAsideInformacoesDoClientePraCima();




         },
         error: (err) => {
            console.error('Erro ao cadastrar cliente:', err);
            this.servidorDesligado.set(true);
            // Aqui você poderia colocar um alerta de "Email já existe", por exemplo

            //resetamos formulario
            this.formularioInsano.reset();
            this.clienteFormularioService.resetarCampoNumero(this.formularioInsano);

            //scrolamos pra cima o aside
            this.scrollarAsideInformacoesDoClientePraCima();
         }
      });



   }



   editarCliente() {

      // 1. Validamos se o formulário está preenchido corretamente
      if (this.formularioInsano.invalid || this.cepErrado()) {
         this.formularioInsano.markAllAsTouched();
         return;
      }

      // limpamos os dados telefone e cep
      let dadosDoFormulario = this.formularioInsano.getRawValue();
      let dadosLimpos = this.deixarInputsLimpoSemCaracteresEspeciais(dadosDoFormulario);




      //chamamos a API
      this.clienteController.editarCliente(this.clienteSelecionado()!.id, dadosLimpos).subscribe({

         next: (res) => {



            // 3. Sucesso! Agora limpamos a casa:
            this.fecharModalCadastrarOuEditarCliente();
            this.formularioInsano.reset();
            this.carregarClientes();

            // 5. Exibimos mensagem de sucesso e removemos depois de x segundos
            this.exibirAlertaSucesso.set(true);
            this.mensagemSucesso.set('Cliente editado com sucesso!');
            setTimeout(() => {
               this.exibirAlertaSucesso.set(false)

            }, 2500);


            // 6. Removemos mensagem de servidor desligado
            this.servidorDesligado.set(false);

            //atualizamos o aside para os dados desse cliente recem criado


            this.clienteSelecionado.set(res.body);

            //removemos a mensagem de erro de whatsappp
            this.exibirMensagemClienteNaoPossuiTelefone.set(false);


            //oq eu removi aki mesmo?
            //resetamos formulario
            this.formularioInsano.reset();
            this.clienteFormularioService.resetarCampoNumero(this.formularioInsano);

            //scrolamos pra cima o aside
            this.scrollarAsideInformacoesDoClientePraCima();


         },
         error: (err) => {
            console.error('Erro ao editar cliente:', err);
            this.servidorDesligado.set(true);
            // Aqui você poderia colocar um alerta de "Email já existe", por exemplo

            //resetamos formulario
            this.formularioInsano.reset();
            this.clienteFormularioService.resetarCampoNumero(this.formularioInsano);

            //scrolamos pra cima o aside
            this.scrollarAsideInformacoesDoClientePraCima();

         }
      });



   }



   deletarCliente() {
      let id = this.clienteSelecionado()?.id;

      if (id) {
         this.clienteController.deletarCliente(id).subscribe({
            next: (res) => {
               console.log('Cliente removido com sucesso!', res);

               // 1. Fecha o modal
               this.fecharModalConfirmarDelete();

               // 2. Recarrega a lista para o cliente sumir da tela
               this.carregarClientes();

               // 3. mensagem de sucesso de delete
               this.exibirAlertaSucesso.set(true);
               this.mensagemSucesso.set('Deletado com sucesso!');
               setTimeout(() => {
                  this.exibirAlertaSucesso.set(false)

               }, 2500);

               // 4. atualizmos o cliente selecionado
               this.clienteSelecionado.set(null);
               this.carregarClientes();

               //5. fechamos modal do aside cliente versao mobile
               if (this.versaoMobileAtiva()) {
                  this.exibirAsideInformacoesCliente.set(false);
               }


            },
            error: (err) => {
               this.servidorDesligado.set(true);
            }
         });
      }
   }


   carregarClienteEspecifico(id: number) {
      this.clienteController.buscarPorId(id).subscribe({
         next: (response) => {
            let clienteDoBack = response.body;

            this.clienteSelecionado.set(clienteDoBack);
            this.filtroNome.set(clienteDoBack.nome); //atualizar signal pra fazer as requisicoes
            this.filtroIdCliente.set(id);
            this.formControlPesquisaPorNome.setValue(clienteDoBack.nome, { emitEvent: false }); //valor do input
            this.carregarClientes();
         },
         error: (err) => console.error('Erro ao buscar cliente do link:', err)
      });
   }


   buscarProximoIdDaSequencia() {
      this.clienteController.buscarProximoIdDaSequencia().subscribe({
         next: (res) => {
            this.idDoProximoCliente.set(res.body);
         },
         error: (err) => console.error('Não foi possível buscar o próximo ID', err)
      });
   }

   // ---------------- auxiliares ----------------
   clienteTemEndereco(): boolean {
      const endereco = this.clienteSelecionado()?.enderecoCompleto;

      // O "!!" converte o valor para booleano. 
      // Se o CEP for null, undefined ou "", retorna false.
      return !!(endereco && endereco.cep && endereco.cep.trim() !== '');
   }

   scrollarAsideInformacoesDoClientePraCima() {
      //scrol do aside vai pra cima
      if (this.contentAsideElemento) {
         this.contentAsideElemento.nativeElement.scrollTo({ top: 0, behavior: 'smooth' });
      }
   }


   scrollarAsideInformacoesDoClientePraBaixo() {

      if (this.contentAsideElemento) {
         const elemento = this.contentAsideElemento.nativeElement;
         elemento.scrollTo({
            top: elemento.scrollHeight

         });
      }

   }


   formatarTelefone(telefone: string | undefined): string {
      if (!telefone) return '';

      // Remove qualquer coisa que não seja número (garantia extra)
      const numeros = telefone.replace(/\D/g, '');

      if (numeros.length === 11) {
         // Celular: (00) 00000-0000
         return numeros.replace(/(\d{2})(\d{1})(\d{4})(\d{4})/, '($1) $2 $3-$4');
      } else if (numeros.length === 10) {
         // Fixo: (00) 0000-0000
         return numeros.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
      }

      return numeros; // Retorna o original se não tiver o tamanho esperado
   }

   formatarCEP(cep: string | undefined): string {
      if (!cep) return '';

      // Remove qualquer caractere que não seja número (garantia)
      const numeros = cep.replace(/\D/g, '');

      // Verifica se tem os 8 dígitos corretos do CEP
      if (numeros.length === 8) {
         return numeros.replace(/(\d{5})(\d{3})/, '$1-$2');
      }

      return numeros; // Retorna o que tiver se não for um CEP completo
   }

   deixarInputsLimpoSemCaracteresEspeciais(dadosSujosDoFormulario: any) {
      let dadosLimpos = { ...dadosSujosDoFormulario }; //criamos uma copia

      // 00000-000 vai ficar 00000000
      if (dadosLimpos.cep) {
         dadosLimpos.cep = dadosLimpos.cep.replace(/\D/g, ''); // Remove tudo que não for número
      }

      // (11) 9 4444-4444 vai ficar 11944444444
      if (dadosLimpos.telefone) {
         dadosLimpos.telefone = dadosLimpos.telefone.replace(/\D/g, '');
      }

      return dadosLimpos;
   }

   limparFormulario() {
      this.clienteFormularioService.limparFormulario(this.formularioInsano);

   }


   get clienteNaoPossuiTelefone(): boolean {
      return !this.clienteSelecionado()?.telefone;
   }



   //---------------- WhatsApp ----------------
   abrirChatWhatsApp(): void {

      let numero = this.clienteSelecionado()?.telefone;

      //numero certinho
      if (numero && numero !== '') {

         let ddiBrasil = '55';
         let url = `https://wa.me/${ddiBrasil}${numero}`;


         window.open(url, '_blank');
      }
      //nao possui telefone
      else {

      }

      //atualizamos se o cliente tem telefone ou nao
      //se nao tiver, a mensagem de erro do whatsapp fica visivel
      this.exibirMensagemClienteNaoPossuiTelefone.set(!this.clienteSelecionado()?.telefone);


      //se a mensagem de erro aparecer, scrolamos para baixo
      // if (!this.clienteSelecionado()?.telefone) {
      //    setTimeout(() => {
      //       this.scrollarAsideInformacoesDoClientePraBaixo();
      //    }, 100);
      // }

   }


   // ---------------- redirecionando ----------------
   irParaPaginaOrcamentos() {
      this.router.navigate(['/orcamentos'], {
         queryParams: {
            abrir_modal_cadastrar_orcamento: 'true',
            id_cliente_selecionado: this.clienteSelecionado()?.id
         }
      });

   }


   // ---------------- Escutando teclas ----------------
   @HostListener('document:keydown.escape')
   escPressionado() {

      //fechamos o modal
      if (this.exibirModalAdicionarCliente()) {
         (document.activeElement as HTMLElement)?.blur();
         this.fecharModalCadastrarOuEditarCliente();
      }

      if (this.exibirModalConfirmarDelete()) {
         this.fecharModalConfirmarDelete();
      }


      if (this.versaoMobileAtiva()) {
         if (this.exibirAsideInformacoesCliente()) {
            this.exibirAsideInformacoesCliente.set(false);
         }
      }

   }

   @HostListener('document:keydown.enter')
   enterPressionado() {


      if (this.exibirModalAdicionarCliente()) {
         (document.activeElement as HTMLElement)?.blur();

         if (this.modoEdicao()) {
            this.editarCliente();
         }
         else {
            this.criarCliente();
         }
      }

      if (this.exibirModalConfirmarDelete()) {
         this.deletarCliente();
      }

   }

   @HostListener('document:click')
   cliqueForaDoMenu() {
      // Toda vez que clicar no documento, a gente fecha o menu
      this.exibirConteudo3PontinhosCard.set(false);
      this.exibirConteudo3PontinhosAside.set(false);

   }

   @HostListener('window:resize')
   onResize() {
      this.verificarResponsividade();
   }


}
