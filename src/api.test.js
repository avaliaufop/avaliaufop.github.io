import { vi } from "vitest";

// importa o módulo de novo a cada teste, para ele ler a variável de ambiente do momento
async function carregar(url) {
  vi.resetModules();
  vi.stubEnv("VITE_API_URL", url);
  return (await import("./api")).API_URL;
}

afterEach(() => vi.unstubAllEnvs());

describe("API_URL", () => {
  it("sem configuração usa o backend local", async () => {
    expect(await carregar("")).toBe("http://localhost:3000/api");
  });

  it("VITE_API_URL troca o endereço da API", async () => {
    expect(await carregar("https://api.exemplo.edu.br/api")).toBe("https://api.exemplo.edu.br/api");
  });

  it("aceita um endereço relativo (site e API no mesmo domínio, atrás de um proxy)", async () => {
    expect(await carregar("/api")).toBe("/api");
    expect(await carregar("/api/")).toBe("/api");
  });

  it("tira a barra do final, para não gerar endereços com //", async () => {
    expect(await carregar("https://api.exemplo.edu.br/api/")).toBe(
      "https://api.exemplo.edu.br/api",
    );
    expect(await carregar("https://api.exemplo.edu.br/api///")).toBe(
      "https://api.exemplo.edu.br/api",
    );
  });
});

// A mesma tabela está em tests/exportar-estatico.test.js no back: as duas contas precisam bater
describe("site estático: rota da API -> arquivo", () => {
  it.each([
    ["/enade/cursos", "/enade/cursos.json"],
    ["/enade/ec?ano=2023", "/enade/ec/2023.json"],
    ["/enade/ec/questoes?ano=2019", "/enade/ec/questoes/2019.json"],
    ["/enade/si/desempenho-areas", "/enade/si/desempenho-areas.json"],
    ["/desempenho", "/desempenho.json"],
    ["/relatorios/curso", "/relatorios/curso.json"],
    ["/relatorios/2023/download", "/relatorios/2023/download.pdf"],
    ["/relatorios/curso/ec/2017/download", "/relatorios/curso/ec/2017/download.pdf"],
    ["/enade/imagens/2023/fg-1.webp", "/enade/imagens/2023/fg-1.webp"],
  ])("%s -> %s", async (rota, arquivo) => {
    const { arquivoDaRota } = await import("./api");
    expect(arquivoDaRota(rota)).toBe(arquivo);
  });

  it("endereco() só converte no site estático", async () => {
    const { endereco, API_URL } = await import("./api");
    expect(endereco("/enade/ec?ano=2023", false)).toBe(`${API_URL}/enade/ec?ano=2023`);
    expect(endereco("/enade/ec?ano=2023", true)).toBe(`${API_URL}/enade/ec/2023.json`);
  });
});
