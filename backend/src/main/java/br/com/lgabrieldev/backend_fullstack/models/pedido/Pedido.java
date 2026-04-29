package br.com.lgabrieldev.backend_fullstack.models.pedido;

import java.time.LocalDate;
import br.com.lgabrieldev.backend_fullstack.models.empresa.Empresa;
import br.com.lgabrieldev.backend_fullstack.models.orcamento.Orcamento;
import br.com.lgabrieldev.backend_fullstack.models.pedido.enums.EtapaPedido;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@NoArgsConstructor
public class Pedido {

   //attributes
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long numeroPedido; //id secundario de cada empresa

    private LocalDate createdAt;
    private LocalDate dataEntrega;

    @Enumerated(EnumType.STRING)
    private EtapaPedido etapa;

    @OneToOne
    @JoinColumn(name = "orcamento_id", unique = true)
    private Orcamento orcamento;

   @ManyToOne
   @JoinColumn(name = "empresa_id")
   private Empresa empresa;

}