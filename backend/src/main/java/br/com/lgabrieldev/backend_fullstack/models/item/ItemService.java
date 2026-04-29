package br.com.lgabrieldev.backend_fullstack.models.item;

import org.springframework.stereotype.Service;

import br.com.lgabrieldev.backend_fullstack.models.cliente.Cliente;
import br.com.lgabrieldev.backend_fullstack.models.cliente.DTOs.ClienteDoFront;
import br.com.lgabrieldev.backend_fullstack.models.endereco.Endereco;

@Service
public class ItemService {
 
   //attributes
   private ItemRepository itemRepository;

   //constructors
   public ItemService(ItemRepository itemRepository){
      this.itemRepository = itemRepository;
   }

   // ------------------------------ create ------------------------------
     // ----------------- cadastrar  -----------------
   public Cliente criar() {
      return null;
   }

}
