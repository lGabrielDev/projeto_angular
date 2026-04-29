package br.com.lgabrieldev.backend_fullstack.errors.orcamento;

public class OrcamentoNaoEncontradoException extends RuntimeException{
   
   //constructors
   public OrcamentoNaoEncontradoException(String errorMessage){
      super(errorMessage);
   }
}