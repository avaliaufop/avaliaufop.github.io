// Endereço da API (o backend). Fica definido só aqui: as páginas montam os endereços com `endereco()`.
//
// Em desenvolvimento, sem configurar nada, usa o backend local. Para apontar para outro
// endereço (por exemplo, na hora de publicar), defina VITE_API_URL antes do build:
//   VITE_API_URL=https://api.exemplo.edu.br/api npm run build
const PADRAO = "http://localhost:3000/api";

// a barra no final é removida para evitar endereços com "//"
export const API_URL = (import.meta.env.VITE_API_URL || PADRAO).replace(/\/+$/, "");

// Site estático (GitHub Pages): em vez do servidor, a API é uma pasta de arquivos gerada pelo
// script exportar-estatico.js do back. Ligado com VITE_API_ESTATICA=1 no build.
export const API_ESTATICA = import.meta.env.VITE_API_ESTATICA === "1";

// Converte uma rota da API no arquivo correspondente da versão estática (mesma conta do back):
//   /enade/ec?ano=2023           -> /enade/ec/2023.json
//   /relatorios/2023/download    -> /relatorios/2023/download.pdf
//   /enade/imagens/2023/fg-1.webp   (arquivo, fica igual)
export function arquivoDaRota(rota) {
  const [caminho, busca] = rota.split("?");
  if (caminho.startsWith("/enade/imagens/")) return caminho;
  if (caminho.endsWith("/download")) return `${caminho}.pdf`;
  const valores = [...new URLSearchParams(busca ?? "").values()];
  return `${[caminho, ...valores].join("/")}.json`;
}

// Endereço completo de uma rota, por exemplo endereco("/enade/cursos")
export function endereco(rota, estatica = API_ESTATICA) {
  return `${API_URL}${estatica ? arquivoDaRota(rota) : rota}`;
}
