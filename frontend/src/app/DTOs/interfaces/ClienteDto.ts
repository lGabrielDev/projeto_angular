interface ClienteDto{
   //attributes
   id: number;
   numeroCliente: number;
   nome: string;
   sobrenome: string;
   email: string;
   telefone: string;
   enderecoCompleto: EnderecoDto;
   pendente: boolean;
}