package br.com.lgabrieldev.backend_fullstack.manipular_arquivos;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileNotFoundException;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.math.BigDecimal;
import java.text.NumberFormat;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import br.com.lgabrieldev.backend_fullstack.errors.pdf.ArquivoNaoEncontradoException;
import br.com.lgabrieldev.backend_fullstack.models.item.DTOs.ItemFullDto;
import br.com.lgabrieldev.backend_fullstack.models.orcamento.DTOs.OrcamentoFullDto;
import jakarta.annotation.PostConstruct;

@Service
public class ManipularArquivoExcel {

   // dependencies
   private LibreOffice libreOffice;
   private ConversorFileToBytes conversorFileToBytes;

   // constructors
   public ManipularArquivoExcel(LibreOffice libreOffice, ConversorFileToBytes conversorFileToBytes) {
      this.libreOffice = libreOffice;
      this.conversorFileToBytes = conversorFileToBytes;
   }

   // attributes
   @Value("${NOME_ARQUIVO}")
   private String NOME_ARQUIVO;

   @Value("${CAMINHO_DO_ARQUIVO}")
   private String CAMINHO_DO_ARQUIVO;

   private String CAMINHO_NOME_ARQUIVO;
   private File ARQUIVO;

   @PostConstruct
   public void init() {
      this.CAMINHO_NOME_ARQUIVO = CAMINHO_DO_ARQUIVO + NOME_ARQUIVO;
      this.ARQUIVO = new File(CAMINHO_NOME_ARQUIVO);

   }

   public byte[] gerarPdfInsano(OrcamentoFullDto orcamentoFullDto) {

      // itens recebidos do front
      List<ItemFullDto> itensDoOrcamento = orcamentoFullDto.getItens();

      try {
         InputStream leitorArquivos = new FileInputStream(ARQUIVO); // abrimos o canal de leitura
         Workbook arquivoExcel = new XSSFWorkbook(leitorArquivos); // passamos os dados que o leitor pegou para esse
                                                                   // arquvo excel
         Sheet planilha = arquivoExcel.getSheetAt(0);
         leitorArquivos.close();

         this.alterarCabecalho(planilha, orcamentoFullDto);
         this.alterarSubtotalDescontoETotal(planilha, orcamentoFullDto);
         this.alterarFooter(planilha, orcamentoFullDto);
         this.casoTenhaMaisQue5ItensAdicionarNovasRowsPraEssesItens(planilha, itensDoOrcamento.size());
         this.popularOsDadosDessesItens(planilha, itensDoOrcamento);
         this.salvarModificacoes(arquivoExcel);

         // salvamos o pdf
         File arquivoPDF = this.libreOffice.converterExcelToPDF(NOME_ARQUIVO, CAMINHO_DO_ARQUIVO);
         byte[] arquivoPDFemBytes = this.conversorFileToBytes.converterFileToBytes(arquivoPDF);

         this.casoTenhaMaisQue5ItensRemovaTodosOsOutroItensEDeixeAPlanilhaSomenteCom5Itens(planilha,
               itensDoOrcamento.size());
         this.zerarCabecalho(planilha);
         // zearar footer
         this.zerarItens(planilha);
         this.zerarSubtotalDescontoETotal(planilha);
         this.zerarFooter(planilha);
         this.salvarModificacoes(arquivoExcel);

         // fechamos canal de leitura
         arquivoExcel.close();
         return arquivoPDFemBytes;

      } catch (FileNotFoundException e) {
         throw new ArquivoNaoEncontradoException("gerarPdfInsano()", this.CAMINHO_DO_ARQUIVO, this.NOME_ARQUIVO,
               this.CAMINHO_NOME_ARQUIVO);
      } catch (IOException e) {
         throw new RuntimeException("gerarPdfInsano() => Erro IO: " + e.getMessage());
      }
   }

   public void salvarModificacoes(Workbook workbook) {
      try {
         OutputStream escritoDeArquivos = new FileOutputStream(ARQUIVO);
         workbook.write(escritoDeArquivos);
         escritoDeArquivos.close();
      } catch (IOException e) {
         throw new ArquivoNaoEncontradoException("salvarModificacoes()", this.CAMINHO_DO_ARQUIVO, this.NOME_ARQUIVO,
               this.CAMINHO_NOME_ARQUIVO);
      }
   }

