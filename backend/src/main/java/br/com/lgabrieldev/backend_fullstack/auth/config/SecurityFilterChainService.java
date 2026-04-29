package br.com.lgabrieldev.backend_fullstack.auth.config;

import br.com.lgabrieldev.backend_fullstack.errors.ExceptionHandlerPara401;
import br.com.lgabrieldev.backend_fullstack.errors.ExceptionHandlerPara403;
import java.util.List;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import br.com.lgabrieldev.backend_fullstack.auth.JTW.FiltroSeguranca;

@Configuration
@EnableWebSecurity
public class SecurityFilterChainService {

   // attributes
   private final FiltroSeguranca filtroSeguranca;
   private final ExceptionHandlerPara403 exceptionHandlerPara403;
   private final ExceptionHandlerPara401 exceptionHandlerPara401;

   // constructors
   public SecurityFilterChainService(FiltroSeguranca filtroSeguranca,
         ExceptionHandlerPara401 exceptionHandlerPara401, ExceptionHandlerPara403 exceptionHandlerPara403) {
      this.filtroSeguranca = filtroSeguranca;

      this.exceptionHandlerPara401 = exceptionHandlerPara401;
      this.exceptionHandlerPara403 = exceptionHandlerPara403;
   }

   // setando a autenticacao e os filtros
   @Bean
   public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

      return http
            .csrf(csrf -> csrf.disable())
            .cors(cors -> cors.configurationSource(request -> {
               CorsConfiguration config = new CorsConfiguration();
               config.setAllowedOriginPatterns(List.of("*"));
               config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "PATCH"));
               config.setAllowedHeaders(List.of("*"));
               return config;
            }))

            // regras de acesso
            .authorizeHttpRequests(auth -> auth
                  // usuarios admin
                  .requestMatchers(HttpMethod.POST, "/auth/login").permitAll()
                  .requestMatchers(HttpMethod.POST, "/usuarios/admin").permitAll()
                  .requestMatchers(HttpMethod.GET, "/usuarios/exists/**").permitAll()
                  // usuarios comum
                  .requestMatchers(HttpMethod.POST, "/usuarios/comum").hasAnyAuthority("ADMIN")
                  // erros
                  .requestMatchers("/auth/**", "/error").permitAll()

                  .anyRequest().authenticated())

            // tratar erros 401 e 403
            .exceptionHandling(ex -> ex
                  .authenticationEntryPoint(this.exceptionHandlerPara401)
                  .accessDeniedHandler(this.exceptionHandlerPara403))

            // filtro JWT
            .addFilterBefore(this.filtroSeguranca,
                  UsernamePasswordAuthenticationFilter.class)

            .build();
   }
}