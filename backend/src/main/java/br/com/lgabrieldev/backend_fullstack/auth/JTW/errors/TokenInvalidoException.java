package br.com.lgabrieldev.backend_fullstack.auth.JTW.errors;

public class TokenInvalidoException extends RuntimeException{
   
   public TokenInvalidoException(String errorMessage){
      super(errorMessage);
   }
}
