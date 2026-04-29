package br.com.lgabrieldev.backend_fullstack.models.cliente;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import br.com.lgabrieldev.backend_fullstack.models.cliente.DTOs.ClienteDoFront;
import br.com.lgabrieldev.backend_fullstack.models.cliente.DTOs.ClienteFullDto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

@RestController
@RequestMapping("/clientes")
public class ClienteController {

   // attributes
   private ClienteService clienteService;

   // constructors
   public ClienteController(ClienteService clienteService) {
      this.clienteService = clienteService;
   }

   // ----------------- Get All Clientes -----------------
   @GetMapping("")
   public ResponseEntity<Page<ClienteFullDto>> listar(
         Pageable pageable,
         @RequestParam(required = false) Boolean pendente,
         @RequestParam(required = false) String nome,
         @RequestParam(required = false) Long idCliente) {

      Page<ClienteFullDto> pagina = clienteService.listarTodos(pageable, pendente, nome, idCliente);

      return ResponseEntity.ok().body(pagina);
   }

   // ----------------- Get Cliente pelo #ID -----------------
   @GetMapping("/{id}")
   public ResponseEntity<ClienteFullDto> buscarPorId(@PathVariable Long id) {
      // Chama o service e retorna 200 OK com o objeto Cliente
      ClienteFullDto clienteDto = clienteService.buscarPorId(id);
      return ResponseEntity.ok(clienteDto);
   }

   // ----------------- cadastrar -----------------
   @PostMapping("")
   public ResponseEntity<ClienteFullDto> salvar(@RequestBody ClienteDoFront clienteDoFront) {
      ClienteFullDto novoCliente = this.clienteService.salvar(clienteDoFront);
      return ResponseEntity.status(HttpStatus.CREATED).body(novoCliente);
   }

   // ----------------- atualizar -----------------
   @PutMapping("/{id}")
   public ResponseEntity<ClienteFullDto> alterar(@PathVariable Long id, @RequestBody ClienteDoFront clienteDoFront) {
      ClienteFullDto clienteAtualizado = clienteService.alterar(id, clienteDoFront);
      return ResponseEntity.ok(clienteAtualizado);
   }

   // ----------------- delete -----------------
   @DeleteMapping("/{id}")
   public ResponseEntity<Void> deletar(@PathVariable Long id) {
      this.clienteService.deletar(id);
      return ResponseEntity.noContent().build(); // Retorna 204 No Content (padrão de delete com sucesso)
   }

   // ----------------- proximo id secundario da sequencia -----------------
   @GetMapping("/proximo-id")
   public ResponseEntity<Long> getProximoId() {
      return ResponseEntity.ok(this.clienteService.buscarProximoId());
   }

}
