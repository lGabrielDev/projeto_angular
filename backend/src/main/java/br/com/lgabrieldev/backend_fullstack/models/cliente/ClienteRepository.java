package br.com.lgabrieldev.backend_fullstack.models.cliente;

import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface ClienteRepository extends JpaRepository<Cliente, Long> {

   Page<Cliente> findAllByEmpresaId(Long empresaId, Pageable pageable);

   Page<Cliente> findAllByEmpresaIdAndPendente(
         Long empresaId,
         Boolean pendente,
         Pageable pageable);

   Page<Cliente> findByEmpresaIdAndNomeContainingIgnoreCase(
         Long empresaId,
         String nome,
         Pageable pageable);

   Page<Cliente> findByEmpresaIdAndPendenteAndNomeContainingIgnoreCase(
         Long empresaId,
         Boolean pendente,
         String nome,
         Pageable pageable);

   Optional<Cliente> findByIdAndEmpresaId(Long id, Long empresaId);


   //buscar o ulitmo id secundario criado
   @Query("SELECT COALESCE(MAX(c.numeroCliente), 0) FROM Cliente c WHERE c.empresa.id = :empresaId")
   Long findUltimoNumero(@Param("empresaId") Long empresaId);
}