package br.com.lgabrieldev.backend_fullstack.auth.models.usuario;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.com.lgabrieldev.backend_fullstack.auth.DTOs.UsuarioAdminCadastradoComSucessoDto;
import br.com.lgabrieldev.backend_fullstack.auth.DTOs.UsuarioAdminParaCadastrar;

@RestController
@RequestMapping("/usuarios")
public class UsuarioController {

   private final UsuarioService usuarioService;

   public UsuarioController(UsuarioService usuarioService) {
      this.usuarioService = usuarioService;

   }
   
   @PostMapping("/admin")
   public ResponseEntity<UsuarioAdminCadastradoComSucessoDto> criarUsuarioAdmin(
         @RequestBody UsuarioAdminParaCadastrar usuarioDto) {
      return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(this.usuarioService.criarUsuarioAdmin(usuarioDto));
   }

   @PostMapping("/comum")
   public ResponseEntity<String> criarUsuarioComum(@RequestBody UsuarioAdminParaCadastrar usuario) {
      return ResponseEntity
            .status(HttpStatus.CREATED)
            .body("comum criado");

   }

   @GetMapping("")
   public ResponseEntity<String> listarUsuarios() {

      return ResponseEntity
            .status(HttpStatus.OK)
            .body("OK... nao precisa de permisson");
   }

   @GetMapping("/exists/{username}")
   public ResponseEntity<Boolean> usuarioExiste(@PathVariable String username) {
      return ResponseEntity.ok(usuarioService.usuarioExiste(username));
   }
}