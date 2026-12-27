# Portfólio de Arthur Faria e Silva

Site estático em HTML, CSS e JavaScript, sem compilação e sem dependências.

## Abrir no computador

Dê dois cliques em `index.html` ou suba um servidor local:

```bash
python3 -m http.server 8080 --directory dist
```

Depois acesse http://127.0.0.1:8080. No Windows, use `py` no lugar de `python3`.

## Onde mexer

- `index.html`: textos e estrutura das seções.
- `styles.css`: cores, tipografia e layout. As cores ficam em `:root`.
- `app.js`: detalhes dos projetos, etapas do trabalho, mapa de ferramentas e linha do tempo.
- `sprite.js`: o personagem, desenhado pixel a pixel. Cada letra da grade é uma cor de `PAL`.
- `buddy.js`: movimento do personagem, letreiro ARTHUR e barra de navegação. As falas ficam em `LINES` e `POKES`.
- `scenes.js`: as quatro cenas interativas dos projetos: `synapse`, `pet`, `exchange` e `datamind`.
- `assets/`: foto, currículo, vídeos, ícone, imagem de compartilhamento e fontes.

## Trocar um projeto

1. Em `index.html`, edite o `<article class="projeto">`. O `data-scene` escolhe a cena e o `data-projeto` escolhe os detalhes.
2. Em `app.js`, ajuste `PROJETOS` (janela "Como funciona"), `LUGARES` e `GRUPOS` (mapa de ferramentas).
3. Em `scenes.js`, crie a cena e registre o nome em `all`.

## Publicar

A pasta servida é `dist/`, uma cópia dos arquivos da raiz. Depois de editar, sincronize:

```bash
rm -rf dist && mkdir dist && cp -r index.html styles.css *.js assets dist/
```

A página tem `noindex` no `<head>`. Remova essa linha para aparecer nos buscadores.
