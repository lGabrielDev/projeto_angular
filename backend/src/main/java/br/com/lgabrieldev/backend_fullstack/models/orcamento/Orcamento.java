package br.com.lgabrieldev.backend_fullstack.models.orcamento;

import br.com.lgabrieldev.backend_fullstack.models.cliente.Cliente;
import br.com.lgabrieldev.backend_fullstack.models.empresa.Empresa;
import br.com.lgabrieldev.backend_fullstack.models.item.Item;
import br.com.lgabrieldev.backend_fullstack.models.pedido.Pedido;
import br.com.lgabrieldev.backend_fullstack.models.orcamento.enums.MotivoCancelamento;
import br.com.lgabrieldev.backend_fullstack.models.orcamento.enums.TipoServico;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Data
@NoArgsConstructor
public class Orcamento {

   @Id
   @GeneratedValue(strategy = GenerationType.IDENTITY)
   private Long id;
   private Long numeroOrcamento; // id secundario por empresa

   private String titulo;

   @Enumerated(EnumType.STRING)
   private TipoServico tipoServico;

   private LocalDate data; // depois mudar para createdAt
   private LocalDate dataAprovacao;

   private BigDecimal desconto;

   @Column(columnDefinition = "TEXT")
   private String observacao;

   @Column(precision = 10, scale = 2)
   private BigDecimal sinal;

   private Integer parcelas;

   @Column(precision = 10, scale = 2)
   private BigDecimal valorParcela;

   private Integer prazoEntrega;

   // mappedBy: Aponta para o nome do atributo 'orcamento' na classe Item
   // cascade: ALL garante que salvar/deletar o orçamento afete os itens
   // orphanRemoval: Remove do banco itens que forem retirados da lista
   @OneToMany(mappedBy = "orcamento", cascade = CascadeType.ALL, orphanRemoval = true)
   private List<Item> itens = new ArrayList<>();

   // Conexão com a entidade Cliente
   @ManyToOne(fetch = FetchType.LAZY)
   @JoinColumn(name = "cliente_id") // Cria a FK no banco
   private Cliente cliente;

   // outros attributes adicionais
   private Integer quantidadeItens;

   @Column(precision = 10, scale = 2)
   private BigDecimal subtotal;

   @Column(precision = 10, scale = 2)
   private BigDecimal total;

   private String status;

   @Enumerated(EnumType.STRING)
   private MotivoCancelamento motivoCancelamento;

   @OneToOne(mappedBy = "orcamento", cascade = CascadeType.ALL)
   private Pedido pedido;

   @ManyToOne
   @JoinColumn(name = "empresa_id")
   private Empresa empresa;

}