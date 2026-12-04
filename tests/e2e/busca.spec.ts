import { expect, test } from "@playwright/test";
import { abrirMenu } from "./contas";

// Cada idioma tem o próprio endereço (/?idioma=en), que é o que um buscador consegue indexar: ele não guarda cookie

// A página inicial, sem caminho nem parâmetro (o Next escreve sem a barra final)
const SEM_CAMINHO = /^https?:\/\/[^/?]+\/?$/;

test("cada idioma tem o seu endereço, com canônico e hreflang, e o idioma fica no navegador", async ({ page, context }) => {
  await page.goto("/?idioma=en");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/\?idioma=en$/);
  // Os 37 idiomas mais o x-default, que é o inglês
  await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(38);
  await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute("href", /\/\?idioma=en$/);
  // O português fica no endereço sem parâmetro
  await expect(page.locator('link[rel="alternate"][hreflang="pt-BR"]')).toHaveAttribute("href", SEM_CAMINHO);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.+/);
  expect(await page.locator('script[type="application/ld+json"]').textContent()).toContain('"@type":"WebApplication"');
  await abrirMenu(page);
  await expect(page.getByRole("button", { name: /Language: English/ })).toBeVisible();
  expect((await context.cookies()).find((cookie) => cookie.name === "idioma_interface")?.value).toBe("en");

  // Quem chegou pelo buscador continua no idioma ao navegar
  await page.goto("/documentacao");
  await abrirMenu(page);
  await expect(page.getByRole("button", { name: /Language: English/ })).toBeVisible();
  // A documentação só tem texto em português e inglês
  await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(3);
});

test("num endereço com idioma, trocar o idioma pela barra troca o endereço junto", async ({ page }) => {
  await page.goto("/?idioma=en");
  await abrirMenu(page);
  await page.getByRole("button", { name: /Language: English/ }).click();
  await page.getByRole("button", { name: "Deutsch", exact: true }).click();
  await expect(page).toHaveURL(/\/\?idioma=de$/);
  await abrirMenu(page);
  await expect(page.getByRole("button", { name: /Sprache: Deutsch/ })).toBeVisible();
});

test("robots.txt e sitemap.xml mostram as páginas públicas em cada idioma, e Entrar fica fora do índice", async ({ page, request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /estudos");
  expect(robots).toMatch(/Sitemap: .+\/sitemap\.xml/);

  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/?idioma=ja</loc>");
  expect(sitemap).toContain("/privacidade?idioma=ar</loc>");
  expect(sitemap).toContain("/documentacao/requisitos</loc>");
  expect(sitemap).toContain('hreflang="x-default"');
  // A área do pesquisador e o link do participante nunca entram
  expect(sitemap).not.toMatch(/\/(estudos|conta|r)\//);

  await page.goto("/entrar");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", SEM_CAMINHO);
});
