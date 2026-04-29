
package br.com.lgabrieldev.backend_fullstack.criar_pdf;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import br.com.lgabrieldev.backend_fullstack.manipular_arquivos.ManipularArquivoExcel;
import br.com.lgabrieldev.backend_fullstack.models.orcamento.DTOs.OrcamentoFullDto;

@Controller
@RequestMapping("/")
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class CriarPdfController {

   // dependencies
   private ManipularArquivoExcel manipularArquivosService;
  
   // constructors
   public CriarPdfController(ManipularArquivoExcel manipularArquivosService) {
      this.manipularArquivosService = manipularArquivosService;
      
   }

   @PostMapping("gerar_pdf")
   public ResponseEntity<byte[]> gerarOrcamento(@RequestBody OrcamentoFullDto orcamentoFrontEndDto ) {
      byte[] arquivoPDFemBytes = this.manipularArquivosService.gerarPdfInsano(orcamentoFrontEndDto);

      return ResponseEntity.ok()
         .contentType(MediaType.APPLICATION_PDF)
         .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"orcamento.pdf\"")
         .body(arquivoPDFemBytes);
   }
}