# Registro de animações do Korino

O [catálogo](../src/catalog.js) reúne 24 cenas em quatro grupos. A ficha de cada cena explica o gesto, o evento que autoriza seu uso e o que mudou em cada revisão. Use a mesma chave na galeria, no código e nas evidências. Preserve as chaves já publicadas para manter os links funcionando.

## Resolvido · `solved`

[Ver na galeria](https://keycoresh.github.io/korino/#solved) · [Ver miniatura](../site/thumbs/solved.png) · [Consultar a construção da cena](../src/speed.js)

Korino levanta uma medalha verde com um sinal branco de confirmação. A mão azul acompanha o objeto, o corpo dá um pequeno salto e aparecem confetes. O gesto responde a uma pergunta específica. A correção passou na verificação?

| Decisão | Comportamento registrado |
| --- | --- |
| Grupo | Velocidade |
| Entrada | Durante a verificação, `check.running` mostra `inspect`. Só emita `check.passed` com `confirmed: true` quando o resultado positivo chegar. |
| Limite | Para uma tarefa concluída sem essa verificação, use `success` após confirmação da conclusão. Se a verificação falhar, use `task.failed`. |
| Ritmo | A medalha sobe entre 0,10 e 0,80 s. A pose de referência para miniatura e movimento reduzido fica em 1,33 s. |
| Saída | O [diretor](../src/director.js) retorna a `idle` após 2,70 s se nada interromper a cena. A prévia do catálogo dura 4 s. |
| Formatos | A cena usa objetos da galeria web. A [lista de 12 clipes do GLB](../scripts/export.mjs) não inclui `solved`. |
| Histórico | Primeiro registro da implementação existente. A ficha descreve o código e a miniatura disponíveis. A validação visual de uma nova revisão deve ser anexada com data e versão. |

### Como conferir esta cena

1. Inicie um turno com `director.begin()` e use o emissor devolvido para enviar `check.running`. Confira a lupa da cena `inspect`.
2. Envie `check.passed` sem confirmação. O emissor deve devolver `false` e manter a inspeção. Depois, simule o resultado positivo com `emit('check.passed', { confirmed: true })`. Confira a medalha e o retorno a `idle`.
3. Repita com movimento reduzido. Confira a pose parada de 1,33 s. Em outro turno, interrompa a comemoração com uma nova ação e confira se o temporizador antigo não a encerra.
4. Compare o contato da mão com a medalha de frente e em três quartos. Na troca para outra cena, confira se medalha e confetes desaparecem.

## Como registrar a próxima pose

Copie a ficha abaixo para uma nova seção. Acrescente uma linha de histórico por revisão, preservando as decisões anteriores. Para uma variação do mesmo gesto, mantenha a chave. Crie uma chave nova quando mudar o significado do evento.

### Nome da cena · `chave`

| Campo | Preencher |
| --- | --- |
| Intenção | O que aconteceu e o que a pessoa deve entender ao ver o gesto |
| Entrada e limite de uso | Grupo, evento, origem da confirmação, condição de falha e quando escolher outra cena |
| Desenho | Expressão, posição de cada mão e pé, objeto, pontos de contato e vista principal |
| Tempo em segundos | Entrada, gesto principal, pose estática `poster`, saída, permanência `hold` e duração da prévia |
| Interrupção | Próximo estado esperado, cancelamento e tratamento de respostas atrasadas |
| Entregas | Link da galeria, miniatura, captura curta, código e formatos realmente disponíveis |
| Revisão | Data, autoria, commit ou versão, mudança, motivo, testes, evidências e pendências |

## Checklist de implementação

- [ ] Registre a chave e o evento em `src/catalog.js`. O instante `poster` deve caber na prévia. Um `hold` de zero mantém a pose até outro evento.
- [ ] Calcule as transformações a partir do tempo da cena em `src/avatar.js`, `src/tech.js` ou `src/speed.js`. Ao voltar ao mesmo instante, o gesto deve ser reproduzível.
- [ ] Atualize o tipo `State`, o seletor do estúdio, o [guia de eventos](AGENTE.md) e os testes. Para um clipe portátil, atualize também o exportador e a cena Blender, regenere os arquivos e confira a importação.
- [ ] Gere a miniatura e o catálogo. Siga os [comandos de preparação](../CONTRIBUTING.md) para instalar as dependências. Na raiz do repositório, substitua `solved` pela chave em revisão.

```sh
npm run build
npm run thumbs -- solved
npm run catalog
npm run verify
```

- [ ] Compare olhos, chama, barra e cores com a [identidade](IDENTIDADE.md). Confira o contato dos objetos, a troca de cena, o celular, o fundo transparente e a pose com movimento reduzido.
- [ ] Abra o link direto da cena publicada, confira a miniatura e anexe a evidência da revisão. Marque como pendente toda verificação que ainda não foi feita.
