/**
 * Carômetro de Estudantes — Senac Taboão da Serra
 * Aplicação estática: todos os dados são carregados de dados-alunos.js.
 */

const TURMAS = [
  { id: "1-info-a", serie: "1º A", curso: "Informática" },
  { id: "1-dados-a", serie: "1º A", curso: "Ciência de Dados" },
  { id: "1-publicidade-a", serie: "1º A", curso: "Publicidade" },
  { id: "1-publicidade-b", serie: "1º B", curso: "Publicidade" },
  { id: "2-info-a", serie: "2º A", curso: "Informática" },
  { id: "2-dados-b", serie: "2º B", curso: "Ciência de Dados" },
  { id: "3-info-a", serie: "3º A", curso: "Informática" },
  { id: "3-dados-b", serie: "3º B", curso: "Ciência de Dados" },
];

const app = document.querySelector("#app");
const alunos = Array.isArray(window.ALUNOS) ? window.ALUNOS : [];

const icones = {
  turma:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  busca:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>',
  vazio:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
};

// Evita que dados digitados no arquivo sejam interpretados como HTML.
function escapar(valor) {
  return String(valor ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function normalizar(valor) {
  return String(valor ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR");
}

function iniciais(nome) {
  const nomeLimpo = String(nome).replace(/\s*\(exemplo\)\s*/gi, "").trim();
  const partes = nomeLimpo.split(/\s+/).filter(Boolean);
  return `${partes[0]?.[0] ?? ""}${partes.length > 1 ? partes.at(-1)[0] : ""}`.toUpperCase();
}

function obterTurma(id) {
  return TURMAS.find((turma) => turma.id === id);
}

function nomeTurma(turma) {
  return turma ? `${turma.serie} — ${turma.curso}` : "Turma não identificada";
}

function alunosDaTurma(id) {
  return alunos
    .filter((aluno) => aluno.turma === id)
    .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
}

function criarFoto(aluno, grande = false) {
  // A imagem fica sobre o avatar; se falhar, é ocultada e as iniciais aparecem.
  const caminho = String(aluno.foto ?? "").trim();
  const imagem = caminho
    ? `<img src="${escapar(caminho)}" alt="Fotografia de ${escapar(aluno.nome)}" onload="this.hidden=false" onerror="this.remove()" hidden />`
    : "";

  return `
    <div class="foto${grande ? " foto--grande" : ""}" aria-hidden="${caminho ? "false" : "true"}">
      <span>${escapar(iniciais(aluno.nome))}</span>
      ${imagem}
    </div>
  `;
}

function navegar(hash) {
  window.location.hash = hash;
}

function renderTurmas() {
  const cartoes = TURMAS.map((turma) => {
    const quantidade = alunosDaTurma(turma.id).length;
    const textoQuantidade = `${quantidade} ${quantidade === 1 ? "estudante" : "estudantes"}`;

    return `
      <button class="cartao-turma" type="button" data-turma="${escapar(turma.id)}" aria-label="Abrir turma ${escapar(nomeTurma(turma))}, ${textoQuantidade}">
        <span class="cartao-turma__icone">${icones.turma}</span>
        <span class="cartao-turma__serie">${escapar(turma.serie)}</span>
        <span class="cartao-turma__curso">${escapar(turma.curso)}</span>
        <span class="cartao-turma__rodape">
          <span>${textoQuantidade}</span>
          <span class="cartao-turma__seta" aria-hidden="true">→</span>
        </span>
      </button>
    `;
  }).join("");

  app.innerHTML = `
    <section class="pagina" aria-labelledby="titulo-principal">
      <div class="hero">
        <div class="hero__conteudo">
          <p class="sobretitulo">Senac Taboão da Serra</p>
          <h1 id="titulo-principal">Carômetro de Estudantes</h1>
          <p class="hero__descricao">
            Conheça as turmas e os estudantes do Ensino Médio Técnico.
            Selecione uma turma para explorar os perfis cadastrados.
          </p>
        </div>
        <div class="hero__indicador" aria-label="8 turmas disponíveis">
          <strong>08</strong>
          <span>turmas</span>
        </div>
      </div>

      <div class="secao-titulo">
        <div>
          <h2>Selecione uma turma</h2>
          <p>Turmas organizadas por série e formação técnica.</p>
        </div>
      </div>
      <div class="grade-turmas">${cartoes}</div>
    </section>
  `;

  app.querySelectorAll("[data-turma]").forEach((cartao) => {
    cartao.addEventListener("click", () => navegar(`estudantes/${cartao.dataset.turma}`));
  });
}

function cartaoAluno(aluno) {
  const turma = obterTurma(aluno.turma);
  return `
    <article class="cartao-estudante">
      ${criarFoto(aluno)}
      <h2>${escapar(aluno.nome)}</h2>
      <p class="cartao-estudante__turma">${escapar(nomeTurma(turma))}</p>
      <a class="botao-primario" href="#perfil/${encodeURIComponent(aluno.id)}">
        Visualizar perfil <span aria-hidden="true">→</span>
      </a>
    </article>
  `;
}

function estadoVazio(titulo, texto) {
  return `
    <div class="vazio">
      <span class="vazio__icone">${icones.vazio}</span>
      <h2>${escapar(titulo)}</h2>
      <p>${escapar(texto)}</p>
    </div>
  `;
}

function renderEstudantes(turmaId) {
  const turma = obterTurma(turmaId);
  if (!turma) {
    navegar("turmas");
    return;
  }

  const lista = alunosDaTurma(turmaId);
  const quantidade = lista.length;
  const textoQuantidade = `${quantidade} ${quantidade === 1 ? "estudante cadastrado" : "estudantes cadastrados"}`;

  app.innerHTML = `
    <section class="pagina" aria-labelledby="titulo-turma">
      <button class="botao-voltar" type="button" data-voltar="turmas">
        <span aria-hidden="true">←</span> Voltar para turmas
      </button>

      <header class="cabecalho-pagina">
        <div>
          <p class="sobretitulo">Galeria de estudantes</p>
          <h1 id="titulo-turma">${escapar(turma.serie)} · ${escapar(turma.curso)}</h1>
          <p class="cabecalho-pagina__descricao">
            Perfis apresentados em ordem alfabética.
          </p>
        </div>
        <span class="contador" id="contador-estudantes">${textoQuantidade}</span>
      </header>

      <div class="barra-ferramentas">
        <label class="campo-busca">
          ${icones.busca}
          <input id="pesquisa" type="search" placeholder="Pesquisar estudante por nome..." autocomplete="off" aria-label="Pesquisar estudante por nome" />
        </label>
      </div>

      <div class="grade-estudantes" id="lista-estudantes">
        ${
          lista.length
            ? lista.map(cartaoAluno).join("")
            : estadoVazio(
                "Nenhum estudante cadastrado",
                "Os estudantes desta turma aparecerão aqui quando forem adicionados em dados-alunos.js.",
              )
        }
      </div>
    </section>
  `;

  app.querySelector("[data-voltar]").addEventListener("click", () => navegar("turmas"));

  const pesquisa = app.querySelector("#pesquisa");
  const grade = app.querySelector("#lista-estudantes");
  const contador = app.querySelector("#contador-estudantes");

  pesquisa.addEventListener("input", () => {
    const termo = normalizar(pesquisa.value.trim());
    const filtrados = lista.filter((aluno) => normalizar(aluno.nome).includes(termo));
    const total = filtrados.length;

    grade.innerHTML = total
      ? filtrados.map(cartaoAluno).join("")
      : estadoVazio("Nenhum resultado encontrado", "Tente pesquisar por outro nome.");
    contador.textContent = termo
      ? `${total} ${total === 1 ? "resultado" : "resultados"}`
      : textoQuantidade;
  });
}

function valorOuPadrao(valor) {
  const texto = String(valor ?? "").trim();
  return texto || "Informação não cadastrada";
}

function blocoInformacao(titulo, valor) {
  const vazio = !String(valor ?? "").trim();
  return `
    <article class="informacao${vazio ? " informacao--vazia" : ""}">
      <h3>${escapar(titulo)}</h3>
      <p>${escapar(valorOuPadrao(valor))}</p>
    </article>
  `;
}

function renderPerfil(id) {
  const aluno = alunos.find((item) => item.id === decodeURIComponent(id));
  if (!aluno) {
    navegar("turmas");
    return;
  }

  const turma = obterTurma(aluno.turma);
  const tituloTurma = nomeTurma(turma);
  const etiquetaExemplo = aluno.id.startsWith("exemplo-")
    ? '<span class="perfil__etiqueta">Dados de demonstração</span>'
    : "";

  app.innerHTML = `
    <section class="pagina" aria-labelledby="titulo-perfil">
      <button class="botao-voltar" type="button" data-voltar="${escapar(aluno.turma)}">
        <span aria-hidden="true">←</span> Voltar para estudantes
      </button>

      <article class="perfil">
        <header class="perfil__identificacao">
          ${criarFoto(aluno, true)}
          <div class="perfil__texto">
            ${etiquetaExemplo}
            <h1 id="titulo-perfil">${escapar(aluno.nome)}</h1>
            <div class="perfil__meta">
              <span><strong>Turma:</strong> ${escapar(tituloTurma)}</span>
              <span><strong>Curso:</strong> ${escapar(aluno.curso)}</span>
            </div>
          </div>
        </header>

        <div class="perfil__conteudo">
          <section class="perfil__secao" aria-labelledby="titulo-singularidades">
            <div class="perfil__secao-titulo">
              <span aria-hidden="true">01</span>
              <h2 id="titulo-singularidades">Singularidades</h2>
            </div>
            <div class="grade-informacoes">
              ${blocoInformacao("Características individuais", aluno.singularidades)}
              ${blocoInformacao("Potencialidades e habilidades", aluno.potencialidades)}
              ${blocoInformacao("Interesses e aptidões", aluno.interesses)}
            </div>
          </section>

          <section class="perfil__secao" aria-labelledby="titulo-outras">
            <div class="perfil__secao-titulo">
              <span aria-hidden="true">02</span>
              <h2 id="titulo-outras">Outras informações</h2>
            </div>
            <div class="grade-informacoes">
              ${blocoInformacao("Projetos e atividades", aluno.projetos)}
              ${blocoInformacao("Observações pedagógicas", aluno.observacoes)}
            </div>
          </section>
        </div>
      </article>
    </section>
  `;

  app.querySelector("[data-voltar]").addEventListener("click", () =>
    navegar(`estudantes/${aluno.turma}`),
  );
}

function renderRota() {
  const rota = window.location.hash.slice(1) || "turmas";
  const [tela, parametro] = rota.split("/");

  window.scrollTo({ top: 0, behavior: "auto" });

  if (tela === "estudantes" && parametro) {
    renderEstudantes(decodeURIComponent(parametro));
  } else if (tela === "perfil" && parametro) {
    renderPerfil(parametro);
  } else {
    renderTurmas();
  }
}

window.addEventListener("hashchange", renderRota);
renderRota();