   public void alterarCabecalho(Sheet planilha, OrcamentoFullDto orcamento) {
      // nome do cliente
      Row linhaNomeCliente = this.getOrCreateRow(planilha, 4);
      Cell celulaNomeCliente = this.getOrCreateCell(linhaNomeCliente, 1);
      celulaNomeCliente.setCellValue(orcamento.getNomeCliente()); // passar varaible

      // descricao
      Row linhaDescricao = this.getOrCreateRow(planilha, 7);
      Cell celulaDescricao = this.getOrCreateCell(linhaDescricao, 1);
      celulaDescricao.setCellValue(orcamento.getTitulo()); // passar varaible

      // numero orcamento
      Long numeroOrcamento = orcamento.getNumeroOrcamento();

      // data e numero orcamento
      DateTimeFormatter parserBR = DateTimeFormatter.ofPattern("dd/MM/yyyy");
      String dataFormatada = (orcamento.getData()) != null ? orcamento.getData().format(parserBR) : "";
      String numeroOrcamentoEDataJuntos = String.format("Orçamento #%d\n%s", numeroOrcamento, dataFormatada);

      Row linhaNumeroData = this.getOrCreateRow(planilha, 3);
      Cell celulaNumeroData = this.getOrCreateCell(linhaNumeroData, 3);
      celulaNumeroData.setCellValue(numeroOrcamentoEDataJuntos);

      System.out.println("Cabecalho alterado");
   }

   public void alterarSubtotalDescontoETotal(Sheet planilha, OrcamentoFullDto orcamento) {
      // estilo moeda

      // subtotal
      Row linhaSubtotal = this.getOrCreateRow(planilha, 21);
      Cell celulaSubtotal = this.getOrCreateCell(linhaSubtotal, 5);
      String valorParaColocarSubtotal = this.formatarMoedaBR(orcamento.getSubtotal());
      celulaSubtotal.setCellValue(valorParaColocarSubtotal); // passar varaible

      // desconto
      Row linhaDesconto = this.getOrCreateRow(planilha, 22);
      Cell celulaDesconto = this.getOrCreateCell(linhaDesconto, 5);
      String valorParaColocarDesconto = this.formatarMoedaBR(orcamento.getDesconto());
      celulaDesconto.setCellValue(valorParaColocarDesconto); // passar varaible

      // total
      Row linhaTotal = this.getOrCreateRow(planilha, 24);
      Cell celulaTotal = this.getOrCreateCell(linhaTotal, 5);

      String valorParaColocarTotal = this.formatarMoedaBR(orcamento.getTotal());
      celulaTotal.setCellValue(valorParaColocarTotal); // passar varaible

      if (orcamento.getDesconto().doubleValue() == 0 || orcamento.getDesconto() == null) {
         this.esconderOuMostrarSubtotalDescontoTotal(planilha, false);
      } else {
         this.esconderOuMostrarSubtotalDescontoTotal(planilha, true);
      }

   }

