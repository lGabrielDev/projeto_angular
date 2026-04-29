package br.com.lgabrieldev.backend_fullstack.models.orcamento;

import java.time.LocalDate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import br.com.lgabrieldev.backend_fullstack.auth.models.usuario.Usuario;
import br.com.lgabrieldev.backend_fullstack.errors.cliente.ClienteNaoEncontradoException;
import br.com.lgabrieldev.backend_fullstack.errors.orcamento.OrcamentoNaoEncontradoException;
import br.com.lgabrieldev.backend_fullstack.models.cliente.Cliente;
import br.com.lgabrieldev.backend_fullstack.models.cliente.ClienteRepository;
import br.com.lgabrieldev.backend_fullstack.models.item.Item;
import br.com.lgabrieldev.backend_fullstack.models.orcamento.DTOs.NovoStatusMotivoCancelamentoDto;
import br.com.lgabrieldev.backend_fullstack.models.orcamento.DTOs.OrcamentoFrontEndDto;
import br.com.lgabrieldev.backend_fullstack.models.orcamento.DTOs.OrcamentoFullDto;
import br.com.lgabrieldev.backend_fullstack.models.orcamento.DTOs.OrcamentoMapper;
import br.com.lgabrieldev.backend_fullstack.models.orcamento.enums.TipoServico;
import br.com.lgabrieldev.backend_fullstack.models.pedido.PedidoService;
import jakarta.transaction.Transactional;

@Service
public class OrcamentoService {

   private final ClienteRepository clienteRepository;
   private final OrcamentoRepository orcamentoRepository;
   private final PedidoService pedidoService;

   public OrcamentoService(
         ClienteRepository clienteRepository,
         OrcamentoRepository orcamentoRepository,
         PedidoService pedidoService) {

      this.clienteRepository = clienteRepository;
      this.orcamentoRepository = orcamentoRepository;
      this.pedidoService = pedidoService;
   }

   // ============================== LISTAR TODOS
   public Page<OrcamentoFullDto> listarTodos(
         Pageable pageable,
         String titulo,
         String nomeCliente,
         String status) {

      Usuario usuario = (Usuario) SecurityContextHolder
            .getContext()
            .getAuthentication()
            .getPrincipal();

      Long empresaId = usuario.getEmpresa().getId();

      Page<Orcamento> orcamentos;

      // ===================== titulo + cliente + status
      if (titulo != null && !titulo.isBlank()
            && nomeCliente != null && !nomeCliente.isBlank()
            && status != null && !status.isBlank()) {

         orcamentos = orcamentoRepository
               .findByEmpresaIdAndTituloContainingIgnoreCaseAndCliente_NomeContainingIgnoreCaseAndStatus(
                     empresaId, titulo, nomeCliente, status, pageable);
      }

      // ===================== titulo + status
      else if (titulo != null && !titulo.isBlank()
            && status != null && !status.isBlank()) {

         orcamentos = orcamentoRepository
               .findByEmpresaIdAndTituloContainingIgnoreCaseAndStatus(
                     empresaId, titulo, status, pageable);
      }

      // ===================== cliente + status
      else if (nomeCliente != null && !nomeCliente.isBlank()
            && status != null && !status.isBlank()) {

         orcamentos = orcamentoRepository
               .findByEmpresaIdAndCliente_NomeContainingIgnoreCaseAndStatus(
                     empresaId, nomeCliente, status, pageable);
      }

      // ===================== só status
      else if (status != null && !status.isBlank()) {

         orcamentos = orcamentoRepository
               .findByEmpresaIdAndStatus(empresaId, status, pageable);
      }

      // ===================== titulo + cliente
      else if (titulo != null && !titulo.isBlank()
            && nomeCliente != null && !nomeCliente.isBlank()) {

         orcamentos = orcamentoRepository
               .findByEmpresaIdAndTituloContainingIgnoreCaseAndCliente_NomeContainingIgnoreCase(
                     empresaId, titulo, nomeCliente, pageable);
      }

      // ===================== só titulo
      else if (titulo != null && !titulo.isBlank()) {

         orcamentos = orcamentoRepository
               .findByEmpresaIdAndTituloContainingIgnoreCase(
                     empresaId, titulo, pageable);
      }

      // ===================== só cliente
      else if (nomeCliente != null && !nomeCliente.isBlank()) {

         orcamentos = orcamentoRepository
               .findByEmpresaIdAndCliente_NomeContainingIgnoreCase(
                     empresaId, nomeCliente, pageable);
      }

      // ===================== DEFAULT (SEM FILTRO)
      else {
         orcamentos = orcamentoRepository
               .findByEmpresaId(empresaId, pageable);
      }

      return orcamentos.map(OrcamentoMapper::toFullDto);
   }

