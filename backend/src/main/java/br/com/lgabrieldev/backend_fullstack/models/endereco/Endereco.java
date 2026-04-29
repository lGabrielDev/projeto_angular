package br.com.lgabrieldev.backend_fullstack.models.endereco;

import com.fasterxml.jackson.annotation.JsonBackReference;
import br.com.lgabrieldev.backend_fullstack.models.cliente.Cliente;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor

@Entity
public class Endereco {

   //attributes
   @Id
   @GeneratedValue(strategy = GenerationType.IDENTITY)
   private Long id;

   private String cep;
   private String rua;
   private String bairro;
   private String cidade;
   private String uf;
   private String numero_casa;

  
   @OneToOne(optional = false) // No JPA: o endereço não existe sem cliente
   @JoinColumn(name = "cliente_id", referencedColumnName = "id", nullable = false) // No Banco: NOT NULL
   @JsonBackReference
   private Cliente cliente;
}
