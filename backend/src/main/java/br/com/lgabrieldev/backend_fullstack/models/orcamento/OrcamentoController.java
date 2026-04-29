package br.com.lgabrieldev.backend_fullstack.models.orcamento;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import br.com.lgabrieldev.backend_fullstack.models.orcamento.DTOs.NovoStatusMotivoCancelamentoDto;
import br.com.lgabrieldev.backend_fullstack.models.orcamento.DTOs.OrcamentoFrontEndDto;
import br.com.lgabrieldev.backend_fullstack.models.orcamento.DTOs.OrcamentoFullDto;
import jakarta.validation.Valid;



@RestController
@RequestMapping("/orcamentos")
public class OrcamentoController {

   // attributes
   private OrcamentoService orcamentoService;

    // constructors
   public OrcamentoController(OrcamentoService orcamentoService) {
      this.orcamentoService = orcamentoService;
   }

   // ---------------------------- CREATE ----------------------------
   @PostMapping("")
   public ResponseEntity<OrcamentoFullDto> criar(@Valid @RequestBody OrcamentoFrontEndDto dto) {

      return ResponseEntity.ok().body(this.orcamentoService.criar(dto));
   }

   // ---------------------------- All ----------------------------
   @GetMapping
   public ResponseEntity<Page<OrcamentoFullDto>> listarAll(
         Pageable pageable,
         @RequestParam(required = false) String titulo,
         @RequestParam(required = false) String nomeCliente,
         @RequestParam(required = false) String status
      ) {

      // O Spring injeta o 'pageable' automaticamente a partir dos query params
      Page<OrcamentoFullDto> pagina = orcamentoService.listarTodos(pageable, titulo, nomeCliente, status);

      // Retorna 200 OK com a página de DTOs no corpo
      return ResponseEntity.ok().body(pagina);
   }

   // ----------------- delete -----------------
   @DeleteMapping("/{id}")
   public ResponseEntity<Void> deletar(@PathVariable Long id) {
      this.orcamentoService.deletar(id);
      return ResponseEntity.noContent().build(); // Retorna 204 No Content (padrão de delete com sucesso)
   }

   // ---------------------------- UPDATE ----------------------------
   @PutMapping("/{id}")
   public ResponseEntity<OrcamentoFullDto> editar(
         @PathVariable Long id,
         @RequestBody OrcamentoFrontEndDto dto) {

      // Chamamos o service que criamos com @Transactional
      OrcamentoFullDto orcamentoAtualizado = orcamentoService.editar(id, dto);

      // Retornamos 200 OK com o objeto atualizado
      return ResponseEntity.ok(orcamentoAtualizado);
   }

   // ----------------------------- retorna o proximo #ID da sequencia
   // -----------------------------
   @GetMapping("/proximo-id")
   public ResponseEntity<Long> getProximoId() {
      return ResponseEntity.ok(this.orcamentoService.buscarProximoId());
   }

   // ----------------------------- editar somente o campo status -----------------------------
    @PatchMapping("/{id}/status")
    public ResponseEntity<OrcamentoFullDto> alterarStatus(
            @PathVariable Long id, 
            @RequestBody NovoStatusMotivoCancelamentoDto novoStatusMotivoCancelamentoDto) {

        OrcamentoFullDto dto = orcamentoService.alterarStatus(id, novoStatusMotivoCancelamentoDto);
        
        // Retornamos 200 OK com o objeto atualizado (contendo o novo status)
        return ResponseEntity.ok(dto);
    }
}
