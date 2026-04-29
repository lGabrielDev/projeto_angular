package br.com.lgabrieldev.backend_fullstack.errors.genericos;

public class CampoNullException extends RuntimeException{
   
      //constructors
   public CampoNullException(String errorMessage){
      super(errorMessage);
   }
}
