package br.com.lgabrieldev.backend_fullstack.errors;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import br.com.lgabrieldev.backend_fullstack.auth.JTW.errors.TokenInvalidoException;
import br.com.lgabrieldev.backend_fullstack.errors.DTOs.ErroPadrao;
import br.com.lgabrieldev.backend_fullstack.errors.DTOs.ErroPadraoArquivoNaoEncontrado;
import br.com.lgabrieldev.backend_fullstack.errors.cliente.ClienteNaoEncontradoException;
import br.com.lgabrieldev.backend_fullstack.errors.genericos.CampoNullException;
import br.com.lgabrieldev.backend_fullstack.errors.orcamento.OrcamentoNaoEncontradoException;
import br.com.lgabrieldev.backend_fullstack.errors.pdf.ArquivoNaoEncontradoException;
import br.com.lgabrieldev.backend_fullstack.errors.usuario.UsuarioNotFoundException;

@RestControllerAdvice
public class GlobalExceptionHandler {

   // ========================== CLIENTE ==========================
   @ExceptionHandler(ClienteNaoEncontradoException.class)
   public ResponseEntity<ErroPadrao> tratarClienteNaoEncontrado(ClienteNaoEncontradoException e) {
      return ResponseEntity.status(HttpStatus.NOT_FOUND)
            .body(new ErroPadrao(404, "Cliente não existe no banco"));
   }

   // ========================== ORÇAMENTO ==========================
   @ExceptionHandler(OrcamentoNaoEncontradoException.class)
   public ResponseEntity<ErroPadrao> tratarOrcamentoNaoEncontrado(OrcamentoNaoEncontradoException e) {
      return ResponseEntity.status(HttpStatus.NOT_FOUND)
            .body(new ErroPadrao(404, e.getMessage()));
   }

   // ========================== AUTENTICAÇÃO / JWT ==========================
   @ExceptionHandler(TokenInvalidoException.class)
   public ResponseEntity<ErroPadrao> tratarTokenInvalido(TokenInvalidoException e) {
      return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
            .body(new ErroPadrao(401, "Token inválido"));
   }

   @ExceptionHandler(UsuarioNotFoundException.class)
   public ResponseEntity<ErroPadrao> tratarUsuarioNaoEncontrado(UsuarioNotFoundException e) {
      return ResponseEntity.status(HttpStatus.NOT_FOUND)
            .body(new ErroPadrao(404, "Usuário não encontrado"));
   }

   @ExceptionHandler(BadCredentialsException.class)
   public ResponseEntity<ErroPadrao> tratarSenhaIncorreta(BadCredentialsException e) {
      return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
            .body(new ErroPadrao(401, "Senha incorreta"));
   }

   // ========================== BANCO (INTEGRIDADE) ==========================
   @ExceptionHandler(DataIntegrityViolationException.class)
   public ResponseEntity<ErroPadrao> tratarIntegridade(DataIntegrityViolationException e) {

      Throwable causa = e.getMostSpecificCause();
      String msg = (causa != null) ? causa.getMessage() : "";

      String mensagemErro = "Erro de integridade de dados";

      // UNIQUE
      if (msg.contains("duplicate") || msg.contains("already exists")) {
         String campo = extrairCampo(msg);
         mensagemErro = "Valor duplicado no campo: " + campo;
      }

      // NOT NULL
      else if (msg.contains("null value")) {
         String campo = extrairCampo(msg);
         mensagemErro = "Campo obrigatório não informado: " + campo;
      }

      return ResponseEntity.status(HttpStatus.CONFLICT)
            .body(new ErroPadrao(409, mensagemErro));
   }

   // ========================== REQUEST / JSON ==========================
   @ExceptionHandler(HttpMessageNotReadableException.class)
   public ResponseEntity<ErroPadrao> tratarJsonInvalido(HttpMessageNotReadableException e) {
      return ResponseEntity.status(HttpStatus.BAD_REQUEST)
            .body(new ErroPadrao(400, e.getMessage()));
   }

   @ExceptionHandler(CampoNullException.class)
   public ResponseEntity<ErroPadrao> tratarCampoNull(CampoNullException e) {
      return ResponseEntity.status(HttpStatus.BAD_REQUEST)
            .body(new ErroPadrao(400, e.getMessage()));
   }

   // ========================== FALLBACK (PEGA TUDO) Uusrio
   // ==========================
   @ExceptionHandler(Exception.class)
   public ResponseEntity<ErroPadrao> tratarErroGenerico(Exception e) {
      return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
            .body(new ErroPadrao(500, e.getMessage()));
   }

   // ========================== ARQUIVO NAO ENCONTRADO ==========================
   @ExceptionHandler(ArquivoNaoEncontradoException.class)
   public ResponseEntity<ErroPadraoArquivoNaoEncontrado> tratarArquivoNaoEncontrado(ArquivoNaoEncontradoException e) {
      return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
            .body(new ErroPadraoArquivoNaoEncontrado(500, "Arquivo nao encontrado!",
                  e.getMethodQueAconteceuAException(), e.getNomeArquivo(), e.getCaminhoDoArquivo(),
                  e.getNomeCaminhoArquivo()));
   }

   // ========================== EXTRATOR DE CAMPO ==========================
   private String extrairCampo(String msg) {

      if (msg == null)
         return "desconhecido";

      // NOT NULL
      if (msg.contains("column")) {
         int start = msg.indexOf("column \"") + 8;
         int end = msg.indexOf("\"", start);

         if (start > 7 && end > start) {
            return msg.substring(start, end);
         }
      }

      // UNIQUE (Postgres)
      if (msg.contains("(") && msg.contains(")")) {
         int start = msg.indexOf("(");
         int end = msg.indexOf(")");

         if (end > start) {
            return msg.substring(start + 1, end);
         }
      }

      return "desconhecido";
   }
}