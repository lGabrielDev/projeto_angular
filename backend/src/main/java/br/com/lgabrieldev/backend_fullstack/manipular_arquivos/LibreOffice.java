package br.com.lgabrieldev.backend_fullstack.manipular_arquivos;

import java.io.File;
import java.io.IOException;
import org.springframework.stereotype.Component;

@Component
public class LibreOffice {

   /*
    * Vamos usar o libreoffice no ubuntu/linux pra conseguir converter de excel
    * para PDF
    * O comando no terminal eh 'soffice --headless --convert-to pdf
    * ./backend_PADRAO.xlsx'
    */

   public File converterExcelToPDF(String nomeArquivoExcelQueVamosConverter, String caminhoOndeEsseExcelEsta) {

      // processBulder seria voce estar digitando no terminal. Porem, ainda nao pertou
      // 'ENTER'
      ProcessBuilder pb = new ProcessBuilder(
            "soffice", // <-- Comandos do libreoffice sao chamados assim 'soffice'
            "--headless", // <-- Nao abre o libreoffice, faz tudo em segundo plano.
            "--convert-to", "pdf",
            caminhoOndeEsseExcelEsta + nomeArquivoExcelQueVamosConverter, // onde o arquivo excel está
            "--outdir", caminhoOndeEsseExcelEsta // caminho onde vamos salvar. No libreoffice NÃO é possivel passar
                                                     // o nome desse arquivo gerado. Nós precisaríamos usar java. Vamos
                                                     // deixar assim. Ele vai ter o mesmo nome do arquivo excel.
      );
      try {
         Process comandoParaProcessar = pb.start();// apertamos enter desse comando no terminal
         comandoParaProcessar.waitFor();// esperamos o processo dentro do terminal acabar. Caso aconteca um 'CTRL + C',
      } catch (IOException e) {
         throw new RuntimeException("'converterExcelToPDF()', na class 'LibreOffice'! O libreoffice nao foi instalado");
      } catch (InterruptedException e) {
         throw new RuntimeException("'converterExcelToPDF()', na class 'LibreOffice'! O processo do comando foi interrompido");
      }

      String nomeDoArquivoPDFGerado = nomeArquivoExcelQueVamosConverter.replace(".xlsx", ".pdf");
      String caminhoENomeDoPDF = caminhoOndeEsseExcelEsta + nomeDoArquivoPDFGerado;
      System.out.println("EXCEL => " + caminhoOndeEsseExcelEsta + nomeArquivoExcelQueVamosConverter);
      System.out.println("PDF => " + caminhoENomeDoPDF);
      return new File(caminhoENomeDoPDF);
   }
}
