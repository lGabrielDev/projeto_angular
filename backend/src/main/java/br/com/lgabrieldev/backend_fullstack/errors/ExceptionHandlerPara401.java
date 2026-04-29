package br.com.lgabrieldev.backend_fullstack.errors;

import java.io.IOException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.stereotype.Component;
import br.com.lgabrieldev.backend_fullstack.errors.DTOs.ErroPadrao;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import tools.jackson.databind.ObjectMapper;

@Component
public class ExceptionHandlerPara401 implements AuthenticationEntryPoint {

   @Override
   public void commence(HttpServletRequest request, HttpServletResponse response,
         org.springframework.security.core.AuthenticationException authException) throws IOException, ServletException {
      // Criamos o seu ErroPadrao
      ErroPadrao erroPadrao = new ErroPadrao(401, "nao informou token");

      // Convertemos para JSON
      String erroPadraoEmjson = new ObjectMapper().writeValueAsString(erroPadrao);

      response.setContentType("application/json");
      response.setCharacterEncoding("UTF-8");
      response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
      response.getWriter().write(erroPadraoEmjson);
   }
}