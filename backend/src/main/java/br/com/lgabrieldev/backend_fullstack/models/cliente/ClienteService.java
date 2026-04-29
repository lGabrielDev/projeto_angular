package br.com.lgabrieldev.backend_fullstack.models.cliente;

import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import br.com.lgabrieldev.backend_fullstack.auth.models.usuario.Usuario;
import br.com.lgabrieldev.backend_fullstack.auth.models.usuario.UsuarioService;
import br.com.lgabrieldev.backend_fullstack.errors.cliente.ClienteNaoEncontradoException;
import br.com.lgabrieldev.backend_fullstack.models.cliente.DTOs.ClienteDoFront;
import br.com.lgabrieldev.backend_fullstack.models.cliente.DTOs.ClienteFullDto;
import br.com.lgabrieldev.backend_fullstack.models.cliente.DTOs.ClienteMapper;
import br.com.lgabrieldev.backend_fullstack.models.empresa.Empresa;
import br.com.lgabrieldev.backend_fullstack.models.endereco.Endereco;

@Service
public class ClienteService {

   // attributes
   private ClienteRepository clienteRepository;
   private UsuarioService usuarioService;

   // constructors
   public ClienteService(ClienteRepository clienteRepository, UsuarioService usuarioService) {
      this.clienteRepository = clienteRepository;
      this.usuarioService = usuarioService;
   }

   // ----------------- Get All Clientes -----------------
   public Page<ClienteFullDto> listarTodos(
         Pageable pageable,
         Boolean pendente,
         String nome,
         Long idCliente) {

      // 1. empresa sempre vem do usuário logado (NUNCA do front)
      Usuario usuario = (Usuario) SecurityContextHolder
            .getContext()
            .getAuthentication()
            .getPrincipal();

      Long empresaId = usuario.getEmpresa().getId();

      // 2. busca por ID (com segurança de empresa)
      if (idCliente != null) {

         Cliente cliente = clienteRepository
               .findByIdAndEmpresaId(idCliente, empresaId)
               .orElseThrow(() -> new ClienteNaoEncontradoException("Cliente não encontrado"));

         return new PageImpl<>(
               List.of(cliente),
               pageable,
               1).map(ClienteMapper::toFullDto);
      }

      // 3. nome + pendente
      if (nome != null && !nome.isBlank() && pendente != null) {

         return clienteRepository
               .findByEmpresaIdAndPendenteAndNomeContainingIgnoreCase(
                     empresaId, pendente, nome, pageable)
               .map(ClienteMapper::toFullDto);
      }

      // 4. só nome
      if (nome != null && !nome.isBlank()) {

         return clienteRepository
               .findByEmpresaIdAndNomeContainingIgnoreCase(
                     empresaId, nome, pageable)
               .map(ClienteMapper::toFullDto);
      }

      // 5. só pendente
      if (pendente != null) {

         return clienteRepository
               .findAllByEmpresaIdAndPendente(
                     empresaId, pendente, pageable)
               .map(ClienteMapper::toFullDto);
      }

      // 6. sem filtro (lista geral da empresa)
      return clienteRepository
            .findAllByEmpresaId(empresaId, pageable)
            .map(ClienteMapper::toFullDto);
   }

   // ----------------- Get Cliente pelo #ID -----------------
   public ClienteFullDto buscarPorId(Long id) {

      // pega o usuario logado
      Usuario usuario = (Usuario) SecurityContextHolder
            .getContext()
            .getAuthentication()
            .getPrincipal();

      Long empresaId = usuario.getEmpresa().getId();

      Cliente cliente = clienteRepository
            .findByIdAndEmpresaId(id, empresaId)
            .orElseThrow(() -> new ClienteNaoEncontradoException("Cliente não encontrado"));

      return ClienteMapper.toFullDto(cliente);
   }

   // ----------------- cadastrar -----------------
   public ClienteFullDto salvar(ClienteDoFront dto) {

      // pegamos o usuario logado
      Usuario usuario = (Usuario) SecurityContextHolder
            .getContext()
            .getAuthentication()
            .getPrincipal();

      Long empresaId = usuario.getEmpresa().getId();

      Empresa empresa = new Empresa();
      empresa.setId(empresaId);

      Cliente cliente = new Cliente();
      cliente.setNome(dto.getNome());
      cliente.setSobrenome(dto.getSobrenome());
      cliente.setEmail(dto.getEmail());
      cliente.setTelefone(dto.getTelefone());
      cliente.setPendente(false);

      cliente.setEmpresa(empresa); // 👈 AQUI é o ponto principal

      Endereco endereco = new Endereco();
      endereco.setCep(dto.getCep());
      endereco.setRua(dto.getRua());
      endereco.setBairro(dto.getBairro());
      endereco.setCidade(dto.getCidade());
      endereco.setUf(dto.getUf());
      endereco.setNumero_casa(dto.getNumero_casa());

      endereco.setCliente(cliente);
      cliente.setEnderecoCompleto(endereco);

      Long ultimo = clienteRepository.findUltimoNumero(empresaId);
      cliente.setNumeroCliente(ultimo + 1);

      return ClienteMapper.toFullDto(
            clienteRepository.save(cliente));
   }

   // ----------------- alterar -----------------
   public ClienteFullDto alterar(Long id, ClienteDoFront dto) {

      Usuario usuario = (Usuario) SecurityContextHolder
            .getContext()
            .getAuthentication()
            .getPrincipal();

      Long empresaId = usuario.getEmpresa().getId();

      Cliente clienteExistente = clienteRepository
            .findByIdAndEmpresaId(id, empresaId)
            .orElseThrow(() -> new ClienteNaoEncontradoException("Cliente não encontrado"));

      clienteExistente.setNome(dto.getNome());
      clienteExistente.setSobrenome(dto.getSobrenome());
      clienteExistente.setEmail(dto.getEmail());
      clienteExistente.setTelefone(dto.getTelefone());

      Endereco endereco = clienteExistente.getEnderecoCompleto();

      endereco.setCep(dto.getCep());
      endereco.setRua(dto.getRua());
      endereco.setBairro(dto.getBairro());
      endereco.setCidade(dto.getCidade());
      endereco.setUf(dto.getUf());
      endereco.setNumero_casa(dto.getNumero_casa());

      return ClienteMapper.toFullDto(
            clienteRepository.save(clienteExistente));
   }

   // ----------------- deletar -----------------
   public void deletar(Long clienteId) {

      Usuario usuario = (Usuario) SecurityContextHolder
            .getContext()
            .getAuthentication()
            .getPrincipal();

      Long empresaId = usuario.getEmpresa().getId();

      Cliente cliente = clienteRepository
            .findByIdAndEmpresaId(clienteId, empresaId)
            .orElseThrow(() -> new ClienteNaoEncontradoException("Cliente não encontrado"));

      clienteRepository.delete(cliente);
   }

   // ----------------- proximo id secundario da sequencia -----------------
   public Long buscarProximoId() {
      Usuario usuario = (Usuario) SecurityContextHolder
            .getContext()
            .getAuthentication()
            .getPrincipal();

      Long empresaId = usuario.getEmpresa().getId();
      return clienteRepository.findUltimoNumero(empresaId) + 1;
   }
}
