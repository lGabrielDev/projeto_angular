package br.com.lgabrieldev.backend_fullstack.auth.JTW;

import java.io.IOException;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;
import br.com.lgabrieldev.backend_fullstack.auth.models.usuario.Usuario;
import br.com.lgabrieldev.backend_fullstack.auth.models.usuario.UsuarioService;
import br.com.lgabrieldev.backend_fullstack.errors.DTOs.ErroPadrao;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import tools.jackson.databind.ObjectMapper;

@Configuration
public class FiltroSeguranca extends OncePerRequestFilter {

   // attributes
   private JwtService jwtService;
   private UsuarioService usuarioService;

   // constructors
   public FiltroSeguranca(JwtService jwtService, UsuarioService usuarioService) {
      this.jwtService = jwtService;
      this.usuarioService = usuarioService;
   }

   @Override
   protected void doFilterInternal(HttpServletRequest request,
         HttpServletResponse response,
         FilterChain filterChain)
         throws ServletException, IOException {

      // 1. Pega o header Authorization da requisição
      String header = request.getHeader("Authorization");

      // 2. Verifica se existe o token
      if (header != null && header.startsWith("Bearer ")) {
         // Extraimos somente o cabecalho
         String token = header.substring(7);

         // token certo
         if (this.jwtService.tokenValido(token)) {

            // extraimos o usuario do token
            String nomeDoUsuarioExtraidoDoToken = this.jwtService.extrairUsernameDoToken(token);
            // pegamos o usuario no banco
            Usuario usuarioDoBanco = (Usuario) this.usuarioService.loadUserByUsername(nomeDoUsuarioExtraidoDoToken);
            // Criamos um crachá / autenticacao pra esse usuario
            var autenticacao = new UsernamePasswordAuthenticationToken(usuarioDoBanco, null,
                  usuarioDoBanco.getAuthorities());

            System.out.println("USER OBJ: " + usuarioDoBanco.getUsername());
            System.out.println("ROLE OBJ: " + usuarioDoBanco.getCargo());
            System.out.println("AUTHORITIES: " + usuarioDoBanco.getAuthorities());

            // adicionamos esse crachá para o contexto do spring
            SecurityContextHolder.getContext().setAuthentication(autenticacao);
         }

         // token errado
         else {
            String mensagemErroEspecifica = this.jwtService.getMensagemEspecificaDeErroDoToken();
            ErroPadrao erroPadrao = new ErroPadrao(401, mensagemErroEspecifica);
            String erroEmJson = new ObjectMapper().writeValueAsString(erroPadrao);

            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType("application/json");
            response.setCharacterEncoding("UTF-8");
            response.getWriter().write(erroEmJson);
            return; // Mata a requisição aqui
         }
      } else {
         // filter chain cuida
      }
      // 5. Continua o fluxo normal da requisição
      filterChain.doFilter(request, response);
   }
}