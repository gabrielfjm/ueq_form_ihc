import { expect, test, type Page } from "@playwright/test";
import { verificarAcessibilidade } from "./acessibilidade";
import { cadastrarComTeclado, emailDeTeste } from "./contas";
import { TITULO_ESTUDO, criarEstudo } from "./preparacao";

const TITULO = TITULO_ESTUDO;

test.beforeEach(async ({ page }, info) => {
  await cadastrarComTeclado(page, emailDeTeste(info));
});

test("lista vazia mostra o estado vazio e passa no axe", async ({ page }) => {
  await expect(page.getByRole("heading", { name: "Você ainda não tem estudos." })).toBeVisible();
  await verificarAcessibilidade(page);
});

test("o produto sugere o nome da primeira versão e o foco acompanha adicionar e remover", async ({ page }) => {
  await page.goto("/estudos/novo");
  await page.getByLabel("Produto avaliado").fill("Portal do aluno");
  await expect(page.getByLabel("Versão 1")).toHaveValue("Portal do aluno");
  await expect(page.getByText("Sugerido a partir do produto avaliado. Pode trocar.")).toBeVisible();

  await page.getByRole("button", { name: "Adicionar versão" }).click();
  await expect(page.getByLabel("Versão 2")).toBeFocused();
  await page.getByRole("button", { name: "Remover versão 2" }).click();
  // Toda exclusão passa por uma janela de confirmação; Cancelar mantém a versão
  const confirmacao = page.getByRole("alertdialog", { name: "Remover a versão 2?" });
  await confirmacao.getByRole("button", { name: "Cancelar" }).click();
  await expect(page.getByLabel("Versão 2")).toHaveCount(1);
  await page.getByRole("button", { name: "Remover versão 2" }).click();
  await expect(confirmacao.getByRole("button", { name: "Remover versão" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Adicionar versão" })).toBeFocused();
  await expect(page.getByLabel("Versão 2")).toHaveCount(0);
});

test("criar estudo com campos faltando mostra o resumo e passa no axe", async ({ page }) => {
  await page.goto("/estudos/novo");
  await verificarAcessibilidade(page);
  await page.getByRole("main").getByRole("button", { name: "Criar estudo" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Corrija 5 campos para continuar" })).toBeFocused();
  await expect(page.getByText("Dê um título ao estudo.")).toBeVisible();
  await expect(page.getByLabel("Versão 1")).toHaveAttribute("aria-invalid", "true");
  await verificarAcessibilidade(page);
});

test("abre, encerra e reabre a coleta, e o link público acompanha", async ({ page, context }) => {
  await criarEstudo(page);
  await verificarAcessibilidade(page);
  const link = (await page.locator("code").first().textContent()) ?? "";
  const participante = await context.newPage();

  await participante.goto(link);
  await expect(participante.getByRole("heading", { name: "Este estudo ainda não está aberto" })).toBeVisible();

  await page.getByRole("button", { name: "Abrir coleta" }).click();
  await expect(page.getByRole("status").getByText("Coleta aberta. O link já aceita respostas.")).toBeVisible();
  await expect(page.getByText("Aberto · aceitando respostas")).toBeVisible();
  await verificarAcessibilidade(page);

  await page.getByRole("button", { name: "Encerrar coleta" }).click();
  await expect(page.getByRole("status").getByText("Coleta encerrada.")).toBeVisible();
  await participante.reload();
  await expect(participante.getByRole("heading", { name: "A coleta deste estudo foi encerrada" })).toBeVisible();

  await page.getByRole("button", { name: "Reabrir coleta" }).click();
  await expect(page.getByRole("status").getByText("Coleta reaberta. O link voltou a aceitar respostas.")).toBeVisible();
});

test("renomeia uma versão na página do estudo, sem mudar o link", async ({ page }) => {
  await criarEstudo(page);
  await page.getByRole("button", { name: "Abrir coleta" }).click();
  await expect(page.getByText("Aberto · aceitando respostas")).toBeVisible();
  const link = await page.locator("code").nth(1).textContent();

  await page.getByRole("button", { name: "Renomear" }).nth(1).click();
  const campo = page.getByLabel("Nome da versão 2");
  await expect(campo).toBeFocused();
  // Nome repetido é recusado ali mesmo, no campo
  await campo.fill("checkout da loja virtual");
  await page.getByRole("button", { name: "Salvar nome" }).click();
  await expect(page.getByText("Já existe outra versão com esse nome. Use nomes diferentes.")).toBeVisible();
  await expect(campo).toHaveAttribute("aria-invalid", "true");
  await verificarAcessibilidade(page);

  await campo.fill("Checkout novo");
  await page.getByRole("button", { name: "Salvar nome" }).click();
  await expect(page.getByRole("status").getByText("Versão renomeada para “Checkout novo”.")).toBeVisible();
  await expect(page.getByRole("heading", { name: /Checkout novo/ })).toBeVisible();
  await expect(page.getByRole("button", { name: "Renomear" }).nth(1)).toBeFocused();
  await expect(page.locator("code").nth(1)).toHaveText(link ?? "");
});

test("Copiar link anuncia o resultado e funciona pelo teclado", async ({ page, context, browserName }) => {
  test.skip(browserName !== "chromium", "permissão de área de transferência só no Chromium");
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await criarEstudo(page);
  await page.getByRole("button", { name: "Abrir coleta" }).click();
  await page.getByRole("button", { name: "Copiar link" }).first().focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("Link copiado.")).toBeVisible();
  const copiado = await page.evaluate(() => navigator.clipboard.readText());
  expect(copiado).toMatch(/\/r\/[a-z2-9]{6}$/);
});

test("a lista mostra o estudo numa tabela com o título como link", async ({ page }) => {
  await criarEstudo(page);
  await page.goto("/estudos");
  const tabela = page.getByRole("table", { name: "Do atualizado mais recentemente ao mais antigo" });
  await expect(tabela.getByRole("columnheader", { name: "Respostas" })).toBeVisible();
  await expect(tabela.getByRole("rowheader").getByRole("link", { name: TITULO })).toBeVisible();
  await expect(tabela.getByText("Rascunho")).toBeVisible();
  await verificarAcessibilidade(page);
});

test("editar salva as mudanças e avisa", async ({ page }) => {
  await criarEstudo(page);
  await page.getByRole("link", { name: "Editar estudo" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Editar estudo" })).toBeVisible();
  await page.getByLabel("Título do estudo").fill("Checkout, segunda rodada");
  await page.getByRole("button", { name: "Salvar alterações" }).click();
  await expect(page.getByRole("status")).toHaveText("Alterações salvas com sucesso.");
  await expect(page.getByRole("heading", { level: 1, name: "Checkout, segunda rodada" })).toBeVisible();
});

test("excluir pede o título e apaga o estudo", async ({ page }) => {
  await criarEstudo(page);
  await page.getByRole("button", { name: "Excluir estudo" }).click();
  await expect(page.getByRole("alertdialog", { name: "Excluir este estudo?" })).toBeVisible();
  await expect(page.getByLabel("Digite o título do estudo para confirmar")).toBeFocused();
  await expect(page.getByText("Excluir apaga o estudo e as 2 versões.")).toBeVisible();

  await page.getByLabel("Digite o título do estudo para confirmar").fill("outro título");
  await page.getByRole("button", { name: "Excluir definitivamente" }).click();
  await expect(page.getByText("O texto não é igual ao título do estudo. Nada foi excluído.")).toBeVisible();

  await page.getByLabel("Digite o título do estudo para confirmar").fill(TITULO);
  await page.getByRole("button", { name: "Excluir definitivamente" }).click();
  await expect(page).toHaveURL(/\/estudos$/);
  await expect(page.getByRole("status")).toHaveText("Estudo excluído.");
  await expect(page.getByRole("heading", { name: "Você ainda não tem estudos." })).toBeVisible();
});

test("outro pesquisador não vê o estudo pelo endereço", async ({ page, browser }, info) => {
  await criarEstudo(page);
  const endereco = page.url().replace(/\?.*$/, "");

  const outro = await browser.newContext();
  const outraPagina = await outro.newPage();
  await cadastrarComTeclado(outraPagina, `outro-${emailDeTeste(info)}`);
  const resposta = await outraPagina.goto(endereco);
  expect(resposta?.status()).toBe(404);
  await outro.close();
});

// O servidor demora de propósito: é o que dá tempo de ver o botão ocupado e de tentar clicar de novo
async function atrasarEnvios(page: Page) {
  await page.route("**/*", async (rota) => {
    if (rota.request().method() === "POST") await new Promise((resolve) => setTimeout(resolve, 1200));
    await rota.continue();
  });
}

test("enquanto cria o estudo o botão mostra que está processando, ignora novos cliques e no fim confirma", async ({ page }, info) => {
  await page.goto("/estudos/novo");
  const titulo = `Sem duplicar ${info.project.name} ${Date.now()}`;
  await page.getByLabel("Título do estudo").fill(titulo);
  await page.getByLabel("Produto avaliado").fill("Produto");
  await page.getByLabel("Objetivo").fill("Objetivo do estudo");
  await page.getByLabel("Instituição").fill("PPGIa · PUCPR");
  await atrasarEnvios(page);

  const criar = page.getByRole("main").getByRole("button", { name: "Criar estudo" });
  await criar.click();
  const ocupado = page.getByRole("button", { name: "Criando o estudo…" });
  await expect(ocupado).toHaveAttribute("aria-busy", "true");
  await expect(ocupado).toHaveAttribute("aria-disabled", "true");
  // Tentativas de clicar de novo e o Enter num campo não enviam outra vez
  await ocupado.click({ force: true });
  await ocupado.click({ force: true });
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL(/\/estudos\/[^/?]+$/, { timeout: 30_000 });
  const confirmacao = page.getByRole("status").filter({ hasText: "Estudo criado com sucesso." });
  await expect(confirmacao).toBeVisible();
  await verificarAcessibilidade(page);

  // Só um estudo foi criado
  await page.goto("/estudos");
  await expect(page.getByRole("link", { name: titulo })).toHaveCount(1);
});

test("a confirmação pode ser fechada e continua à vista depois de rolar a página", async ({ page }) => {
  await page.goto("/estudos/novo");
  await page.getByLabel("Título do estudo").fill("Confirmação à vista");
  await page.getByLabel("Produto avaliado").fill("Produto");
  await page.getByLabel("Objetivo").fill("Objetivo do estudo");
  await page.getByLabel("Instituição").fill("PPGIa · PUCPR");
  await page.getByRole("main").getByRole("button", { name: "Criar estudo" }).click();
  const confirmacao = page.getByRole("status").getByText("Estudo criado com sucesso.");
  await expect(confirmacao).toBeVisible();
  await page.setViewportSize({ width: 800, height: 400 });
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await expect(confirmacao).toBeInViewport();
  await page.getByRole("status").getByRole("button", { name: "Fechar" }).click();
  await expect(confirmacao).toHaveCount(0);
  // O aviso sai do endereço: recarregar não confirma de novo
  await page.reload();
  await expect(confirmacao).toHaveCount(0);
});

test("a confirmação flutuante some sozinha em 5 s, e o tempo para com o mouse em cima", async ({ page }) => {
  await page.goto("/estudos/novo");
  await page.getByLabel("Título do estudo").fill("Confirmação com tempo");
  await page.getByLabel("Produto avaliado").fill("Produto");
  await page.getByLabel("Objetivo").fill("Objetivo do estudo");
  await page.getByLabel("Instituição").fill("PPGIa · PUCPR");
  await page.getByRole("main").getByRole("button", { name: "Criar estudo" }).click();
  const confirmacao = page.getByRole("status").getByText("Estudo criado com sucesso.");
  await expect(confirmacao).toBeVisible();

  // Com o mouse em cima, passa dos 5 s e continua na tela
  await confirmacao.hover();
  await page.waitForTimeout(6000);
  await expect(confirmacao).toBeVisible();

  // Tirando o mouse, o relógio volta a andar e o aviso sai
  await page.mouse.move(0, 0);
  await expect(confirmacao).toHaveCount(0, { timeout: 8000 });
});

test("o estudo nasce com o responsável da conta e exige nome, contato e instituição, que vão para o termo", async ({ page }) => {
  await page.goto("/estudos/novo");
  await expect(page.getByLabel("Nome do responsável")).not.toHaveValue("");
  await expect(page.getByLabel("E-mail de contato")).not.toHaveValue("");
  await expect(page.getByLabel("Riscos para o participante")).toHaveValue(/Os riscos são mínimos/);
  await expect(page.getByLabel("Benefícios", { exact: true })).toHaveValue(/Não há benefício direto/);

  await page.getByLabel("Título do estudo").fill("Sem responsável");
  await page.getByLabel("Produto avaliado").fill("Produto");
  await page.getByLabel("Objetivo").fill("Objetivo do estudo");
  await page.getByLabel("Nome do responsável").fill("");
  await page.getByLabel("E-mail de contato").fill("sem-arroba");
  await page.getByRole("main").getByRole("button", { name: "Criar estudo" }).click();
  const resumo = page.getByRole("alert");
  await expect(resumo.getByRole("link", { name: "Nome do responsável" })).toBeVisible();
  await expect(resumo.getByRole("link", { name: "E-mail de contato" })).toBeVisible();
  await expect(resumo.getByRole("link", { name: "Instituição" })).toBeVisible();
  await expect(page.getByText("Informe quem responde pela pesquisa.")).toBeVisible();
  await expect(page.getByText("Informe a instituição da pesquisa.")).toBeVisible();

  await page.getByLabel("Nome do responsável").fill("Ana Souza");
  await page.getByLabel("E-mail de contato").fill("ana@exemplo.com");
  await page.getByLabel("Instituição").fill("PPGIa · PUCPR");
  await expect(page.getByRole("complementary", { name: "Prévia para o participante" }).getByText("Ana Souza · PPGIa · PUCPR")).toBeVisible();
  await page.getByRole("main").getByRole("button", { name: "Criar estudo" }).click();
  await expect(page.getByRole("status")).toHaveText(/Estudo criado com sucesso/);
  const ficha = page.getByRole("complementary", { name: "Ficha do estudo" });
  await expect(ficha.getByText("Ana Souza · PPGIa · PUCPR")).toBeVisible();
  await expect(ficha.getByText("ana@exemplo.com")).toBeVisible();
});

