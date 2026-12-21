# Korino para impressão 3D

**Etapa atual · planejamento da primeira peça.** O modelo animado serve de referência. Ainda não há STL ou 3MF validado, medidas de fabricação definidas ou teste físico registrado. A primeira proposta é uma miniatura de mesa na pose `idle`, com os dois pés apoiados e sem acessórios.

## De onde partir

- Compare a [prancha frontal e lateral](desenho-tecnico.svg) com a [referência de identidade](IDENTIDADE.md). O [processo de criação](PROCESSO.md) explica a passagem do desenho ao volume.
- O [gerador do corpo](../scripts/shape.py) constrói a malha a partir de curvas cúbicas e verifica se o corpo é fechado antes de gravar `src/shape.js`. O [código do personagem](../src/avatar.js) acrescenta olhos, boca, barra, mãos e pés. A montagem completa precisa de uma nova verificação.
- Use o GLB leve produzido pelo [exportador](../scripts/export.mjs). A edição com pelúcia usa fitas finas para simular fios. Para a primeira impressão, trabalhe com a superfície lisa.

Para regenerar a referência digital, execute na raiz do projeto com Node.js 24 e npm. O último comando atualiza o GLB em `dist/`. Guarde a versão usada como referência junto da ficha da peça.

```sh
npm ci
npm run export
```

## Preparar o desenho da primeira peça

1. **Fixe a pose.** Importe uma cópia do GLB no Blender, selecione `idle` no instante zero e aplique as transformações da pose em uma cópia de trabalho. Guarde o original animado intacto. O GLB de referência contém 44 malhas e 50 nós. Várias expressões coexistem na cena. Elimine as alternativas encolhidas ou ocultas, como `Pisca0`, `Sono0` e `Preocupado`, antes de unir as peças. Confira os dois olhos e o sorriso.
2. **Confira a silhueta.** De frente, as duas pontas da chama ficam à direita de quem olha. A de cima é maior e o recorte entre elas é arredondado. A barra branca sobe para a direita. O corpo é contínuo, sem pescoço. Preserve as patinhas lilás à esquerda e azuis à direita. Use as vistas frontal e lateral para conferir o volume.
3. **Defina escala e apoio.** Confirme o eixo vertical após importar, pois a cena de origem usa Y para cima e o Blender usa Z. Meça a altura total da pose, dos pés à ponta mais alta. Aplique em todos os eixos o fator `altura desejada em mm / altura medida em mm`. Se houver uma base, desconte sua altura do alvo antes de escalar o personagem. Nivele os pés e confira se o centro de massa se projeta dentro da área de apoio.
4. **Escolha a montagem.** Para uma peça pintada, una os volumes que se tocam e modele olhos, sorriso e barra como relevos ou sulcos. Para cores separadas, divida os sólidos por cor, mantenha uma origem comum e identifique os encaixes de cada lado. O STL não preserva o degradê do material. Registre a pintura ou a distribuição de cores no projeto de fabricação.
5. **Prepare uma prova pequena.** Recorte uma amostra com o olho, o traço da boca, a borda da barra e um encaixe, se houver. Teste na escala final com o material e o perfil escolhidos. Meça as folgas e a espessura que a máquina consegue reproduzir antes de fechar o desenho das pontas e dos detalhes.
6. **Revise no fatiador.** Reimporte o arquivo exportado, confirme as dimensões em milímetros e percorra as camadas. Procure ilhas sem apoio, olhos ausentes, paredes interrompidas e marcas de suporte no rosto. Compare orientações antes de escolher onde apoiar a peça.

## Critérios de aprovação

- [ ] Cada sólido fechado tem volume positivo, normais externas e nenhuma face interna ou interseção indesejada.
- [ ] A amostra conserva o sorriso e a barra, e os encaixes foram medidos no material escolhido.
- [ ] A primeira peça fica em pé sem ajuda. As pontas sobreviveram à retirada dos suportes.
- [ ] Fotos de frente, perfil e costas documentam o resultado. A vista frontal foi comparada à referência.
- [ ] O arquivo editável, o 3MF do projeto e os STL por peça foram reabertos e conferidos na escala prevista.

## Ficha de cada revisão

Registre cada tentativa, inclusive a que falhou, neste repositório do Korino. Reserve uma pasta por revisão, como `impressao/idle/r01/`, quando o trabalho físico começar. Vincule a [ficha da animação](REGISTRO-DE-ANIMACOES.md) se a peça partir de outra pose.

| Campo | O que guardar |
| --- | --- |
| Origem | Revisão do código, versão do GLB, pose, instante em segundos e desenho editável |
| Dimensões | Altura, largura e profundidade previstas e medidas, em mm, com indicação da base |
| Montagem | Divisão em peças, encaixes, folga testada, cores e acabamento |
| Produção | Impressora, material, bico ou resolução, camada, orientação, suportes e perfil do fatiador |
| Evidência | Fotos, defeitos, ajustes, estabilidade e arquivos testados |
| Decisão | Data, responsável, resultado e mudança proposta para a próxima revisão |
