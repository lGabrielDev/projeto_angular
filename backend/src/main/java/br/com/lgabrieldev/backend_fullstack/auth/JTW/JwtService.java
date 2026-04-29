package br.com.lgabrieldev.backend_fullstack.auth.JTW;

import java.security.Key;
import java.util.Date;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import br.com.lgabrieldev.backend_fullstack.auth.models.usuario.Usuario;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.MalformedJwtException;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import io.jsonwebtoken.security.SignatureException;

@Service
public class JwtService {

   // attributes
   @Value("${jwt.chave_secreta}")
   public String chavePrivada;

   @Value("${jwt.tempo_expiracao}")
   public Long tempoExpiracao;

   private String mensagemEspecificaDeErroDoToken;

   // ====================================== gerar TOKEN
   // ======================================
   public String gerarToken(Usuario usuarioLogadoCorretamente) {

      // estamos criando a chave privada / secret que vamos informar pra esse token..
      // Lembrando...
      // 1. Header do JWT
      // 2. Payload do JWT
      // 3. Secret / chave privada desse JWT
      Key key = Keys.hmacShaKeyFor(this.chavePrivada.getBytes());

      return Jwts.builder()
            // payload
            .setSubject(usuarioLogadoCorretamente.getUsername()) // quem é o usuário
            .claim("userId", usuarioLogadoCorretamente.getId()) // 👈 aqui adiciona o ID
            .claim("empresaId", usuarioLogadoCorretamente.getEmpresa().getId())
            .claim("nomeEmpresa", usuarioLogadoCorretamente.getEmpresa().getNome())

            .setIssuedAt(new Date()) // quando foi criado
            .setExpiration(new Date(System.currentTimeMillis() + this.tempoExpiracao)) // expiração
            .signWith(key, SignatureAlgorithm.HS256) // assinatura
            .compact(); // gera o token final
   }

   // ====================================== verificar se TOKEN está correto
   // ======================================
   public boolean tokenValido(String token) {
      try {
         Key key = Keys.hmacShaKeyFor(this.chavePrivada.getBytes());

         Jwts.parserBuilder()
               .setSigningKey(key)
               .build()
               .parseClaimsJws(token);

         return true;

      } catch (ExpiredJwtException e) {
         System.out.println("⏰ [JWT] Erro: Token expirado!");
         this.mensagemEspecificaDeErroDoToken = "⏰ [JWT] Erro: Token expirado!";
         return false;
      } catch (SignatureException e) {
         // Se SignatureException ainda não aparecer, use
         // io.jsonwebtoken.security.SecurityException
         System.out.println("🔐 [JWT] Erro: Assinatura inválida!");
         this.mensagemEspecificaDeErroDoToken = "🔐 [JWT] Erro: Assinatura inválida!";
         return false;
      } catch (MalformedJwtException e) {
         System.out.println("📦 [JWT] Erro: Token malformado!");
         this.mensagemEspecificaDeErroDoToken = "📦 [JWT] Erro: Token malformado!";
         return false;
      } catch (Exception e) {
         System.out.println("🛑 [JWT] Erro genérico no seu token");
         this.mensagemEspecificaDeErroDoToken = "🛑 [JWT] Erro genérico no seu token";
         return false;
      }
   }
   
   // ====================== pegar mensagem de erro
   // ========================
   public String getMensagemEspecificaDeErroDoToken() {
      return this.mensagemEspecificaDeErroDoToken;
   }

   // ====================================== extrair USERNAME do token
   // ======================================
   public String extrairUsernameDoToken(String token) {
      Key key = Keys.hmacShaKeyFor(this.chavePrivada.getBytes());

      return Jwts.parserBuilder()
            .setSigningKey(key)
            .build()
            .parseClaimsJws(token) // Abre o token
            .getBody() // Pega o corpo (payload)
            .getSubject(); // Pega o username que você salvou lá no login
   }
}