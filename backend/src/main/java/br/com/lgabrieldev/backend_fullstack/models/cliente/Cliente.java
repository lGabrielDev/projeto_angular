package br.com.lgabrieldev.backend_fullstack.models.cliente;


import java.util.ArrayList;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonManagedReference;

import br.com.lgabrieldev.backend_fullstack.models.empresa.Empresa;
import br.com.lgabrieldev.backend_fullstack.models.endereco.Endereco;
import br.com.lgabrieldev.backend_fullstack.models.orcamento.Orcamento;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor

@Entity
public class Cliente {

   //attributes
   @GeneratedValue(strategy = GenerationType.IDENTITY)
   @Id
   private Long id;

   //id exclusivo para cada empresa
   private Long numeroCliente;

   @Column(nullable = false)
   private String nome;

   private String sobrenome;
   private String email;
   private String telefone;
   private Boolean pendente = false;
   
   
   @OneToOne(mappedBy = "cliente", cascade = CascadeType.ALL)
   @JsonManagedReference
   private Endereco enderecoCompleto;


   @ManyToOne(optional = false)
   @JoinColumn(name = "empresa_id", nullable = false)
   private Empresa empresa;


   // Relacionamento 1:N com Orçamentos
   // Usamos mappedBy para indicar que o campo 'cliente' na classe Orcamento manda na relação
   @OneToMany(mappedBy = "cliente", cascade = CascadeType.ALL)
   private List<Orcamento> orcamentos = new ArrayList<>();


}
