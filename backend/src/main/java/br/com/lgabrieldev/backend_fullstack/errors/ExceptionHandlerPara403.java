package br.com.lgabrieldev.backend_fullstack.errors;

import java.io.IOException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.stereotype.Component;
import br.com.lgabrieldev.backend_fullstack.errors.DTOs.ErroPadrao;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import tools.jackson.databind.ObjectMapper;

@Component
public class ExceptionHandlerPara403 implements AccessDeniedHandler {

   @Override
   public void handle(HttpServletRequest request,
         HttpServletResponse response,
         AccessDeniedException accessDeniedException) throws IOException {

      ErroPadrao erroPadrao = new ErroPadrao(
            403,
            "Conseguiu logar, mas nao tem o cargo...");

      String json = new ObjectMapper().writeValueAsString(erroPadrao);

      response.setContentType("application/json");
      response.setCharacterEncoding("UTF-8");
      response.setStatus(HttpServletResponse.SC_FORBIDDEN);
      response.getWriter().write(json);
   }
}