package br.com.lgabrieldev.backend_fullstack.models.pedido;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import br.com.lgabrieldev.backend_fullstack.models.pedido.DTOs.EtapaPedidoDto;
import br.com.lgabrieldev.backend_fullstack.models.pedido.DTOs.PedidoFullDto;



@RestController
@RequestMapping("/pedidos")
public class PedidoController {

   // attrbiutes
   private final PedidoService pedidoService;

   public PedidoController(PedidoService pedidoService) {
      this.pedidoService = pedidoService;
   }

   // ----------------------------- listar todos -----------------------------
   @GetMapping
   public ResponseEntity<Page<PedidoFullDto>> listarAll(
         Pageable pageable,

         // filtro opcional (RECEBIDO, PRODUCAO, etc)
         @RequestParam(required = false) String etapa) {

      Page<PedidoFullDto> pagina = pedidoService.listarTodos(pageable, etapa);

      return ResponseEntity.ok(pagina);
   }

   // ----------------------------- pegar o total de pedidos com um status
   // especifico -----------------------------
   @GetMapping("/dados-dashboard")
   public ResponseEntity<PedidoDashboardDto>  dashboard() {
      return ResponseEntity.ok(this.pedidoService.dadosDashboard());
   }


      // ----------------------------- alterar etapa 'RECEBIDO', 'PRODUCAO', 'ENTREGUE' -----------------------------
   @PatchMapping("/{id}/etapa")
   public ResponseEntity<PedidoFullDto> alterarEtapa(
         @PathVariable Long id,
         @RequestBody EtapaPedidoDto etapaPedido
   ) {
       return ResponseEntity.ok(pedidoService.alterarEtapa(id, etapaPedido));
   }

}