   public void alterarFooter(Sheet planilha, OrcamentoFullDto orcamento) {
      // 1. Observação
      Row linhaObservacao = planilha.getRow(27);
      Cell celulaObservacao = linhaObservacao.getCell(1);
      celulaObservacao.setCellValue(orcamento.getObservacao());

      // 2. Forma de Pagamento (AQUI ESTÁ A MUDANÇA)
      // Agora verificamos primeiro se existem parcelas. O sinal vira um "adicional"
      // no texto.
      if (orcamento.getParcelas() != null && orcamento.getParcelas() > 0) {
         NumberFormat moedabr = NumberFormat.getCurrencyInstance(Locale.forLanguageTag("pt-BR"));
         Integer numeroParcelas = orcamento.getParcelas();
         String valorParcela = moedabr.format(orcamento.getValorParcela());

         Row linhaFormaPagamento = planilha.getRow(30);
         Cell celulaFormaPagamento = linhaFormaPagamento.getCell(1);

         // Se houver sinal maior que zero, mostra o texto completo
         if (orcamento.getSinal() != null && orcamento.getSinal().doubleValue() > 0) {
            String sinal = moedabr.format(orcamento.getSinal());
            celulaFormaPagamento
                  .setCellValue(String.format("Sinal de %s + %dx de %s", sinal, numeroParcelas, valorParcela));
         } else {
            // Se o sinal for 0 ou nulo, mostra apenas o parcelamento direto
            celulaFormaPagamento.setCellValue(String.format("Pagamento em %dx de %s", numeroParcelas, valorParcela));
         }
      }

      // 3. Prazo de entrega
      if (orcamento.getPrazo_entrega() != null && orcamento.getPrazo_entrega() != 0) {
         Row linhaPrazoEntrega = this.getOrCreateRow(planilha, 30);
         Cell celulaPrazoEntrega = this.getOrCreateCell(linhaPrazoEntrega, 3);

         String diaOuDias = (orcamento.getPrazo_entrega() == 1) ? "dia" : "dias";
         celulaPrazoEntrega.setCellValue(String.format("%s %s", orcamento.getPrazo_entrega(), diaOuDias));

         System.out.println("footer atualizado");
      }
   }

   public void zerarItens(Sheet planilha) {
      Integer linha = 11;

      for (int i = 0; i < 5; i++) {
         Row linhaDoItem = this.getOrCreateRow(planilha, linha);
         getOrCreateCell(linhaDoItem, 1).setCellValue("");
         getOrCreateCell(linhaDoItem, 2).setCellValue("");
         getOrCreateCell(linhaDoItem, 3).setCellValue("");
         getOrCreateCell(linhaDoItem, 4).setCellValue("");
         getOrCreateCell(linhaDoItem, 5).setCellValue("");
         linha += 2;
      }
      System.out.println("itens zerados!");
   }

   public void zerarCabecalho(Sheet planilha) {
      // nome do cliente
      Row linhaNomeCliente = this.getOrCreateRow(planilha, 4);
      Cell celulaNomeCliente = this.getOrCreateCell(linhaNomeCliente, 1);
      celulaNomeCliente.setCellValue(""); // passar varaible

      // descricao
      Row linhaDescricao = this.getOrCreateRow(planilha, 7);
      Cell celulaDescricao = this.getOrCreateCell(linhaDescricao, 1);
      celulaDescricao.setCellValue(""); // passar varaible

      // numero orcamento
      Row linhaNumeroData = this.getOrCreateRow(planilha, 3);
      Cell celulaNumeroData = this.getOrCreateCell(linhaNumeroData, 3);
      celulaNumeroData.setCellValue("");
   }

   public void zerarSubtotalDescontoETotal(Sheet planilha) {
      // subtotal
      Row linhaSubtotal = this.getOrCreateRow(planilha, 21);
      Cell celulaSubtotal = this.getOrCreateCell(linhaSubtotal, 5);
      celulaSubtotal.setCellValue("");

      // desconto
      Row linhaDesconto = this.getOrCreateRow(planilha, 22);
      Cell celulaDesconto = this.getOrCreateCell(linhaDesconto, 5);
      celulaDesconto.setCellValue("");

      // subtotal
      Row linhaTotal = this.getOrCreateRow(planilha, 24);
      Cell celulaTotal = this.getOrCreateCell(linhaTotal, 5);
      celulaTotal.setCellValue("");
   }

   public void zerarFooter(Sheet planilha) {
      // observacao
      Row linhaObservacao = planilha.getRow(27);
      Cell celulaObservacao = linhaObservacao.getCell(1);
      celulaObservacao.setCellValue(""); // passar varaible

      // forma pagamento
      Row linhaFormaPagamento = planilha.getRow(30);
      Cell celulaFormaPagamento = linhaFormaPagamento.getCell(1);
      celulaFormaPagamento.setCellValue(""); // passar

      // prazo de entrega
      Row linhaPrazoEntrega = this.getOrCreateRow(planilha, 30);
      Cell celulaPrazoEntrega = this.getOrCreateCell(linhaPrazoEntrega, 3);
      celulaPrazoEntrega.setCellValue(""); // passar varaible
   }

