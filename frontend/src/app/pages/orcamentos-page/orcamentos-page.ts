import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, HostListener, OnDestroy, OnInit, signal, ViewChild } from '@angular/core';
import { AbstractControl, FormArray, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { LocalstorageService } from '../../services/localstorage-service';
import { debounceTime, Subject, takeUntil } from 'rxjs';
import { FormularioService } from '../../services/formulario-service';
import { Orcamento } from '../../DTOs/Orcamento';
import { OrcamentoMapper } from '../../services/orcamento-mapper';
import { Verificacoes } from '../../services/verificacoes';
import { CurrencyPipe, NgClass } from '@angular/common';
import { Backend } from '../../services/backend';
import { AtualizarValidators } from '../../services/atualizar-validators';
import { CabecalhoComponent } from "../../components/cabecalho-component/cabecalho-component";
import { OrcamentoController } from './orcamento-controller';
import { ActivatedRoute, Router } from '@angular/router';
import { ClienteController } from '../clientes-page/cliente-controller';
import { DatePipe } from '@angular/common';

@Component({
   selector: 'app-orcamentos-page',
   imports: [ReactiveFormsModule, CurrencyPipe, CabecalhoComponent, DatePipe, NgClass],
   templateUrl: './orcamentos-page.html',
   styleUrl: './orcamentos-page.css',

})
export class OrcamentosPage implements OnInit, OnDestroy, AfterViewInit {

   //dependencies
   localstorageService: LocalstorageService;
   formularioService: FormularioService;
   orcamentoMapper: OrcamentoMapper;
   verificacoes: Verificacoes;
   backend: Backend;
   cdr: ChangeDetectorRef;
   atualizarValidators: AtualizarValidators;
   orcamentoController: OrcamentoController;
   activatedRoute: ActivatedRoute;
   clienteController: ClienteController;
   router: Router;

   //elementos HTML
   @ViewChild('formularioElement') formularioElement: ElementRef;
   @ViewChild('elementoQueContemScrollHorizontalDosOrcamentos') elementoQueContemScrollHorizontalDosOrcamentos: ElementRef;

   //formulario
   formularioInsano!: FormGroup;
   formArray!: FormArray;
   itensFormulario!: AbstractControl[];
   destruidorSubscribe = new Subject<void>();
   orcamento: Orcamento = new Orcamento();
   formControlmotivoCancelamento!: FormControl;
   formControlTipoServico!: FormControl;

   //filtros
   filtroPesquisaPorTituloOrcamento!: FormControl;
   filtroPesquisaPorNomeCliente!: FormControl;
   filtroStatus!: FormControl;

   //mobile
   versaoMobileAtiva = signal<boolean>(false);

   //request params de URL
   modoEdicaoOrcamento = signal(false);
   idClienteSelecionado = signal<number | null>(null);

   //sort
   campoParaOrdenar = signal<string>('id');
   ascOuDesc = signal<string>('DESC');
   veioDeClientes = signal<boolean>(false);

   //destacar linha do orcamento
   orcamentoDestacado = signal<number | null>(null);

   //exibir modal
   exibirModalConfirmCancelamento = signal<boolean>(false);

   //variables de erro
   adicionarItemDesabilitado = signal<boolean>(false);
   exibirMensagemErroAdicionarItem = signal<boolean>(false);
   exibirModalAdicionarOrcamento = signal<boolean>(false);
   exibirMensagemParcelas = signal<boolean>(false);
   exibirErroServidorDesligado = signal<boolean>(false);
   exibirMensagem0Itens = false;
   exibirConteudo3Pontinhos = signal<boolean>(false);
   exibirModalConfirmarDelete = signal<boolean>(false);
   modoEditarAtivado = signal<boolean>(false);
   paginaCarregando = signal<boolean>(false);
   clienteIdNaoExiste = signal<boolean>(true);
   idClienteNaoPodeSerAlterado = signal<boolean>(false);
   exibirAlertaSucesso = signal<boolean>(false);
   mensagemSucesso = signal<string>('');

   //variables armazenar informacoes do back
   orcamentosDaPaginaAtual = signal<any[]>([]);
   paginaAtual = signal<number>(0);
   totalPaginas = signal<number>(0);
   totalOrcamentos = signal<number>(0);
   quantidadeOrcamentosPorPagina = signal<number>(10);
   orcamentoSelecionado = signal<any>({});
   idDoProximoOrcamento = signal<number>(0); //alterar valor para 1 quando subir na cloud
   loading = signal<boolean>(false);


   //scroll igual no mobile
   private dragInitialized = false;


   // motivos do cancelamento
   motivosCancelamento = [
      { label: 'Muito caro', valueParaSalvarNoBanco: 'MUITO_CARO' },
      { label: 'Prazo Longo', valueParaSalvarNoBanco: 'PRAZO_LONGO' },
      { label: 'Forma de pagamento', valueParaSalvarNoBanco: 'FORMA_PAGAMENTO' },
      { label: 'Outro', valueParaSalvarNoBanco: 'OUTRO' }
   ];

   //tipos do orcamento
   tiposServico = [
      { label: 'Móvel Planejado', valueParaSalvarNoBanco: 'MOVEL_PLANEJADO' },
      { label: 'Pintura', valueParaSalvarNoBanco: 'PINTURA' },
      { label: 'Aplicação de fórmica', valueParaSalvarNoBanco: 'FORMICA' },
      { label: 'Regulagem / Serviço na casa do cliente', valueParaSalvarNoBanco: 'REGULAGEM' },
   ];



   //constructor
   constructor(
      localstorageService: LocalstorageService,
      formularioService: FormularioService,
      orcamentoMapper: OrcamentoMapper,
      verificacoes: Verificacoes,
      backend: Backend,
      cdr: ChangeDetectorRef,
      atualizarValidators: AtualizarValidators,
      elementRef: ElementRef,
      formularioElement: ElementRef,
      orcamentoController: OrcamentoController,
      activatedRoute: ActivatedRoute,
      clienteController: ClienteController,
      elementoQueContemScrollHorizontalDosOrcamentos: ElementRef,
      router: Router

   ) {
      this.localstorageService = localstorageService;
      this.formularioService = formularioService;
      this.orcamentoMapper = orcamentoMapper;
      this.verificacoes = verificacoes;
      this.backend = backend;
      this.cdr = cdr;
      this.atualizarValidators = atualizarValidators;
      this.formularioElement = formularioElement;
      this.orcamentoController = orcamentoController;
      this.activatedRoute = activatedRoute;
      this.clienteController = clienteController;
      this.elementoQueContemScrollHorizontalDosOrcamentos = elementoQueContemScrollHorizontalDosOrcamentos;
      this.router = router;
   }


   // ==================================== lifecycle ====================================
   ngOnInit(): void {
      //let dadosDoLocalStorage: number = this.localstorageService.getQuantidadeItensSalvos();
      //gerando os formGroup e formControl
      this.formularioInsano = this.formularioService.gerarFormulario(1);
      this.filtroPesquisaPorTituloOrcamento = this.formularioService.gerarFormControlPesquisaPorTitulo();
      this.filtroPesquisaPorNomeCliente = this.formularioService.gerarNovoFormControl();
      this.filtroStatus = this.formularioService.gerarNovoFormControl();
      this.formControlmotivoCancelamento = this.formularioService.gerarNovoFormControl();
      this.formControlTipoServico = this.formularioService.gerarNovoFormControl();


      //this.atualizarVariablesDeArrayQueSaoExibidasNoHtml();
      //this.localstorageService.pegarDadosLocalStorageEArmazenarNoFormulario(this.formularioInsano);
      //this.orcamentoMapper.copiarDadosDoFormularioParaOrcamento(this.formularioInsano.value, this.orcamento);

      this.atualizarVariablesDeExibir();
      this.ligarObservadores();

      this.atualizarValidators.atualizarValidatorsGeral(
         this.formularioInsano,
         this.orcamento.getSubtotal(),
         this.orcamento.getTotal()
      );

      this.formularioInsano.markAllAsTouched();


      //na pagina de clientes, usuario clicou em 'criar orcamento'
      //Ou seja, ele informou um query param para abrirmos o modal
      this.verificarSeOrcamentoFoiAcionadoPelaPaginaDeClientes();
      this.carregarOrcamentosDaPaginaAtual();


      //mobile
      this.verificarResponsividade();



   }

   ngAfterViewInit(): void {

      this.scrollHorizontalLikeMobile();
      this.scrollVerticalLikeMobile();
   }


   ngOnDestroy(): void {
      this.destruidorSubscribe.next();
      this.destruidorSubscribe.complete();
      this.localstorageService.armazenarOrcamentoLocalStorage(this.formularioInsano);
   }




   // ==================================== mobile ====================================
   verificarResponsividade() {
      const isMobile = window.innerWidth < 1800;

      // só atualiza se mudou (evita re-render atoa)
      this.versaoMobileAtiva.set(isMobile);

      console.log("ta no mobile?");
      console.log(isMobile);


   }

   controlarScrollBody() {
      const algumModalAberto =
         this.exibirModalAdicionarOrcamento() ||
         this.exibirModalConfirmarDelete() ||
         this.exibirModalConfirmCancelamento();

      if (algumModalAberto) {
         document.body.classList.add('no-scroll');
      } else {
         document.body.classList.remove('no-scroll');
      }
   }






   // ------------------------------ observadores ------------------------------
   ligarObservadores() {
      this.observarMudancasNoCampoDesconto();
      this.observarMudancasNoPagamento(); // Novo método unificado
      this.observarMudancasNoCampoPrazoEntrega();
      this.observarMudancasNoFormulario();
      this.observarMudancasNosItens();
      this.observarMudancasNoCampoCliente();
      this.observarMudancasNoFiltroDeTituloOrcamento();
      this.observarMudancasNoFiltroNomeCliente();
      this.observarMudancasNoFiltroStatus();
   }

   observarMudancasNoPagamento() {
      const campos = ['sinal', 'parcelas'];

      campos.forEach(campo => {
         this.formularioInsano.get(campo)?.valueChanges
            .pipe(takeUntil(this.destruidorSubscribe))
            .subscribe(value => {
               const totalDisponivel = this.orcamento.getTotal();

               // --- TRAVA DO SINAL (Reset para 0) ---
               if (campo === 'sinal' && value > totalDisponivel) {
                  this.formularioInsano.get('sinal')?.patchValue(0, { emitEvent: false });
               }

               // --- TRAVA DAS PARCELAS (Reset para 1 se > 12) ---
               if (campo === 'parcelas' && value > 12 || value < 0) {
                  this.formularioInsano.get('parcelas')?.patchValue(1, { emitEvent: false });
                  // Atualizamos a variável local para a lógica de UI abaixo não usar o valor antigo (>12)
                  value = 1;
               }

               // 1. Chamar o seu serviço de validação
               this.atualizarValidators.atualizarValidatorsPagamento(this.formularioInsano, totalDisponivel);

               // 2. Forçar o outro campo a validar também
               const outroCampo = campo === 'sinal' ? 'parcelas' : 'sinal';
               this.formularioInsano.get(outroCampo)?.updateValueAndValidity({ emitEvent: false });

               // 3. UI Updates
               const qtdParcelas = this.formularioInsano.get('parcelas')?.value || 0;
               this.exibirMensagemParcelas.set((qtdParcelas >= 1));

               this.cdr.detectChanges();
            });
      });
   }

   observarMudancasNoCampoDesconto() {
      this.formularioInsano.get('desconto')?.valueChanges
         .pipe(takeUntil(this.destruidorSubscribe))
         .subscribe(value => {
            let subtotal = this.orcamento.getSubtotal();
            let valorInput = value || 0;
            if (valorInput > subtotal || valorInput < 0) {
               // Ultrapassou? Reseta o input e o objeto na hora.
               this.formularioInsano.get('desconto')?.setValue(1, { emitEvent: false });
            }
            this.atualizarValidators.atualizarValidatorsDesconto(this.formularioInsano, subtotal);
            this.cdr.detectChanges();
         });
   }

   observarMudancasNoCampoPrazoEntrega() {
      this.formularioInsano.get('prazo_entrega')?.valueChanges
         .pipe(takeUntil(this.destruidorSubscribe))
         .subscribe(value => {
            if (value < 0) {
               this.formularioInsano.get('prazo_entrega')?.setValue(0, { emitEvent: false });
            }
            // Chama o validador que olha o valor
            this.atualizarValidators.atualizarValidatorsPrazoEntrega(this.formularioInsano);
            this.cdr.detectChanges();
         });
   }


   observarMudancasNosItens() {
      let formArray = this.formularioInsano.get('itens') as FormArray;

      formArray.controls.forEach((control) => {

         ['quantidade', 'valor_unit'].forEach((campo) => {

            control.get(campo)?.valueChanges
               .pipe(takeUntil(this.destruidorSubscribe))
               .subscribe(value => {

                  let valorNumerico = Number(value);

                  // 🔥 Backspace / vazio / inválido
                  if (value === null || value === '' || isNaN(valorNumerico)) {
                     valorNumerico = 0;
                  }

                  // 🔥 Negativo
                  if (valorNumerico < 0) {
                     valorNumerico = 1;
                  }

                  // 🔥 Atualiza sem loop
                  control.get(campo)?.setValue(valorNumerico, { emitEvent: false });

                  // 🔥 Revalida desconto
                  this.atualizarValidators.atualizarValidatorsDesconto(
                     this.formularioInsano,
                     this.orcamento.getSubtotal()
                  );

                  this.resetarDescontoESinalSeUltrapassarem();
               });

         });

      });
   }


   observarMudancasNoFormulario() {
      this.formularioInsano.valueChanges.pipe(takeUntil(this.destruidorSubscribe))
         .subscribe(values => {
            this.orcamentoMapper.copiarDadosDoFormularioParaOrcamento(values, this.orcamento);

         });
   };

   observarMudancasNoCampoCliente() {

      this.formularioInsano.get('cliente')?.valueChanges
         .pipe(takeUntil(this.destruidorSubscribe))
         .subscribe(() => {


            this.clienteIdNaoExiste.set(true);

         })


   }

   observarMudancasNoFiltroDeTituloOrcamento() {
      this.filtroPesquisaPorTituloOrcamento.valueChanges
         .pipe(
            takeUntil(this.destruidorSubscribe),
            debounceTime(300)
         )
         .subscribe(value => {
            // 1. Volta para primeira página
            this.paginaAtual.set(0);

            // 2. (opcional, mas recomendado) guarda o filtro em signal se você usa isso
            // this.filtroTitulo.set(value);

            // 3. Recarrega os dados com o novo filtro
            this.carregarOrcamentosDaPaginaAtual();



         });
   }


   observarMudancasNoFiltroNomeCliente() {
      this.filtroPesquisaPorNomeCliente.valueChanges
         .pipe(
            takeUntil(this.destruidorSubscribe),
            debounceTime(300)
         )
         .subscribe(value => {
            // 1. Volta para primeira página
            this.paginaAtual.set(0);

            // 2. (opcional, mas recomendado) guarda o filtro em signal se você usa isso
            // this.filtroTitulo.set(value);

            // 3. Recarrega os dados com o novo filtro
            this.carregarOrcamentosDaPaginaAtual();


         });
   }



   observarMudancasNoFiltroStatus() {
      this.filtroStatus.valueChanges
         .pipe(
            takeUntil(this.destruidorSubscribe)
         )
         .subscribe(value => {

            this.paginaAtual.set(0);
            this.carregarOrcamentosDaPaginaAtual();

         });
   }



   // ------------------------------ outros methods ------------------------------
   adicionarItem() {
      this.formularioService.adicionarNovoFormGroupItem(this.formularioInsano);
      this.atualizarVariablesDeArrayQueSaoExibidasNoHtml();
      this.atualizarVariablesDeExibir();

      // Religamos os observadores para incluir o novo item
      this.observarMudancasNosItens();
   }

   removerItem(index: number) {
      this.formularioService.removerFormGroupItem(this.formArray, index);
      this.atualizarVariablesDeArrayQueSaoExibidasNoHtml();

      // Recalcula após remoção
      let novoSubtotal = this.orcamento.getSubtotal();
      let novoTotal = this.orcamento.getTotal();

      // Zera desconto se ultrapassou o novo subtotal
      let descontoAtual = this.formularioInsano.get('desconto')?.value || 0;

      if (descontoAtual > novoSubtotal) {
         this.formularioInsano.get('desconto')?.setValue(0); // sem emitEvent: false
      }

      // Zera sinal se ultrapassou o novo total
      let sinalAtual = this.formularioInsano.get('sinal')?.value || 0;
      if (sinalAtual > novoTotal) {
         this.formularioInsano.get('sinal')?.setValue(0); // sem emitEvent: false
      }

      // Atualiza validators com os novos valores
      this.atualizarValidators.atualizarValidatorsGeral(
         this.formularioInsano,
         novoSubtotal,
         novoTotal
      );

      this.exibirMensagemErroAdicionarItem.set(false);
      if (!this.temItens) this.exibirMensagem0Itens = true;
      this.observarMudancasNosItens();
   }



   limitarQuantidadeDeDigitos(
      formControlNameQueAconteceu: string,
      valorInputado: string,
      quantidadeCharacteresPermitido: number,
      indexDaArrayRepresentando1FormGroup?: number | undefined
   ) {
      let ultrapassou: boolean = this.verificacoes.limiteDeCharacteresDigitado(valorInputado, quantidadeCharacteresPermitido);
      if (ultrapassou) {
         this.formularioService.removerCharacteresAmaisDoFormControl(
            this.formularioInsano,
            this.itensFormulario,
            formControlNameQueAconteceu,
            valorInputado,
            quantidadeCharacteresPermitido,
            indexDaArrayRepresentando1FormGroup
         );
      }
   }

   limitarQuantidadeDeRowsECharacteres(evento: Event, limiteRows: number, quantidadeCharacteresPorRow: number) {
      let teclaApertada = evento as KeyboardEvent;
      let texArea = teclaApertada.target as HTMLTextAreaElement;
      let limiteAtingido: boolean = this.verificacoes.limiteDeRowsAtingido(texArea.value, limiteRows);
      if (limiteAtingido && teclaApertada.key == 'Enter') {
         teclaApertada.preventDefault();
      }
   }



   // ------------------------------ conteudo 3 pontinhos  ------------------------------
   abrirConteudo3Pontinhos(evento: Event, orcamentoFullDTo: any) {


      evento.stopPropagation();



      // Se o menu JÁ ESTÁ aberto para este mesmo cliente, a intenção é FECHAR
      if (this.exibirConteudo3Pontinhos() && this.orcamentoSelecionado().id === orcamentoFullDTo.id) {
         this.exibirConteudo3Pontinhos.set(false);
      } else {
         // Caso contrário, seleciona o novo cliente e abre o menu
         //tem q ser nessa ordem
         this.orcamentoSelecionado.set(orcamentoFullDTo);
         this.exibirConteudo3Pontinhos.set(true);

         //posicionamos o scroll melhor para o conteudo dos 3 pontinhos nao ficar escondido
         // this.scrollarConteudo3Pontinhos();
      }



   }

   fecharConteudo3Pontinhos() {
      this.exibirConteudo3Pontinhos.set(false);
   }


















   // ------------------------ scroll ------------------------
   voltarScrollParaInicio() {
      this.elementoQueContemScrollHorizontalDosOrcamentos.nativeElement.scrollTo({
         left: 0,
         top: 0,
         behavior: 'smooth'
      });
   }

   scrollarParaTopo() {
      this.elementoQueContemScrollHorizontalDosOrcamentos.nativeElement.scrollTo({
         top: 0,
         behavior: 'smooth'
      });
   }








   // ------------------------ scrollar igual no mobile ------------------------
   scrollHorizontalLikeMobile() {
      const el = this.elementoQueContemScrollHorizontalDosOrcamentos.nativeElement;

      let isDragging = false;
      let startX = 0;
      let scrollLeft = 0;

      el.style.cursor = 'grab';
      el.style.userSelect = 'none';

      el.addEventListener('mousedown', (e: MouseEvent) => {
         isDragging = true;
         el.style.cursor = 'grabbing';

         startX = e.clientX;
         scrollLeft = el.scrollLeft;
      });

      document.addEventListener('mouseup', () => {
         isDragging = false;
         el.style.cursor = 'grab';
      });

      el.addEventListener('mousemove', (e: MouseEvent) => {
         if (!isDragging) return;

         const x = e.clientX;
         const walk = (x - startX) * 1.5;

         el.scrollLeft = scrollLeft - walk;
      });
   }


   scrollVerticalLikeMobile() {
      const el = this.elementoQueContemScrollHorizontalDosOrcamentos.nativeElement;

      let isDragging = false;
      let startY = 0;
      let scrollTop = 0;

      el.style.cursor = 'grab';
      el.style.userSelect = 'none';

      el.addEventListener('mousedown', (e: MouseEvent) => {
         isDragging = true;
         el.style.cursor = 'grabbing';

         startY = e.clientY;
         scrollTop = el.scrollTop;
      });

      document.addEventListener('mouseup', () => {
         isDragging = false;
         el.style.cursor = 'grab';
      });

      el.addEventListener('mousemove', (e: MouseEvent) => {
         if (!isDragging) return;

         const y = e.clientY;
         const walk = (y - startY) * 1.5;

         el.scrollTop = scrollTop - walk;
      });
   }
















   // ------------------------------- backend -------------------------------
   criarOrcamento(): void {
      this.formularioInsano.markAllAsTouched();

      if (
         this.formularioInsano.valid &&
         this.temItens &&
         !this.clienteIdNaoExiste() &&
         !this.loading()
      ) {
         this.loading.set(true);
         this.exibirErroServidorDesligado.set(false);

         let dadosFormulario = this.formularioInsano.getRawValue();

         this.orcamentoController.criarOrcamento(dadosFormulario)
            .pipe(takeUntil(this.destruidorSubscribe))
            .subscribe({
               next: response => {

                  //1, Atualizamos o loading e fechamos o modal
                  this.loading.set(false); //remover depois
                  this.fecharModalCriarOrcamento();

                  // 1. exibir alerta sucesso
                  this.exibirAlertaSucesso.set(true);
                  this.mensagemSucesso.set('Orçamento criado com sucesso!');
                  setTimeout(() => {
                     this.exibirAlertaSucesso.set(false);
                  }, 2500);

                  // 3. resetamos os filtros
                  this.resetarFiltrosEVoltarParaPrimeiraPagina();
                  this.carregarOrcamentosDaPaginaAtual();

                  // voltamos a barra horizontal pro começo
                  //this.voltarScrollParaInicio();



                  // 🔥 highlight
                  const idCriado = response.body.id;
                  this.destacarOrcamento(idCriado);




                  this.cdr.detectChanges();
               },

               error: err => {

                  this.exibirErroServidorDesligado.set(true);
                  this.loading.set(false);
                  this.cdr.detectChanges();
               }
            });
      }
   }

   visualizarPDF(orcamento: any) {

      this.paginaCarregando.set(true);
      this.exibirAlertaSucesso.set(false);


      this.backend.gerarPDF(orcamento).subscribe({
         next: (response) => {
            if (response.body) {


               // O spinner continua rodando aqui até os 2 segundos acabarem
               setTimeout(() => {

                  // 1. Criamos a URL temporária a partir do binário recebido
                  let file = new Blob([response.body!], { type: 'application/pdf' });
                  let fileURL = URL.createObjectURL(file);

                  // 2. Abrimos em uma nova aba
                  window.open(fileURL, '_blank');

                  this.paginaCarregando.set(false);

                  // Opcional: Se quiser baixar, a lógica do link deve ser criada aqui dentro também
                  /*
                  const link = document.createElement('a');
                  link.href = fileURL;
                  link.download = `orcamento_${orcamento.id}.pdf`;
                  link.click();
                  */
               }, 600); // 2 segundos de suspense
            }
         },
         error: (err) => {
            const reader = new FileReader();
            reader.onload = () => console.error('Mensagem backend:', reader.result);
            reader.readAsText(err.error);
         }
      });
   }


   deletarOrcamento() {

      let orcamentoId = this.orcamentoSelecionado().id;

      if (orcamentoId) {
         this.orcamentoController.deletarOrcamento(orcamentoId).subscribe({
            next: (res) => {


               // 2. Carregamos a lista de orcamentos
               this.carregarOrcamentosDaPaginaAtual();

               // 3. mensagem de sucesso de delete
               this.exibirAlertaSucesso.set(true);
               this.mensagemSucesso.set('Deletado com sucesso!');
               setTimeout(() => {
                  this.exibirAlertaSucesso.set(false)

               }, 2500);


               this.fecharModalConfirmarDelete();

               // 4. atualizmos o cliente selecionado
               this.orcamentoSelecionado.set(null);





            },
            error: (err) => {
               console.log("erro => ", err);
            }
         });
      }
   }


   carregarOrcamentosDaPaginaAtual() {
      let tituloFiltrado = this.filtroPesquisaPorTituloOrcamento.value;
      let nomeClienteFiltrado = this.filtroPesquisaPorNomeCliente.value;
      let statusFiltrado = this.filtroStatus.value;

      // Iniciamos com página 0 e um tamanho padrão (ex: 10)
      this.orcamentoController.listarOrcamentos(this.paginaAtual(), this.quantidadeOrcamentosPorPagina(), tituloFiltrado, nomeClienteFiltrado, statusFiltrado, this.campoParaOrdenar(), this.ascOuDesc()).subscribe({
         next: (response) => {

            let orcamentosVindosDoBanco = response.body.content;

            // 1. Pegamos numero de elementos e numero de paginas
            this.totalOrcamentos.set(response.body.totalElements);
            this.totalPaginas.set(response.body.totalPages);

            // Atualizamos os orçamentos da pagina atual
            this.orcamentosDaPaginaAtual.set(orcamentosVindosDoBanco);



         },
         error: (err) => {
            this.exibirErroServidorDesligado.set(true);
            const msg = err.error?.errorMessage;

            console.log(err);

         }
      });
   }


   buscarClientePorId() {
      let control = this.formularioInsano.get('cliente');
      let id = control?.value;


      this.clienteController.buscarPorId(id).subscribe({
         //importante lembrar.... sempre que o formControl eh alterado, todos os validators que setamos sao religados.
         //Por isso que ao alterar o valor do campo 'id cliente' o erro ja 'popa' novamente. Sacou?

         //deu bom, achou o cliente..... removemos todos os erros desse campo e o formulario fica válido
         next: (response) => {
            // DEU BOM: Removemos TODOS os erros (inclusive o clientePendente)
            control?.setErrors(null);
            this.clienteIdNaoExiste.set(false);
         },
         error: (err) => {
            // DEU RUIM: Forçamos o erro a continuar lá
            control?.setErrors({ clientePendente: true });
            this.clienteIdNaoExiste.set(true);
         }
      });
   }


   editarOrcamento() {
      // 1. Marca tudo como tocado para exibir erros de validação no HTML
      this.formularioInsano.markAllAsTouched();

      // 2. Validação completa (igual ao criar)
      if (
         this.formularioInsano.valid &&
         this.temItens &&
         !this.loading() &&
         !this.clienteIdNaoExiste()
      ) {
         this.loading.set(true);
         this.exibirErroServidorDesligado.set(false);

         // 3. Pega os dados (getRawValue garante que campos disabled, como o ID do cliente, sejam incluídos)
         let dadosParaAtualizar = this.formularioInsano.getRawValue();
         let idOrcamento = this.orcamentoSelecionado().id;

         // 4. Chamada ao Controller
         this.orcamentoController.editarOrcamento(idOrcamento, dadosParaAtualizar)
            .pipe(takeUntil(this.destruidorSubscribe)) // Importante para evitar memory leak
            .subscribe({

               //tudo certinho
               next: (res) => {
                  this.loading.set(false);

                  this.fecharModalCriarOrcamento();

                  // 2. exibe alerta de sucesso
                  this.exibirAlertaSucesso.set(true);
                  this.mensagemSucesso.set('Orçamento atualizado com sucesso!');

                  setTimeout(() => {
                     this.exibirAlertaSucesso.set(false);
                  }, 2500);

                  this.carregarOrcamentosDaPaginaAtual();

                  // 🔥 highlight
                  this.destacarOrcamento(this.orcamentoSelecionado().id);

                  this.cdr.detectChanges();
               },
               error: (err) => {
                  console.error('Erro ao editar:', err);
                  this.exibirErroServidorDesligado.set(true);
                  this.loading.set(false);
                  this.cdr.detectChanges();
               }
            });
      } else {
         // Caso caia aqui, o 'markAllAsTouched' já fez o serviço de mostrar os erros no formulário
         console.log("Formulário inválido ou sem itens");

         if (!this.temItens) {
            this.exibirMensagem0Itens = true;
         }
      }
   }




   // status
   aprovarOrcamento() {
      let orcamentoId = this.orcamentoSelecionado().id; //o orcamentoSelecionado eh setado na hora que o usuario clcia nos 3 pontinhos
      let statusAprovado = 'aprovado';



      this.orcamentoController.alterarStatus(orcamentoId, statusAprovado, null)
         .pipe(takeUntil(this.destruidorSubscribe))
         .subscribe(() => {
            this.carregarOrcamentosDaPaginaAtual();
            this.destacarOrcamento(orcamentoId);

            this.router.navigate(['/pedidos'], {
               state: { orcamentoIdState: orcamentoId }
            });

         });
   }




   reprovarOrcamento() {
      let orcamentoId = this.orcamentoSelecionado().id; //o orcamentoSelecionado eh setado na hora que o usuario clcia nos 3 pontinhos
      let statusReprovado = 'recusado';
      let motivoCancelamento = this.formControlmotivoCancelamento.value;


      //tudo certinho...
      if (motivoCancelamento != null && motivoCancelamento != '') {




         this.orcamentoController.alterarStatus(orcamentoId, statusReprovado, motivoCancelamento)
            .pipe(takeUntil(this.destruidorSubscribe))
            .subscribe({
               next: () => {
                  this.carregarOrcamentosDaPaginaAtual();
                  this.destacarOrcamento(orcamentoId);
                  this.fecharModalInformarMotivoCancelamento();
               },
               error: (err) => {
                  console.error('Erro ao reprovar orçamento:', err);
                  // aqui você pode exibir um alerta de erro se quiser
               }
            });



      }




   }




   buscarProximoIdDaSequencia() {
      this.orcamentoController.buscarProximoIdDaSequencia().subscribe({
         next: (id) => {
            this.idDoProximoOrcamento.set(id);
         },
         error: (err) => console.error('Não foi possível buscar o próximo ID', err)
      });
   }


   // ----------------------------------------- auxiliares ----------------------------------

   preencherFormularioComOrcamentoParaEditar(orcamento: any) {
      this.formArray.clear();

      let formArray = this.formularioInsano.get('itens') as FormArray;

      orcamento.itens.forEach((item: any) => {
         // 1. Criamos um formGroup para cada item do orcamento
         this.formularioService.adicionarNovoFormGroupItem(this.formularioInsano);
         // 2. Pega o último item adicionado (que acabou de ser criado)
         // E inputa os valores do banco dentro deles... quantidade, valor unit e subtotal
         let itemRecemCriado = formArray.at(formArray.length - 1);

         itemRecemCriado.patchValue({
            titulo_item: item.titulo_item,
            quantidade: item.quantidade,
            valor_unit: item.valor_unit
         });

      });

      // 3. Preenche os campos simples
      this.formularioInsano.patchValue({
         titulo: orcamento.titulo || '',
         desconto: orcamento.desconto || 0,
         sinal: orcamento.sinal || 0,
         parcelas: orcamento.parcelas || 1,
         prazo_entrega: orcamento.prazo_entrega || 0,
         observacao: orcamento.observacao || '',
         tipoServico: orcamento.tipoServicoEnumCru || '' //PEGA O VALOR DO ENUM CRU

         // cliente já foi bloqueado acima, então não mexemos nele
      });

      // Atualiza as variáveis que o HTML usa
      this.atualizarVariablesDeArrayQueSaoExibidasNoHtml();
      this.atualizarVariablesDeExibir();

      // Força atualização visual
      this.cdr.detectChanges();
   }

   limparFormulario() {

      if (this.loading() == false) {

         //caso tenha chamado o limpar() dentro do cliente especifico
         let idCliente = this.formularioInsano.getRawValue().cliente;

         this.formularioInsano = this.formularioService.gerarFormulario(0);
         this.orcamento = new Orcamento();
         this.atualizarVariablesDeArrayQueSaoExibidasNoHtml();
         this.orcamentoMapper.copiarDadosDoFormularioParaOrcamento(this.formularioInsano.value, this.orcamento);
         this.atualizarVariablesDeExibir();
         this.ligarObservadores();
         this.atualizarValidators.atualizarValidatorsGeral(
            this.formularioInsano,
            this.orcamento.getSubtotal(),
            this.orcamento.getTotal()
         );
         this.clienteIdNaoExiste.set(true)



         //O campo do cliente permanece
         if (this.idClienteNaoPodeSerAlterado()) {
            if (idCliente) {
               this.alterarCampoClienteIdEBloquear(idCliente);
            }
         }



         this.formularioElement.nativeElement.scrollTo({
            top: 0,
            behavior: 'smooth'
         });
      }

   }

   verificarSeOrcamentoFoiAcionadoPelaPaginaDeClientes() {
      this.activatedRoute.queryParamMap.subscribe(params => {
         let abrirModalParam = params.get('abrir_modal_cadastrar_orcamento');
         let idClienteParam = params.get('id_cliente_selecionado');

         if (abrirModalParam == "true") {
            this.veioDeClientes.set(true);

            this.abrirModalCriarOrcamento();
            this.idClienteNaoPodeSerAlterado.set(true);


            if (idClienteParam !== null) {
               this.alterarCampoClienteIdEBloquear(idClienteParam); //aki que setamos o valor do cliente #id que vai ser enviado na requisicao

               //buscamos o nome do cliente do banco
               let idClienteAsNumber = Number(idClienteParam);

               this.clienteController.buscarPorId(idClienteAsNumber).subscribe(res => {
                  console.log('dsaoasdoasdoasdkasdkoasdkokoasdkoasdkodas:');

                  console.log(res.body.nome);

                  this.orcamentoSelecionado.set({
                     ...this.orcamentoSelecionado(),
                     nomeCliente: res.body.nome
                  });
               });
            }
         }
      });
   }


   atualizarVariablesDeArrayQueSaoExibidasNoHtml() {
      let itensFormArray: FormArray = this.formularioInsano.get('itens') as FormArray;
      this.formArray = itensFormArray;
      this.itensFormulario = itensFormArray.controls;
   }

   atualizarVariablesDeExibir(): void {
      this.exibirMensagemErroAdicionarItem.set(false);
      this.exibirMensagemParcelas.set((this.formularioInsano.get('parcelas')?.value >= 1));
      this.exibirErroServidorDesligado.set(false);
      this.exibirMensagem0Itens = false;
      //this.adicionarItemDesabilitado = (this.itensFormulario.length === 6);
   }


   get temItens(): boolean {
      return this.itensFormulario.length > 0;
   }


   resetarDescontoESinalSeUltrapassarem() {
      let novoSubtotal = this.orcamento.getSubtotal();
      let novoTotal = this.orcamento.getTotal();

      let descontoAtual = this.formularioInsano.get('desconto')?.value || 0;
      if (descontoAtual > novoSubtotal) {
         this.formularioInsano.get('desconto')?.setValue(0);
      }

      let sinalAtual = this.formularioInsano.get('sinal')?.value || 0;
      if (sinalAtual > novoTotal) {
         this.formularioInsano.get('sinal')?.setValue(0);
      }
   }


   // ------------------------ navegacao ------------------------
   irParaPaginaDeClientesComEsseClienteEspecifico(idCliente: number) {
      // Navega para a rota de clientes passando o ID como parâmetro
      this.router.navigate(['/clientes'], { queryParams: { id: idCliente } });
   }




   // ------------------------ modal criar orcamento ------------------------
   abrirModalCriarOrcamento() {

      this.limparFormulario();
      this.buscarProximoIdDaSequencia();

      this.exibirModalAdicionarOrcamento.set(true);
      this.modoEditarAtivado.set(false);

      //remover ou nao o scrol do body se tiver no mobile
      this.controlarScrollBody();

   }

   fecharModalCriarOrcamento() {
      this.exibirModalAdicionarOrcamento.set(false);
      this.idClienteNaoPodeSerAlterado.set(false);
      this.limparFormulario();

      //remover ou nao o scrol do body se tiver no mobile
      this.controlarScrollBody();
   }

   alterarCampoClienteIdEBloquear(clienteId: string) {
      let formControl = this.formularioInsano.get('cliente');

      // 1. Alteramos o valor do campo sem disparar o observador (para não invalidar o que estamos validando agora)
      formControl?.setValue(clienteId, { emitEvent: false });

      // 2. Limpamos os erros e liberamos o Signal
      formControl?.setErrors(null);
      this.clienteIdNaoExiste.set(false);

      // 3. Bloqueamos o campo
      // Isso desabilita o input no HTML e impede que o valor seja alterado.
      // Importante: Campos desabilitados normalmente são excluídos do 'this.form.value', 
      // mas o 'getRawValue()' que você já usa no criarOrcamento() pega ele sem problemas!
      formControl?.disable({ emitEvent: false });
   }


   abrirModalEditarOrcamento(orcamento: any) {
      let clienteId = orcamento.clienteId;

      //1. Abre o modal
      this.abrirModalCriarOrcamento();

      //2. Bloqueia o campo de cliente
      this.alterarCampoClienteIdEBloquear(clienteId);
      this.idClienteNaoPodeSerAlterado.set(true);
      this.modoEditarAtivado.set(true);

      //3. inputamos os dados do orcamento a ser editado no formulario
      this.preencherFormularioComOrcamentoParaEditar(orcamento);

      //remover ou nao o scrol do body se tiver no mobile
      this.controlarScrollBody();

   }

   // ----------------------------------- modal confirmar delete -----------------------------------
   abrirModalConfirmarDelete() {
      this.exibirModalConfirmarDelete.set(true);
      //remover ou nao o scrol do body se tiver no mobile
      this.controlarScrollBody();
   }


   fecharModalConfirmarDelete() {
      this.exibirModalConfirmarDelete.set(false);
      //remover ou nao o scrol do body se tiver no mobile
      this.controlarScrollBody();

   }


   // ----------------------------------- modal informar motivo cancelamento -----------------------------------
   abrirModalInformarMotivoCancelamento() {
      this.exibirModalConfirmCancelamento.set(true);
      //remover ou nao o scrol do body se tiver no mobile
      this.controlarScrollBody();
   }

   fecharModalInformarMotivoCancelamento() {
      this.exibirModalConfirmCancelamento.set(false);
      //remover ou nao o scrol do body se tiver no mobile
      this.controlarScrollBody();
   }

   // ------------------------ paginacao ------------------------

   proximaPagina() {
      // 1. Verificamos se ainda existem páginas para avançar
      if (this.paginaAtual() + 1 < this.totalPaginas()) {
         // 2. Aumenta o contador
         this.paginaAtual.update(valor => valor + 1);
         // 3. Chama o método que você já criou para buscar os dados

         this.carregarOrcamentosDaPaginaAtual();
         this.scrollarParaTopo();


      }



   }

   paginaAnterior() {
      // 1. Só volta se a página atual for maior que 0
      if (this.paginaAtual() > 0) {
         // 2. Diminui o contador
         this.paginaAtual.update(value => value - 1);;

         // 3. Busca os dados da página anterior
         this.carregarOrcamentosDaPaginaAtual();
         this.scrollarParaTopo();
      }


   }

   get idDoPrimeiroOrcamentoDaPaginaAtual(): number {
      if (this.totalOrcamentos() === 0) return 0;
      return (this.paginaAtual() * this.quantidadeOrcamentosPorPagina()) + 1;
   }

   get idDoUltimoOrcamentoDaPaginaAtual(): number {
      let calculado = (this.paginaAtual() + 1) * this.quantidadeOrcamentosPorPagina();
      return calculado > this.totalOrcamentos() ? this.totalOrcamentos() : calculado;
   }

   resetarFiltrosEVoltarParaPrimeiraPagina() {
      this.paginaAtual.set(0);

      //reset dos filtros
      this.filtroPesquisaPorTituloOrcamento.setValue('');
      this.filtroPesquisaPorNomeCliente.setValue('');
      this.filtroStatus.setValue('');

      //reset da ordenacao
      this.ascOuDesc.set('DESC');
      this.campoParaOrdenar.set('id');

      this.voltarScrollParaInicio();
   }

   // ------------------------ sort ------------------------
   ordenar(campo: string) {

      if (this.campoParaOrdenar() === campo) {
         // mesmo campo → alterna direção
         this.ascOuDesc.update(v => v === 'ASC' ? 'DESC' : 'ASC');
      } else {
         // novo campo → começa ASC
         this.campoParaOrdenar.set(campo);
         this.ascOuDesc.set('ASC');
      }


      this.carregarOrcamentosDaPaginaAtual();

   }


   // ------------------------ destacar mensagem ------------------------
   destacarOrcamento(idOrcamento: number) {
      this.orcamentoDestacado.set(idOrcamento);

      setTimeout(() => {
         this.orcamentoDestacado.set(null);
      }, 600);
   }


   // ------------------------ mensagens de erro ------------------------
   exibirMensagemErro(nomeCampo: string): boolean {
      let formControl = this.formularioInsano.get(nomeCampo);
      return !!(formControl?.invalid && formControl?.touched);
   }

   getMensagemErro(nomeCampo: string): string {
      let formControl = this.formularioInsano.get(nomeCampo);

      if (formControl?.errors) {

         // --- 1. ERROS ESPECÍFICOS DE CADA CAMPO ---

         // CLIENTE
         if (nomeCampo === 'cliente') {
            if (formControl.errors['clientePendente'] || formControl.errors['clienteInexistente']) {
               return `Cliente não encontrado`;
            }
            if (formControl.errors['buscando']) {
               return `Verificando cliente...`;
            }
            if (formControl.errors['required']) {
               return 'Crie seu primeiro cliente';
            }
         }

         // SINAL
         if (nomeCampo === 'sinal') {
            if (formControl.errors['sinalUltrapassado']) {
               const totalAtual = this.orcamento.getTotal().toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
               return `Máximo: ${totalAtual}`;
            }
            if (formControl.errors['min']) return 'Informe o sinal';
         }

         // PARCELAS
         if (nomeCampo === 'parcelas') {
            if (formControl.errors['min']) return 'Parcelas 1-12x';
            if (formControl.errors['max']) return 'Máximo 12x';
         }

         // DESCONTO
         if (nomeCampo === 'desconto') {
            if (formControl.errors['descontoUltrapassado']) {
               const subtotal = this.orcamento.getSubtotal().toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
               return `Máximo: ${subtotal}`;
            }
            if (formControl.errors['min']) return 'Mínimo R$ 1,00';
         }

         // PRAZO ENTREGA
         if (nomeCampo === 'prazo_entrega') {
            if (formControl.errors['min']) return 'Mínimo 1 dia';
         }

         // --- 2. PRIORIDADE: ERROS GERAIS (Required e MaxLength) ---
         if (formControl.errors['required']) {
            return 'Campo obrigatório';
         }

         if (formControl.errors['maxlength']) {
            const erro = formControl.errors['maxlength'];
            const precisaApagar = erro.actualLength - erro.requiredLength;
            return `Apague ${precisaApagar} ${precisaApagar === 1 ? 'caractere' : 'caracteres'}`;
         }


      }

      return '';
   }

   getMensagemErroItem(nomeCampo: string, index: number): string {
      let formArray = this.formularioInsano.get('itens') as FormArray;
      let formControl = formArray.at(index).get(nomeCampo);

      // Erro de campo vazio
      if (formControl?.errors?.['required']) {
         return 'Campo vazio';
      }

      // Erro de limite de caracteres
      if (formControl?.errors?.['maxlength']) {
         let erro = formControl.errors['maxlength'];
         let precisaApagar = erro.actualLength - erro.requiredLength;

         // Se ele digitou 5 e o limite é 2, o resultado será "Apague 3 caracteres"
         return `Apague ${precisaApagar} ${precisaApagar === 1 ? 'caractere' : 'caracteres'}`;
      }
      if (formControl?.errors?.['min']) {
         return 'Não pode ser 0'
      }

      return '';
   }

   exibirMensagemErroItem(nomeCampo: string, index: number): boolean {
      let formArray = this.formularioInsano.get('itens') as FormArray;
      let formControl = formArray.at(index).get(nomeCampo);
      return !!(formControl?.invalid && formControl?.touched);
   }


   // ---------------- Escutando teclas ----------------
   @HostListener('document:keydown.escape')
   escPressionado() {

      //fechamos o modal
      if (this.exibirModalAdicionarOrcamento()) {
         (document.activeElement as HTMLElement)?.blur();
         this.fecharModalCriarOrcamento();
      }

      if (this.exibirModalConfirmarDelete()) {
         (document.activeElement as HTMLElement)?.blur();
         this.fecharModalConfirmarDelete();
      }

      if (this.exibirModalConfirmCancelamento()) {
         (document.activeElement as HTMLElement)?.blur();
         this.fecharModalInformarMotivoCancelamento();
      }

   }

   @HostListener('document:keydown.enter')
   enterPressionado() {

      let elementoAtivo = document.activeElement as HTMLElement;

      if (elementoAtivo.tagName === 'TEXTAREA') {
         return;
      }

      if (this.exibirModalAdicionarOrcamento()) {

         if (this.modoEditarAtivado()) {
            this.editarOrcamento();
         } else {
            this.criarOrcamento();
         }

      }

      if (this.exibirModalConfirmarDelete()) {
         this.deletarOrcamento();
      }



   }

   @HostListener('document:click')
   cliqueForaDoMenu() {

      if (this.exibirConteudo3Pontinhos()) {

         this.exibirConteudo3Pontinhos.set(false);
      }
   }

   //resize da pagina, recalculamos se está no mobile ou desktop
   @HostListener('window:resize')
   onResize() {
      this.verificarResponsividade();
   }


}
