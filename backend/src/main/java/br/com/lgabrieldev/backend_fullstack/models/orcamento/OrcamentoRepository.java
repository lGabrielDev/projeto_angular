package br.com.lgabrieldev.backend_fullstack.models.orcamento;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface OrcamentoRepository extends JpaRepository<Orcamento, Long> {

   // ===================== BASE (SEM FILTRO)
   Page<Orcamento> findByEmpresaId(Long empresaId, Pageable pageable);

   // 1. Tudo junto (Título + Cliente + Status)
   Page<Orcamento> findByEmpresaIdAndTituloContainingIgnoreCaseAndCliente_NomeContainingIgnoreCaseAndStatus(
         Long empresaId,
         String titulo,
         String nome,
         String status,
         Pageable pageable);

   // 2. Título + Status
   Page<Orcamento> findByEmpresaIdAndTituloContainingIgnoreCaseAndStatus(
         Long empresaId,
         String titulo,
         String status,
         Pageable pageable);

   // 3. Cliente + Status
   Page<Orcamento> findByEmpresaIdAndCliente_NomeContainingIgnoreCaseAndStatus(
         Long empresaId,
         String nome,
         String status,
         Pageable pageable);

   // 4. Só Status
   Page<Orcamento> findByEmpresaIdAndStatus(
         Long empresaId,
         String status,
         Pageable pageable);

   // 5. Título + Cliente
   Page<Orcamento> findByEmpresaIdAndTituloContainingIgnoreCaseAndCliente_NomeContainingIgnoreCase(
         Long empresaId,
         String titulo,
         String nome,
         Pageable pageable);

   // 6. Só Título
   Page<Orcamento> findByEmpresaIdAndTituloContainingIgnoreCase(
         Long empresaId,
         String titulo,
         Pageable pageable);

   // 7. Só Cliente
   Page<Orcamento> findByEmpresaIdAndCliente_NomeContainingIgnoreCase(
         Long empresaId,
         String nome,
         Pageable pageable);

   // 8. retorna o proximo #ID da sequencia
   @Query("SELECT COALESCE(MAX(o.numeroOrcamento), 0) FROM Orcamento o WHERE o.empresa.id = :empresaId")
   Long findUltimoNumero(@Param("empresaId") Long empresaId);
}