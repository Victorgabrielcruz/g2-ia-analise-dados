# G2 — Uso de IA na análise de dados

Trabalho de Medição e Experimentação em Engenharia de Software da PUC Minas. O estudo investiga produtividade e confiabilidade percebidas e práticas de validação ao usar IA na análise de dados.

**Autores:** Gabriel Cardoso dos Santos, Santhiago Takaesu, Matheus Fernandes de Oliveira e Víctor Gabriel Cruz Pereira.

- [Painel público na Vercel](https://g2-ia-analise-dados.vercel.app/)
- [Relatório de resultados](public/relatorio_segunda_entrega.pdf)
- [Protocolo de planejamento, com composição do grupo atualizada](documentos/protocolo_g2.pdf)
- [Roteiro de defesa de dez minutos](public/roteiro_defesa.pdf)

## Coleta e análise

O RH da Stellantis não respondeu à solicitação de anuência. O grupo recrutou profissionais individualmente por WhatsApp e Teams, divulgou o questionário no LinkedIn e pediu encaminhamentos a colegas. A amostragem foi por conveniência. Os resultados se referem aos participantes da pesquisa.

O formulário recebeu 33 respostas. Três foram separadas como pré-teste e quatro foram excluídas por inelegibilidade. A análise principal tem 26 participantes e a análise de sensibilidade tem 29. Em comparação com o mínimo de 50 respostas válidas do enunciado, os resultados devem ser interpretados como exploratórios. O relatório documenta os critérios de exclusão, os testes, os tamanhos de efeito, a consistência dos itens e as limitações.

## Como abrir e reproduzir

O painel público usa JavaScript no navegador e uma função da Vercel em `api/analise.js`. A função entrega apenas os resultados agregados de `data/agregados.json`, que mudam conforme os filtros. O código de cálculo está em `lib/`.

Para executar o painel local no Windows, abra `painel-local/ABRIR_PAINEL.bat` com Python 3 instalado. No Linux ou macOS, execute `python3 painel-local/iniciar_painel.py` a partir da raiz do repositório. Na seção **Método e evidências**, use **Importar CSV do Forms** e selecione o CSV já extraído do ZIP original. O navegador local lê e calcula as respostas. O servidor local escuta apenas em `127.0.0.1`. Sem a coluna `PRE_TESTE`, o painel usa os três primeiros registros como piloto. Para este estudo, mantenha a ordem original.

Com Node.js, quem tem acesso autorizado à base também pode gerar os agregados localmente com `node build-public-aggregates.mjs caminho/para/respostas.csv`. Revise os agregados antes de publicar outro recorte.

## Arquivos de acesso restrito

A exportação original com os horários, as respostas individuais e as capturas de divulgação ficam com o grupo. O histórico público contém o código, os documentos acadêmicos e resultados agregados. As evidências de coleta acompanham a entrega local.
