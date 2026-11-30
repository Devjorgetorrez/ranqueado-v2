#!/usr/bin/env node
/**
 * abrir_painel.cjs — abre o painel SiteFlow (modo local) para o site de UM cliente.
 *
 * O painel é um só por máquina (pasta painel/ ao lado deste script) e lê o
 * site da pasta passada aqui (LINKFLOW_DIR). Existe para não depender de
 * `cmd /c set ...&& npm ...`, que quebra quando o caminho tem espaço
 * (ex.: "Meus Documentos").
 *
 * Uso:
 *   node abrir_painel.cjs <pasta-do-site> <slug>
 *   (pasta-do-site = a pasta que contém _astro/, ex.: C:\clientes\meu-blog\site)
 *   O painel abre em http://localhost:3241 (porta própria do Ranqueado; o painel do Link Flow usa a 3210).
 */
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");

const [, , pastaSite, slug] = process.argv;
if (!pastaSite || !slug) {
  console.error("Uso: node abrir_painel.cjs <pasta-do-site> <slug>");
  process.exit(1);
}
const site = path.resolve(pastaSite);
if (!fs.existsSync(path.join(site, "_astro", "package.json"))) {
  console.error(`Não achei o site em ${site} (falta _astro/package.json). Monte o site primeiro.`);
  process.exit(1);
}
const painel = path.resolve(__dirname, "..", "painel");
if (!fs.existsSync(path.join(painel, "node_modules"))) {
  console.error(`O painel ainda não tem as dependências. Rode: npm install (na pasta ${painel})`);
  process.exit(1);
}
if (!fs.existsSync(path.join(painel, ".env.local"))) {
  console.error(`Falta ${path.join(painel, ".env.local")}. Rode o instalador do Ranqueado de novo.`);
  process.exit(1);
}

const npm = process.platform === "win32" ? "npm.cmd" : "npm";
const filho = spawn(npm, ["run", "dev"], {
  cwd: painel,
  stdio: "inherit",
  shell: process.platform === "win32", // npm.cmd precisa de shell no Windows
  env: { ...process.env, LINKFLOW_DIR: site, LINKFLOW_SLUG: slug },
});
filho.on("exit", (codigo) => process.exit(codigo ?? 0));
