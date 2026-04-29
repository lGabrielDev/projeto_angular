package br.com.lgabrieldev.backend_fullstack.manipular_arquivos;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import org.springframework.stereotype.Component;

@Component
public class ConversorFileToBytes {
   
   public byte[] converterFileToBytes(File file){
      byte[] arquivoEmBytes;
      try{
         arquivoEmBytes =  Files.readAllBytes(file.toPath());
      }
      catch(IOException e){
         throw new RuntimeException("converterFileToBytes(), classe 'ConversorFileToBytes' ==> Arquivo nao encontrado");
      }

      return arquivoEmBytes;
   }
}
