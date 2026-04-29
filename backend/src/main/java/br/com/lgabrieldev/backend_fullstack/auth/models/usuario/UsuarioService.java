package br.com.lgabrieldev.backend_fullstack.auth.models.usuario;

import br.com.lgabrieldev.backend_fullstack.models.empresa.EmpresaRepository;
import br.com.lgabrieldev.backend_fullstack.models.empresa.EmpresaService;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import br.com.lgabrieldev.backend_fullstack.auth.DTOs.UsuarioAdminCadastradoComSucessoDto;
import br.com.lgabrieldev.backend_fullstack.auth.DTOs.UsuarioAdminParaCadastrar;
import br.com.lgabrieldev.backend_fullstack.auth.models.usuario.enums.Cargo;
import br.com.lgabrieldev.backend_fullstack.errors.usuario.UsuarioNotFoundException;
import br.com.lgabrieldev.backend_fullstack.models.empresa.Empresa;

@Service
public class UsuarioService implements UserDetailsService {

   private final EmpresaService empresaService;
   // attributes
   private UsuarioRepository usuarioRepository;
   private PasswordEncoder passwordEncoder;

   // constructors
   public UsuarioService(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder, EmpresaRepository empresaRepository, EmpresaService empresaService) {
      this.usuarioRepository = usuarioRepository;
      this.passwordEncoder = passwordEncoder;
      this.empresaService = empresaService;
   }

   // ========================================= GET do usuario pelo username
   // =========================================
   @Override
   public UserDetails loadUserByUsername(String username) {

      return usuarioRepository.findByUsername(username)
            .orElseThrow(() -> new UsuarioNotFoundException("Usuário não encontrado"));
   }


   // ========================================= GET do usuario pelo username
   // =========================================
   public Boolean usuarioExiste(String username) {

      return usuarioRepository.existsByUsername(username);
            
   }

   // ========================================= CREATE
   // =========================================
   public UsuarioAdminCadastradoComSucessoDto criarUsuarioAdmin(UsuarioAdminParaCadastrar dto) {

      Empresa empresa = empresaService.criarEmpresa(dto.getNomeEmpresa());

      Usuario usuarioBanco = new Usuario();
      usuarioBanco.setUsername(dto.getUsername());
      usuarioBanco.setPassword(passwordEncoder.encode(dto.getPassword()));
      usuarioBanco.setCargo(Cargo.ADMIN);
      usuarioBanco.setEmpresa(empresa);

      Usuario salvo = usuarioRepository.save(usuarioBanco);

      return new UsuarioAdminCadastradoComSucessoDto(
            salvo.getUsername(),
            salvo.getCargo(),
            empresa.getNome(),
            "Usuário criado com sucesso");
   }

}
