// Tudo que muda no site está aqui. Para trocar o carro, o preço ou as fotos, mexa só neste arquivo.
//
// SITE: dados do Victor e da loja.
//   rascunho: true mostra os espaços "falta". Troque para false quando o Victor mandar tudo.
//   horario, fotoVictor, garantia, dataPreco: vazios = ainda não chegou. Preencha e o espaço some.
window.SITE = {
  whatsapp: "5519999238927",
  instagram: "victor.automec",
  endereco: ["Chevrolet Automec", "Av. Presidente Vargas, 2471", "Vila Homero, Indaiatuba, SP"],
  mapa: "https://www.google.com/maps/search/?api=1&query=Av.+Presidente+Vargas%2C+2471%2C+Vila+Homero%2C+Indaiatuba%2C+SP",
  mostrarPreco: true,
  rascunho: true,
  horario: "",     // ex.: "Segunda a sexta, 9h às 18h"
  fotoVictor: "",  // ex.: "fotos/victor.jpg"
  garantia: "",    // ex.: "Garantia de 90 dias para motor e câmbio" (só com o que a loja confirmar)
  dataPreco: ""    // ex.: "20/12/2026"
};

// CARROS: um bloco por carro. Cada carro novo é outro bloco igual a este, separado por vírgula.
//   destaque: true = abre na tela. Se nenhum tiver, abre o primeiro.
//   fotos: todas as fotos, em fotos/<id>/. A primeira é a capa se "capa" ficar vazio.
//   volta: as fotos de fora, na ordem de quem anda em volta do carro. Com 2 ou mais, aparece o botão de dar a volta.
//          Sem "volta", o botão passa por todas as fotos.
//   legendas: nome de cada foto da volta e da galeria (texto curto, sem inventar).
window.CARROS = [
  {
    id: "equinox-rs", destaque: true,
    marca: "Chevrolet", modelo: "Equinox RS", versao: "1.5 16V Turbo · AWD · automático",
    ano: "2024/2025", km: 9067, cambio: "Automático", cor: "Branco", combustivel: "Gasolina", preco: 225900,
    capa: "f01.jpg",
    volta: ["f01.jpg", "f02.jpg", "f03.jpg", "f06.jpg", "f05.jpg", "f08.jpg"],
    fotos: ["f01.jpg", "f02.jpg", "f03.jpg", "f06.jpg", "f05.jpg", "f08.jpg", "f14.jpg", "f17.jpg", "f09.jpg", "f10.jpg", "f13.jpg", "f12.jpg", "f11.jpg", "f07.jpg"],
    legendas: {
      "f01.jpg": "Frente, lado esquerdo", "f02.jpg": "Frente", "f03.jpg": "Frente, lado direito",
      "f06.jpg": "Traseira, lado direito", "f05.jpg": "Traseira", "f08.jpg": "Porta-malas",
      "f14.jpg": "Painel", "f17.jpg": "Volante e painel digital", "f09.jpg": "Posto do motorista",
      "f10.jpg": "Banco da frente", "f13.jpg": "Banco de trás", "f12.jpg": "Teto solar", "f11.jpg": "Regulagem do banco", "f07.jpg": "Roda"
    },
    itens: ["Teto solar", "Bancos de couro", "Tração nas 4 rodas", "Kit multimídia", "Sensor de estacionamento traseiro", "Sensor de chuva", "Volante com regulagem de altura", "Entrada USB"],
    chamada: "Aceito seu usado na troca. Entrada em até 10x sem juros no cartão. Periciado, revisado e com garantia da loja.",
    link: "https://app.grupoautomec.com.br/estoque/link/nUAtBWaVMFKTT6Vv?l=13"
  }
];