   // ============================== CREATE
   public OrcamentoFullDto criar(OrcamentoFrontEndDto dto) {

      Usuario usuario = (Usuario) SecurityContextHolder
            .getContext()
            .getAuthentication()
            .getPrincipal();

      Long empresaId = usuario.getEmpresa().getId();

      Orcamento orcamento = new Orcamento();

      // cliente já validado pela empresa
      Cliente cliente = clienteRepository
            .findByIdAndEmpresaId(dto.getCliente(), empresaId)
            .orElseThrow(() -> new ClienteNaoEncontradoException(
                  "Cliente não pertence à sua empresa"));

      orcamento.setEmpresa(usuario.getEmpresa());
      orcamento.setCliente(cliente);

      orcamento.setTitulo(dto.getTitulo());
      orcamento.setDesconto(dto.getDesconto());
      orcamento.setSinal(dto.getSinal());
      orcamento.setParcelas(dto.getParcelas());
      orcamento.setValorParcela(dto.getValorParcela());
      orcamento.setPrazoEntrega(dto.getPrazo_entrega());
      orcamento.setObservacao(dto.getObservacao());
      orcamento.setData(LocalDate.now());
      orcamento.setStatus("aguardando");

      orcamento.setMotivoCancelamento(null);
      orcamento.setTipoServico(
            TipoServico.transormarStringEmTipoServico(dto.getTipoServico()));

      orcamento.setQuantidadeItens(dto.getQuantidadeItens());
      orcamento.setSubtotal(dto.getSubtotal());
      orcamento.setTotal(dto.getTotal());

      Long ultimo = orcamentoRepository.findUltimoNumero(empresaId);
      orcamento.setNumeroOrcamento(ultimo + 1);

      Orcamento orcamentoSalvo = orcamentoRepository.save(orcamento);

      // itens
      if (dto.getItens() != null && !dto.getItens().isEmpty()) {
         dto.getItens().forEach(itemDto -> {
            Item item = new Item();
            item.setTitulo_item(itemDto.getTitulo_item());
            item.setQuantidade(itemDto.getQuantidade());
            item.setValor_unit(itemDto.getValor_unit());
            item.setSubtotal(itemDto.getSubtotal());

            item.setOrcamento(orcamentoSalvo);
            orcamentoSalvo.getItens().add(item);
         });

         orcamentoRepository.save(orcamentoSalvo);
      }

      return OrcamentoMapper.toFullDto(orcamentoSalvo);
   }

   // ============================== DELETE
   public void deletar(Long id) {

      Usuario usuario = (Usuario) SecurityContextHolder
            .getContext()
            .getAuthentication()
            .getPrincipal();

      Long empresaId = usuario.getEmpresa().getId();

      Orcamento orcamento = orcamentoRepository.findById(id)
            .orElseThrow(() -> new OrcamentoNaoEncontradoException("Orçamento não encontrado"));

      if (!orcamento.getEmpresa().getId().equals(empresaId)) {
         throw new OrcamentoNaoEncontradoException("Orçamento não pertence à sua empresa");
      }

      orcamentoRepository.delete(orcamento);
   }

