package br.com.lgabrieldev.backend_fullstack.auth.models.usuario;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UsuarioRepository extends JpaRepository <Usuario, Long> {
   
   //queries
   Optional<Usuario> findByUsername(String username);
   boolean existsByUsername(String username);
   
}
