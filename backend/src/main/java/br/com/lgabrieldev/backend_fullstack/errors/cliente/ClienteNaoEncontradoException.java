package br.com.lgabrieldev.backend_fullstack.errors.cliente;

public class ClienteNaoEncontradoException extends RuntimeException{
   
   //constructors
   public ClienteNaoEncontradoException(String errorMessage){
      super(errorMessage);
   }
}