   // ============================== EDITAR
   @Transactional
   public OrcamentoFullDto editar(Long id, OrcamentoFrontEndDto dto) {

      Usuario usuario = (Usuario) SecurityContextHolder
            .getContext()
            .getAuthentication()
            .getPrincipal();

      Long empresaId = usuario.getEmpresa().getId();

      Orcamento orcamento = orcamentoRepository.findById(id)
            .orElseThrow(() -> new OrcamentoNaoEncontradoException("Orçamento não encontrado"));

      if (!orcamento.getEmpresa().getId().equals(empresaId)) {
         throw new OrcamentoNaoEncontradoException("Orçamento não pertence à sua empresa");
      }

      // update básico
      orcamento.setTitulo(dto.getTitulo());
      orcamento.setDesconto(dto.getDesconto());
      orcamento.setSinal(dto.getSinal());
      orcamento.setParcelas(dto.getParcelas());
      orcamento.setValorParcela(dto.getValorParcela());
      orcamento.setPrazoEntrega(dto.getPrazo_entrega());
      orcamento.setObservacao(dto.getObservacao());
      orcamento.setTipoServico(
            TipoServico.transormarStringEmTipoServico(dto.getTipoServico()));

      orcamento.setQuantidadeItens(dto.getQuantidadeItens());
      orcamento.setSubtotal(dto.getSubtotal());
      orcamento.setTotal(dto.getTotal());

      // reset itens
      orcamento.getItens().clear();

      if (dto.getItens() != null) {
         dto.getItens().forEach(itemDto -> {
            Item item = new Item();
            item.setTitulo_item(itemDto.getTitulo_item());
            item.setQuantidade(itemDto.getQuantidade());
            item.setValor_unit(itemDto.getValor_unit());
            item.setSubtotal(itemDto.getSubtotal());

            item.setOrcamento(orcamento);
            orcamento.getItens().add(item);
         });
      }

      return OrcamentoMapper.toFullDto(orcamentoRepository.save(orcamento));
   }

   // ============================== ALTERAR STATUS
   @Transactional
   public OrcamentoFullDto alterarStatus(
         Long id,
         NovoStatusMotivoCancelamentoDto dto) {

      Usuario usuario = (Usuario) SecurityContextHolder
            .getContext()
            .getAuthentication()
            .getPrincipal();

      Long empresaId = usuario.getEmpresa().getId();

      // verificamos se o orcamneto id existe
      Orcamento orcamento = orcamentoRepository.findById(id)
            .orElseThrow(() -> new OrcamentoNaoEncontradoException("Orçamento não encontrado"));

      // verificamos se o orcamento nao pertence a outra empresa
      if (!orcamento.getEmpresa().getId().equals(empresaId)) {
         throw new OrcamentoNaoEncontradoException("Orçamento não pertence à sua empresa");
      }

      String status = dto.getNovoStatus().trim();

      orcamento.setStatus(status);

      // recusado
      if ("recusado".equalsIgnoreCase(status)) {
         orcamento.setMotivoCancelamento(dto.getMotivoCancelamento());
      } else {
         orcamento.setMotivoCancelamento(null);
      }

      Orcamento atualizado = orcamentoRepository.save(orcamento);

      // aprovado
      if ("aprovado".equalsIgnoreCase(status)) {
         orcamento.setDataAprovacao(LocalDate.now());
         this.pedidoService.criar(id);
      }

      return OrcamentoMapper.toFullDto(atualizado);
   }

   // ============================== PROX ID
   public Long buscarProximoId() {
      Usuario usuario = (Usuario) SecurityContextHolder
            .getContext()
            .getAuthentication()
            .getPrincipal();

      Long empresaId = usuario.getEmpresa().getId();
      return orcamentoRepository.findUltimoNumero(empresaId) + 1;
   }
}