package br.com.lgabrieldev.backend_fullstack.errors.usuario;

public class UsuarioNotFoundException extends RuntimeException{

   //constructors
   public UsuarioNotFoundException(String errorMessage){
      super(errorMessage);
   }

}