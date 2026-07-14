# Consulta de Acessos aos Sistemas · DETRAN-SP (Protótipo)

Protótipo navegável de alta fidelidade para validação de UX/UI da funcionalidade de
**consulta de acessos dos colaboradores aos sistemas corporativos** do DETRAN-SP.

> ⚠️ **Protótipo de demonstração.** Não possui backend, banco de dados ou integrações.
> Todos os dados exibidos são **fictícios** e servem apenas para validar a experiência do usuário.

---

## Tecnologia

Site **100% estático** — HTML, CSS e JavaScript puro (sem framework, sem etapa de build).
As fontes (Open Sans) e os ícones (Material Symbols) são carregados via Google Fonts (CDN).

```
prototipo-consulta-acessos/
├── index.html          # Página principal
├── css/
│   └── styles.css       # Estilos (tema institucional DETRAN-SP em tokens)
├── js/
│   ├── data.js          # Dados fictícios (gerados em memória)
│   └── app.js           # Renderização, filtros, accordions e modais
├── assets/
│   └── logo-detran-sp.png
├── .nojekyll            # Desativa o Jekyll no GitHub Pages
├── .gitignore
└── server.js            # (Opcional) Servidor local apenas para desenvolvimento
```

> `server.js` é usado **somente para rodar localmente**. Ele **não** é necessário em produção
> (o GitHub Pages serve os arquivos estáticos diretamente).

---

## 📂 Pasta que deve ser publicada

Foi gerada a pasta **`dist/`** com a versão final pronta para produção. Publique o
**conteúdo de `dist/`** (o `index.html` fica na raiz dela):

```
dist/
├── index.html          # raiz do site (NÃO mover para dentro de /assets)
├── .nojekyll
├── css/styles.css
├── js/{data.js, app.js}
└── assets/logo-detran-sp.png
```

> ⚠️ O `index.html` deve permanecer na **raiz** da pasta publicada. Se ele for colocado
> dentro de `assets/`, os caminhos relativos (`css/…`, `js/…`) deixam de funcionar.

Para regenerar a `dist/` após alterações no código-fonte:

```bash
# Windows (PowerShell), a partir de prototipo-consulta-acessos/
Remove-Item dist -Recurse -Force -ErrorAction SilentlyContinue
New-Item -ItemType Directory dist | Out-Null
Copy-Item index.html, .nojekyll dist\
Copy-Item css, js, assets dist\ -Recurse
```

---

## 🚀 Publicação no GitHub Pages

Todos os caminhos do projeto são **relativos** (`css/…`, `js/…`, `assets/…`), portanto o site
funciona tanto na raiz quanto em um subcaminho de repositório (ex.: `usuario.github.io/repositorio/`).

Escolha **uma** das opções abaixo.

### Opção A — Publicar a partir da pasta `/docs` (mais simples)

O GitHub Pages (modo "Deploy from a branch") publica a partir da **raiz** ou de **`/docs`**.
Como a build está em `dist/`, basta renomeá-la/copiá-la para `docs/`:

1. A partir de `prototipo-consulta-acessos/`, copie a build para `docs/`:
   ```bash
   # PowerShell
   Copy-Item dist docs -Recurse -Force
   ```
2. Faça commit e push do repositório com a pasta `docs/`:
   ```bash
   git init
   git add .
   git commit -m "Protótipo Consulta de Acessos - DETRAN-SP"
   git branch -M main
   git remote add origin https://github.com/<usuario>/<repositorio>.git
   git push -u origin main
   ```
3. No GitHub: **Settings → Pages → Source → Deploy from a branch**.
4. Escolha `main` e a pasta `/docs`; clique em **Save**.
5. O site ficará disponível em `https://<usuario>.github.io/<repositorio>/`.

### Opção B — Repositório com o conteúdo da `dist/` na raiz

1. Crie um repositório novo e envie **o conteúdo de `dist/`** (não a pasta em si) para a raiz:
   ```bash
   cd dist
   git init
   git add .
   git commit -m "Protótipo Consulta de Acessos - DETRAN-SP"
   git branch -M main
   git remote add origin https://github.com/<usuario>/<repositorio>.git
   git push -u origin main
   ```
2. Em **Settings → Pages → Source → Deploy from a branch**, escolha `main` e `/ (root)`.

---

## ▶️ Executar localmente (opcional)

Pré-requisito: [Node.js](https://nodejs.org).

```bash
cd "prototipo-consulta-acessos"
node server.js
```

Acesse: `http://localhost:5173`

> Alternativa: como o projeto é estático, você também pode servir a pasta com qualquer
> servidor estático (ex.: `npx serve`).

---

## ✅ Checklist de produção

- [x] Site estático, sem backend ou banco de dados.
- [x] Sem variáveis sensíveis ou credenciais.
- [x] Caminhos relativos para CSS, JS e imagens.
- [x] `.nojekyll` incluído (evita processamento indevido de assets pelo Jekyll).
- [x] Dados exclusivamente fictícios para demonstração.
