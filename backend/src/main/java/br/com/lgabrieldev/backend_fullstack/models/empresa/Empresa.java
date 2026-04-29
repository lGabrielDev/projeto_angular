package br.com.lgabrieldev.backend_fullstack.models.empresa;

import java.util.ArrayList;
import java.util.List;
import com.fasterxml.jackson.annotation.JsonIgnore;
import br.com.lgabrieldev.backend_fullstack.auth.models.usuario.Usuario;
import br.com.lgabrieldev.backend_fullstack.models.cliente.Cliente;
import br.com.lgabrieldev.backend_fullstack.models.orcamento.Orcamento;
import br.com.lgabrieldev.backend_fullstack.models.pedido.Pedido;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor

public class Empresa {

   @Id
   @GeneratedValue(strategy = GenerationType.IDENTITY)
   private Long id;

   @Column(nullable = false)
   private String nome;

   @OneToMany(mappedBy = "empresa")
   @JsonIgnore
   private List<Usuario> usuarios;

   @OneToMany(mappedBy = "empresa")
   private List<Cliente> clientes = new ArrayList<>();

   @OneToMany(mappedBy = "empresa")
   @JsonIgnore
   private List<Orcamento> orcamentos = new ArrayList<>();

   
   @OneToMany(mappedBy = "empresa")
   @JsonIgnore
   private List<Pedido> pedidos = new ArrayList<>();

   
   @Override
   public String toString() {
      return "Empresa{id=" + id + ", nome=" + nome + "}";
   }

}
