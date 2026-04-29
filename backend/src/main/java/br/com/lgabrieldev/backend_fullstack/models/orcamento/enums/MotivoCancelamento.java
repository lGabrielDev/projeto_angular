package br.com.lgabrieldev.backend_fullstack.models.orcamento.enums;

public enum MotivoCancelamento {
    MUITO_CARO("Muito caro"),
    PRAZO_LONGO("Prazo longo"),
    FORMA_PAGAMENTO("Forma de pagamento"),
    OUTRO("Outro");

    private String motivo;

    private MotivoCancelamento(String motivo) {
        this.motivo = motivo;
    }


    //getters
    public String getMotivo() {
        return motivo;
    }
}