   public Row getOrCreateRow(Sheet planilha, Integer numeroLinha) {
      Row linha = planilha.getRow(numeroLinha);
      linha = (linha == null) ? planilha.createRow(numeroLinha) : linha;
      return linha;
   }

   public Cell getOrCreateCell(Row row, Integer numeroColuna) {
      Cell celula = row.getCell(numeroColuna);
      celula = (celula == null) ? row.createCell(numeroColuna) : celula;
      return celula;
   }

   public void adicionarLinha(Sheet planilha, Integer posicaoOndeVamosAdicionarEssaLinha) {
      planilha.shiftRows(posicaoOndeVamosAdicionarEssaLinha, planilha.getLastRowNum(), 1);
   }

   public void adicionarLinhas(Sheet planilha, Integer posicaoOndeVamosAdicionarEssaLinha, Integer quantidadeLinhas) {
      planilha.shiftRows(posicaoOndeVamosAdicionarEssaLinha, planilha.getLastRowNum(), quantidadeLinhas);
   }

   // no excel voce nao 'deleta a linha'....
   // voce movimenta 'tais' linhas pra cima. sacou... ai consequentemente acaba
   // apagando...
   public void removerLinhas(Sheet planilha, Integer posicaoDaLinhaQueVamosMovimentarParaCima) {
      planilha.shiftRows(posicaoDaLinhaQueVamosMovimentarParaCima, planilha.getLastRowNum(), -2);
      System.out.println();
   }

   public void adicionarLinhaMargemELinhaComConteudoDoItem(Sheet planilha, Integer posicaoOndeVamosAdicionarEssaLinha) {
      // adicionamos a linha de conteudo e copiamos o estilo de todas as celulas
      this.adicionarLinha(planilha, posicaoOndeVamosAdicionarEssaLinha);
      Row linhaComConteudo = getOrCreateRow(planilha, 11);
      Row novaLinha = getOrCreateRow(planilha, posicaoOndeVamosAdicionarEssaLinha);
      novaLinha.setHeight(linhaComConteudo.getHeight());

      for (int i = 1; i <= 5; i++) {
         Cell celulaQueJatemEstilo = this.getOrCreateCell(linhaComConteudo, i);
         CellStyle estiloDaCelula = celulaQueJatemEstilo.getCellStyle();
         Cell celulaNovaLinha = this.getOrCreateCell(novaLinha, i);
         celulaNovaLinha.setCellStyle(estiloDaCelula);
      }
      posicaoOndeVamosAdicionarEssaLinha++;
      // Adicionamos a linha de margem
      this.adicionarLinha(planilha, posicaoOndeVamosAdicionarEssaLinha);
      Row linhaMargemBase = getOrCreateRow(planilha, 10);
      Row novaLinhaMargem = getOrCreateRow(planilha, posicaoOndeVamosAdicionarEssaLinha);
      novaLinhaMargem.setHeight(linhaMargemBase.getHeight());
   }

   public void casoTenhaMaisQue5ItensAdicionarNovasRowsPraEssesItens(Sheet planilha, Integer quantidadeItens) {
      Integer itensExtras = quantidadeItens - 5;
      Integer posicaoOndeVamosAdicionarEssaLinha = 21;

      if (quantidadeItens > 5) {
         for (int i = 0; i < itensExtras; i++) {
            this.adicionarLinhaMargemELinhaComConteudoDoItem(planilha, posicaoOndeVamosAdicionarEssaLinha);
            posicaoOndeVamosAdicionarEssaLinha += 2;
         }
      }

      // APLICA O PADRÃO AUTOMÁTICO
      Integer linhasDeRespiro = calcularLinhasDeRespiro(quantidadeItens);
      if (linhasDeRespiro > 0) {
         this.adicionarLinhas(planilha, posicaoOndeVamosAdicionarEssaLinha, linhasDeRespiro);
      }

      System.out.println("Linhas de itens e respiro (" + linhasDeRespiro + ") adicionados.");
   }

