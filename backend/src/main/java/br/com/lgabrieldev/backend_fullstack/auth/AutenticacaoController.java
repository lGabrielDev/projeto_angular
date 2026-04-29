package br.com.lgabrieldev.backend_fullstack.auth;

import br.com.lgabrieldev.backend_fullstack.BackendFullstackApplication;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import br.com.lgabrieldev.backend_fullstack.auth.DTOs.RespostaTokenDto;
import br.com.lgabrieldev.backend_fullstack.auth.DTOs.UsuarioParaLogarDto;
import br.com.lgabrieldev.backend_fullstack.auth.JTW.JwtService;
import br.com.lgabrieldev.backend_fullstack.auth.models.usuario.Usuario;

@RestController
@RequestMapping("/auth")
public class AutenticacaoController {

   //attributes
   private AuthenticationManager authenticationManager;
   private JwtService jwtService;

   //controllers
   public AutenticacaoController(AuthenticationManager authenticationManager,
                         JwtService jwtService, BackendFullstackApplication backendFullstackApplication) {
      this.authenticationManager = authenticationManager;
      this.jwtService = jwtService;

   }

   // ================================ LOGAR  ================================
   @PostMapping("/login")
   public ResponseEntity<RespostaTokenDto> login(@RequestBody UsuarioParaLogarDto dto) {

      // 1. o spring vai autenticar o usuario....
      // ele vai pegar o username e a sneha digitados e vai conferir se existe esse cara no banco
      // depois, vai verificar se a senha ta batendo
      UsernamePasswordAuthenticationToken usernameAndPassword = new UsernamePasswordAuthenticationToken(dto.getUsername(), dto.getPassword());
      Authentication autenticacao = authenticationManager.authenticate(usernameAndPassword);


      //2. tudo certo? Achou o usuario e a senha ta correta? Pegamos esse usuario autenticado
      Usuario usuario = (Usuario) autenticacao.getPrincipal();
      //3. Geramos o token
      String token = this.jwtService.gerarToken(usuario);
      //4. retornamos o token
      return ResponseEntity.ok(new RespostaTokenDto(token));

   }
}