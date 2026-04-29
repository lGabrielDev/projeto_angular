package br.com.lgabrieldev.backend_fullstack.models.empresa.DTOs;

public class EmpresaDto {

   private Long id;
   private String nome;

   public EmpresaDto(Long id, String nome) {
      this.id = id;
      this.nome = nome;
   }

   public Long getId() {
      return id;
   }

   public String getNome() {
      return nome;
   }
}