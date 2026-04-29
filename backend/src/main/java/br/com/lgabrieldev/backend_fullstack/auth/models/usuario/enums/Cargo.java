package br.com.lgabrieldev.backend_fullstack.auth.models.usuario.enums;

public enum Cargo {

   ADMIN("ADMIN", "administrador"),
   USUARIO("USUARIO", "usuário comum");

   private final String role;
   private final String label;

   Cargo(String role, String label) {
      this.role = role;
      this.label = label;
   }

   public String getRole() {
      return role;
   }

   public String getLabel() {
      return label;
   }
}