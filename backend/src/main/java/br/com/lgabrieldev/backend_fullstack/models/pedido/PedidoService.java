package br.com.lgabrieldev.backend_fullstack.models.pedido;

import java.time.LocalDate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import br.com.lgabrieldev.backend_fullstack.auth.models.usuario.Usuario;
import br.com.lgabrieldev.backend_fullstack.models.orcamento.Orcamento;
import br.com.lgabrieldev.backend_fullstack.models.orcamento.OrcamentoRepository;
import br.com.lgabrieldev.backend_fullstack.models.pedido.DTOs.EtapaPedidoDto;
import br.com.lgabrieldev.backend_fullstack.models.pedido.DTOs.PedidoFullDto;
import br.com.lgabrieldev.backend_fullstack.models.pedido.DTOs.PedidoMapper;
import br.com.lgabrieldev.backend_fullstack.models.pedido.enums.EtapaPedido;
import jakarta.transaction.Transactional;

@Service
public class PedidoService {

   // attributes
   private PedidoRepository pedidoRepository;
   private OrcamentoRepository orcamentoRepository;

   // constructors
   public PedidoService(PedidoRepository pedidoRepository,
         OrcamentoRepository orcamentoRepository) {
      this.pedidoRepository = pedidoRepository;
      this.orcamentoRepository = orcamentoRepository;
   }

   // ----------------------------- criar pedido -----------------------------
   public Pedido criar(Long orcamentoId) {

      // 1. Verificamos se o orcamento existe
      Orcamento orcamento = orcamentoRepository.findById(orcamentoId)
            .orElseThrow(() -> new RuntimeException("Orçamento não encontrado"));

      // 2. Verifica se já existe um pedido com esse orcamento
      if (pedidoRepository.existsByOrcamentoId(orcamentoId)) {
         throw new RuntimeException("Já existe um pedido para esse orçamento");
      }

      // 3. Cria o pedido
      Pedido pedido = new Pedido();
      pedido.setOrcamento(orcamento);
      pedido.setCreatedAt(LocalDate.now());
      pedido.setEtapa(EtapaPedido.RECEBIDO);
      pedido.setEmpresa(orcamento.getEmpresa());

      Long ultimo = pedidoRepository.findUltimoNumero(orcamento.getEmpresa().getId());
      pedido.setNumeroPedido(ultimo + 1);

      // 4. Salva no banco
      return pedidoRepository.save(pedido);
   }

   // ----------------------------- listar todos -----------------------------
   public Page<PedidoFullDto> listarTodos(
         Pageable pageable,
         String etapa) {

      Usuario usuario = (Usuario) SecurityContextHolder
            .getContext()
            .getAuthentication()
            .getPrincipal();

      Long empresaId = usuario.getEmpresa().getId();

      Page<Pedido> pedidos;

      // ===================== FILTRO POR ETAPA (ex: RECEBIDO, PRODUCAO)
      if (etapa != null && !etapa.isBlank()) {

         EtapaPedido etapaEnum = EtapaPedido.transormarStringEmEtapaEnum(etapa);

         pedidos = pedidoRepository
               .findByEmpresaIdAndEtapa(empresaId, etapaEnum, pageable);
      }

      // ===================== SEM FILTRO (TRAZ TODOS OS PEDIDOS)
      else {
         pedidos = pedidoRepository
               .findByEmpresaId(empresaId, pageable);
      }

      return pedidos.map(PedidoMapper::toFullDto);
   }

   // ----------------------------- alterar etapa 'RECEBIDO', 'PRODUCAO',
   // 'ENTREGUE' -----------------------------
   @Transactional
   public PedidoFullDto alterarEtapa(Long id, EtapaPedidoDto novaEtapa) {

      Usuario usuario = (Usuario) SecurityContextHolder
            .getContext()
            .getAuthentication()
            .getPrincipal();

      Long empresaId = usuario.getEmpresa().getId();

      Pedido pedido = pedidoRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Pedido não encontrado")); // ALTERAR CLASSE ESPECIFICA DE ERRO

      // pedido de outra empresa
      if (!pedido.getEmpresa().getId().equals(empresaId)) {
         throw new RuntimeException("Pedido não pertence à sua empresa"); // ALTERAR CLASSE ESPECIFICA DE ERRO
      }

      // 🔥 Bloqueia caso o pedido ja tenha sido ENTREGUE
      if (pedido.getEtapa() == EtapaPedido.ENTREGUE) {
         throw new RuntimeException("Pedido já foi entregue e não pode ser alterado"); // ALTERAR CLASSE ESPECIFICA DE
                                                                                       // ERRO
      }

      // 🔥 Temos a data de entrega desse pedido
      if (novaEtapa.getEtapa() == EtapaPedido.ENTREGUE) {
         pedido.setDataEntrega(LocalDate.now());
      }

      pedido.setEtapa(novaEtapa.getEtapa());

      Pedido pedidoAtualizado = pedidoRepository.save(pedido);
      return PedidoMapper.toFullDto(pedidoAtualizado); // 👈 AQUI

   }

   // ----------------------------- pegar o total de pedidos com um status
   // especifico -----------------------------
   public PedidoDashboardDto dadosDashboard() {

      Usuario usuario = (Usuario) SecurityContextHolder
            .getContext()
            .getAuthentication()
            .getPrincipal();

      Long empresaId = usuario.getEmpresa().getId();

      PedidoDashboardDto dto = new PedidoDashboardDto();

      Integer pedidosRecebidos = pedidoRepository.countByEmpresaIdAndEtapa(empresaId, EtapaPedido.RECEBIDO);
      dto.setPedidosRecebidos(pedidosRecebidos);

      Integer pedidosProducao = pedidoRepository.countByEmpresaIdAndEtapa(empresaId, EtapaPedido.PRODUCAO);
      dto.setPedidosProducao(pedidosProducao);

      Integer pedidosEntregues = pedidoRepository.countByEmpresaIdAndEtapa(empresaId, EtapaPedido.ENTREGUE);
      dto.setPedidosEntregues(pedidosEntregues);

      return dto;
   }


}
