package br.com.lgabrieldev.backend_fullstack.models.empresa;

import org.springframework.stereotype.Service;

@Service
public class EmpresaService {

   //attributes
   private EmpresaRepository empresaRepository;

   //constructors
   public EmpresaService(EmpresaRepository empresaRepository) {
      this.empresaRepository = empresaRepository;
   }

   // =============================== CREATE ===============================
   public Empresa criarEmpresa(String nome) {

      Empresa empresa = new Empresa();
      empresa.setNome(nome);

      return empresaRepository.save(empresa);
   }
}