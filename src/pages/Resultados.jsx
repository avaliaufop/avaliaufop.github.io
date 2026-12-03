import { useState, useEffect } from "react";
import Topico from "../components/Topico";
import ListaDeRelatorios from "../components/ListaDeRelatorios";
import BotaoPdf from "../components/BotaoPdf";
import { baixarPdf } from "../pdf";
import { endereco } from "../api";

const formatar = (n) =>
  n.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

// Selo "acima/abaixo da média do Brasil" ao lado de cada comparação
function Diferenca({ curso, brasil }) {
  const dif = Math.round((curso - brasil) * 10) / 10;
  if (dif === 0) return <span className="selo selo-igual">igual ao Brasil</span>;
  return dif > 0 ? (
    <span className="selo selo-acima">▲ {formatar(dif)} acima do Brasil</span>
  ) : (
    <span className="selo selo-abaixo">▼ {formatar(Math.abs(dif))} abaixo do Brasil</span>
  );
}

// Duas barras (ICEA e Brasil) na mesma escala, de 0 a 100
function Barras({ curso, brasil, sufixo = "" }) {
  const linhas = [
    { nome: "ICEA", valor: curso, classe: "barra-icea" },
    { nome: "Brasil", valor: brasil, classe: "barra-brasil" },
  ];

  return (
    <div className="barras-duplas">
      {linhas.map((l) => (
        <div className="barra-dupla" key={l.nome}>
          <span className="barra-dupla-nome">{l.nome}</span>
          <span className="barra-dupla-trilho">
            <span className={l.classe} style={{ width: `${l.valor}%` }} />
          </span>
          <span className="barra-dupla-valor">
            {sufixo ? Math.round(l.valor) : formatar(l.valor)}
            {sufixo}
          </span>
        </div>
      ))}
    </div>
  );
}

function Resultados() {
  const [dados, setDados] = useState(null);
  const [relatorios, setRelatorios] = useState([]);
  const [erro, setErro] = useState(false);
  const [chave, setChave] = useState("ec");

  useEffect(() => {
    Promise.all([
      fetch(endereco(`/resultados`)).then((r) => r.json()),
      fetch(endereco(`/relatorios`)).then((r) => r.json()),
    ])
      .then(([resultados, lista]) => {
        setDados(resultados);
        setRelatorios(lista);
      })
      .catch(() => setErro(true));
  }, []);

  const curso = dados?.cursos.find((c) => c.chave === chave);

  const comparacoes = curso
    ? [
        { titulo: "Nota geral na prova", ...curso.comparacao.geral },
        { titulo: "Formação Geral", ...curso.comparacao.formacaoGeral },
        { titulo: "Componente Específico", ...curso.comparacao.especifico },
      ]
    : [];

  const perfis = curso
    ? [
        { titulo: "Renda familiar de até 3 salários mínimos", ...curso.perfil.renda },
        { titulo: "Receberam auxílio permanência", ...curso.perfil.auxilio },
        { titulo: "Receberam bolsa acadêmica", ...curso.perfil.bolsa },
      ]
    : [];

  return (
    <div>
      <h2>Resultados do Enade no ICEA</h2>
      <p>
        Veja como os cursos do ICEA foram nas últimas edições do Enade, comparados com a média do
        Brasil, e baixe os relatórios oficiais do INEP.
      </p>

      {erro && <p className="aviso">Não foi possível carregar os resultados.</p>}

      {dados && (
        <>
          <div>
            {dados.cursos.map((c) => (
              <button
                key={c.chave}
                className={c.chave === chave ? "btn btn-selecionado" : "btn"}
                onClick={() => setChave(c.chave)}
              >
                {c.nome}
              </button>
            ))}
          </div>

          {curso && (
            <BotaoPdf
              key={chave}
              rotulo="Baixar PDF desta página"
              dica={`PDF de ${curso.nome} com o conceito Enade, a comparação com o Brasil e o perfil dos concluintes`}
              aoGerar={() =>
                baixarPdf("resultados", curso, {
                  fonte: dados.fonte ? `Fonte: ${dados.fonte}.` : undefined,
                })
              }
            />
          )}

          <Topico titulo="Conceito Enade em cada edição" aberto>
            <p>
              Segundo o INEP, as notas do Enade não são comparáveis entre edições, porque a prova
              muda a cada ano. Aqui você encontra os dados de cada uma para fazer a sua própria
              análise.
            </p>
            <div className="conceitos">
              {curso.edicoes.map((e) => (
                <div className="conceito-col" key={e.ano}>
                  <span className="conceito-valor">{e.conceito}</span>
                  <span className="conceito-trilho">
                    <span
                      className="conceito-barra"
                      style={{ height: `${(e.conceito / 5) * 100}%` }}
                    />
                  </span>
                  <strong>{e.ano}</strong>
                  <small>{e.presentes} alunos</small>
                </div>
              ))}
            </div>
          </Topico>

          <Topico titulo={`Comparação com o Brasil — Enade ${curso.comparacao.ano}`} aberto>
            <p>Média dos concluintes na prova, em uma escala de 0 a 100.</p>
            <div className="comparacoes">
              {comparacoes.map((c) => (
                <div className="comparacao" key={c.titulo}>
                  <div className="comparacao-topo">
                    <h3>{c.titulo}</h3>
                    <Diferenca curso={c.curso} brasil={c.brasil} />
                  </div>
                  <Barras curso={c.curso} brasil={c.brasil} />
                </div>
              ))}
            </div>
          </Topico>

          <Topico titulo={`Perfil dos concluintes — Enade ${curso.perfil.ano}`} aberto>
            <p>
              Entre os {curso.perfil.presentes} concluintes que fizeram a prova, esta é a
              porcentagem em cada situação, comparada com o Brasil.
            </p>
            <div className="card-grid">
              {perfis.map((p) => (
                <div className="card perfil-card" key={p.titulo}>
                  <h3>{p.titulo}</h3>
                  <span className="perfil-valor">{Math.round(p.curso)}%</span>
                  <span className="perfil-brasil">No Brasil: {Math.round(p.brasil)}%</span>
                  <Barras curso={p.curso} brasil={p.brasil} sufixo="%" />
                </div>
              ))}
            </div>
          </Topico>

          <Topico titulo="Relatórios do INEP para baixar">
            <p>
              Relatórios oficiais de cada edição do Enade (UFOP, campus João Monlevade). IES
              significa Instituição de Educação Superior: o relatório da IES reúne os resultados de
              todos os cursos avaliados da UFOP em João Monlevade.
            </p>

            <h3>Relatórios da IES (todos os cursos)</h3>
            <ListaDeRelatorios
              nome="Relatórios da IES"
              itens={relatorios.map((r) => ({
                chave: r.ano,
                titulo: r.titulo,
                descricao: r.descricao,
                tamanhoMb: r.tamanhoMb,
                href: endereco(`/relatorios/${r.ano}/download`),
                arquivo: r.arquivo,
              }))}
            />
          </Topico>

          <p className="nota">
            Fonte: INEP — Relatórios de IES (Instituição de Educação Superior) do Enade.
          </p>
        </>
      )}
    </div>
  );
}

export default Resultados;
