// Contas do Simulado Enade usadas pela página de desempenho e pelo PDF dela.

const media = (lista) => lista.reduce((soma, v) => soma + v, 0) / lista.length;

// Médias das três colunas (simulado, UFOP e Brasil), só com as questões que têm percentual oficial
// para comparar (as desconsideradas e as anuladas pelo INEP não têm).
export function mediasDe(questoes) {
  const comResultado = questoes.filter((q) => q.ufop !== null && q.brasil !== null);
  if (comResultado.length === 0) return null;
  return {
    quantas: comResultado.length,
    simulado: media(comResultado.map((q) => q.simulado)),
    ufop: media(comResultado.map((q) => q.ufop)),
    brasil: media(comResultado.map((q) => q.brasil)),
  };
}

// Edições de onde vieram as questões (o simulado pode juntar mais de uma), como "2021 e 2023"
export function nomeDasEdicoes({ edicao, questoes }) {
  return [...new Set(questoes.map((q) => q.edicao ?? edicao))].sort((x, y) => x - y).join(" e ");
}

// Rótulo da linha de média no fim da tabela
export const rotuloDaMedia = (quantas) =>
  quantas === 1
    ? "1 questão com resultado oficial"
    : `Média das ${quantas} questões com resultado oficial`;
