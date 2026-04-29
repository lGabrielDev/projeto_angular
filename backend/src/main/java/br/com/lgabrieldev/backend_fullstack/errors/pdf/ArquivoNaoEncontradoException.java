package br.com.lgabrieldev.backend_fullstack.errors.pdf;


public class ArquivoNaoEncontradoException extends RuntimeException {

   // attributes
   private String nomeArquivo;
   private String caminhoDoArquivo;
   private String nomeCaminhoArquivo;
   private String methodQueAconteceuAException;

   // constructors
   public ArquivoNaoEncontradoException(String methodQueAconteceuAException, String caminhoDoArquivo, String nomeArquivo, String nomeCaminhoArquivo) {
      super("Arquivo nao encontrado");
      this.nomeArquivo = nomeArquivo;
      this.caminhoDoArquivo = caminhoDoArquivo;
      this.nomeCaminhoArquivo = nomeCaminhoArquivo;
      this.methodQueAconteceuAException = methodQueAconteceuAException;
   }

   //getters
   public String getNomeArquivo() {
      return nomeArquivo;
   }


   public String getCaminhoDoArquivo() {
      return caminhoDoArquivo;
   }


   public String getNomeCaminhoArquivo() {
      return nomeCaminhoArquivo;
   }


   public String getMethodQueAconteceuAException() {
      return methodQueAconteceuAException;
   }
   
}