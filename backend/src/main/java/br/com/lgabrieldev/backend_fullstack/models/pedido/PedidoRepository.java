package br.com.lgabrieldev.backend_fullstack.models.pedido;

import java.time.LocalDate;
import java.time.LocalDateTime;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import br.com.lgabrieldev.backend_fullstack.models.pedido.enums.EtapaPedido;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {

   // ----------------- Verifica se já existe um pedido com esse orcamento id
   // -----------------
   public Boolean existsByOrcamentoId(Long orcamentoId);

   // ----------------- listar todos, filtrando por empresa (SEM FILTRO)
   // -----------------
   Page<Pedido> findByEmpresaId(Long empresaId, Pageable pageable);

   // ----------------- filtrar por etapa (RECEBIDO, PRODUCAO, etc)
   // -----------------
   Page<Pedido> findByEmpresaIdAndEtapa(
         Long empresaId,
         EtapaPedido etapa,
         Pageable pageable);

   // ============================= ultimo numero do numero do pedido... nosso id
   // secundario de cada empresa
   @Query("SELECT COALESCE(MAX(p.numeroPedido), 0) FROM Pedido p WHERE p.empresa.id = :empresaId")
   Long findUltimoNumero(@Param("empresaId") Long empresaId);

   // ============================= DADOS DO DASHBOARD
   // =============================
   // retorna TODOS os pedidos, filtrando por etapa
   Integer countByEmpresaIdAndEtapa(Long empresaId, EtapaPedido etapa);

   // retorna TODOS os pedidos, filtrando por etapa e data
  Long countByEmpresaIdAndEtapaAndCreatedAtBetween(
         Long empresaId,
         EtapaPedido etapa,
         LocalDateTime inicio,
         LocalDateTime fim);
}