   public void casoTenhaMaisQue5ItensRemovaTodosOsOutroItensEDeixeAPlanilhaSomenteCom5Itens(Sheet planilha,
         Integer quantidadeItems) {
      if (quantidadeItems > 5) {
         Integer itensExtras = quantidadeItems - 5;
         Integer linhasDeRespiro = calcularLinhasDeRespiro(quantidadeItems);

         if (linhasDeRespiro > 0) {
            Integer posicaoBaseDoRespiro = 21 + (itensExtras * 2);
            int ultimaLinha = planilha.getLastRowNum();
            if (ultimaLinha >= (posicaoBaseDoRespiro + linhasDeRespiro)) {
               planilha.shiftRows(posicaoBaseDoRespiro + linhasDeRespiro, ultimaLinha, -linhasDeRespiro);
            }
         }

         Integer linhaParaSubir = 21 + ((itensExtras - 1) * 2);
         for (int i = 0; i < itensExtras; i++) {
            this.removerLinhas(planilha, linhaParaSubir + 2);
            linhaParaSubir -= 2;
         }
      }
      System.out.println("Limpeza concluída.");
   }

   public void popularOsDadosDessesItens(Sheet planilha, List<ItemFullDto> itens) {
      Integer linha = 11; // voltamos pro primeiro item
      // alteramos o conteudo
      for (int i = 0; i < itens.size(); i++) {
         Row linhaDoItem = this.getOrCreateRow(planilha, linha);
         ItemFullDto item = itens.get(i);
         getOrCreateCell(linhaDoItem, 1).setCellValue(i + 1);
         getOrCreateCell(linhaDoItem, 2).setCellValue(item.getTitulo_item());
         getOrCreateCell(linhaDoItem, 3).setCellValue(item.getQuantidade());
         getOrCreateCell(linhaDoItem, 4).setCellValue(this.formatarMoedaBR(item.getValor_unit()));
         getOrCreateCell(linhaDoItem, 5).setCellValue(this.formatarMoedaBR(item.getSubtotal()));

         linha += 2;
      }
      System.out.println("itens atualizados!");
   }

   public Integer calcularLinhasDeRespiro(Integer quantidadeItens) {
      // Se for menor que 6, não tem respiro nenhum
      if (quantidadeItens < 6)
         return 0;

      // Calculamos a posição dentro do ciclo de 9 itens
      // O "- 6" ajusta para o seu primeiro ponto de quebra
      int posicaoNoCiclo = (quantidadeItens - 6) % 9;

      if (posicaoNoCiclo == 0) {
         return 17; // Caso do 6, 15, 24, 33...
      }

      if (posicaoNoCiclo == 1) {
         return 7; // Caso do 7, 16, 25, 34...
      }

      return 0; // Para os outros itens (8 até 14, etc), não adiciona nada
   }

   public void esconderOuMostrarSubtotalDescontoTotal(Sheet planilha, Boolean mostrar) {

      // subtotal
      Row linhaSubtotal = this.getOrCreateRow(planilha, 21);
      Cell celulaSubtotalTitle = this.getOrCreateCell(linhaSubtotal, 4);
      Cell celulaSubtotalValor = this.getOrCreateCell(linhaSubtotal, 5);

      // desconto
      Row linhaDesconto = this.getOrCreateRow(planilha, 22);
      Cell celulaDescontoTitle = this.getOrCreateCell(linhaDesconto, 4);
      Cell celulaDescontoValor = this.getOrCreateCell(linhaDesconto, 5);

      if (mostrar) {
         celulaSubtotalTitle.setCellValue("Subtotal");
         celulaDescontoTitle.setCellValue("Desconto");
      } else {
         celulaSubtotalTitle.setCellValue("");
         celulaDescontoTitle.setCellValue("");
         celulaSubtotalValor.setCellValue("");
         celulaDescontoValor.setCellValue("");
      }
   }

   // --------------- aplicar estilo moeda br R$ na célula ---------------
   public String formatarMoedaBR(BigDecimal valor) {
      if (valor == null) {
         return "R$ 0,00";
      }

      // Locale recomendado a partir do Java 19+
      Locale localeBR = Locale.forLanguageTag("pt-BR");

      NumberFormat nf = NumberFormat.getCurrencyInstance(localeBR);

      return nf.format(valor);
   }
}