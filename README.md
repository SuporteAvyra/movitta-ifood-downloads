# Movitta iFood — Downloads

Instaladores públicos do leitor do Portal do Parceiro para o Financeiro da Movitta. Os downloads não exigem conta no GitHub.

| Plataforma | Download da versão mais recente |
| --- | --- |
| Windows 64 bits | [Baixar instalador](https://github.com/SuporteAvyra/movitta-ifood-downloads/releases/latest/download/Movitta-iFood-Windows.exe) |
| Mac Apple Silicon | [Baixar DMG](https://github.com/SuporteAvyra/movitta-ifood-downloads/releases/latest/download/Movitta-iFood-macOS-AppleSilicon.dmg) |
| Mac Intel | [Baixar DMG](https://github.com/SuporteAvyra/movitta-ifood-downloads/releases/latest/download/Movitta-iFood-macOS-Intel.dmg) |
| Extensão Chrome/Edge | [Baixar ZIP](https://github.com/SuporteAvyra/movitta-ifood-downloads/releases/latest/download/Movitta-iFood-Extensao.zip) |

[Todas as versões](https://github.com/SuporteAvyra/movitta-ifood-downloads/releases) · [Manifesto de downloads](https://github.com/SuporteAvyra/movitta-ifood-downloads/releases/latest/download/latest.json) · [Hashes SHA-256](https://github.com/SuporteAvyra/movitta-ifood-downloads/releases/latest/download/SHA256SUMS.txt)

## Instalação

- **Windows:** execute o instalador e abra o Movitta iFood.
- **Mac:** abra o DMG e arraste o aplicativo para Aplicativos. Use Apple Silicon para processadores Apple e Intel para Macs Intel. O aplicativo ainda não possui assinatura comercial/notarização.
- **Extensão:** extraia o ZIP em uma pasta permanente. Abra `chrome://extensions` ou `edge://extensions`, ative o modo do desenvolvedor e escolha **Carregar sem compactação** nessa pasta. Use um perfil do navegador por loja.

Volte ao Financeiro da Movitta, escolha o tipo de conexão e clique em **Entrar no iFood**. O login acontece na página oficial do iFood. Um gerente confirma a conta no primeiro acesso. Mantenha o aplicativo aberto ou a extensão ativa durante as consultas.

## Publicar uma atualização

1. Crie uma release em rascunho com tag `vX.Y.Z`.
2. Envie os quatro pacotes da mesma versão. São aceitos os nomes fixos da tabela ou os nomes gerados pelo build: `Movitta-iFood-X.Y.Z-win-x64.exe`, `Movitta-iFood-X.Y.Z-mac-arm64.dmg`, `Movitta-iFood-X.Y.Z-mac-x64.dmg` e `Movitta-Extensao-iFood-X.Y.Z.zip`.
3. Em **Actions → Publicar downloads do Movitta iFood → Run workflow**, informe a tag. O processo valida os quatro arquivos, gera nomes fixos, manifesto e hashes, e publica a release como mais recente.

Os links do site passam a entregar a nova versão sem alterar o frontend. Publicar uma release diretamente também executa a normalização dos arquivos; o fluxo com rascunho evita disponibilizar a nova versão antes da preparação dos links. Prévias e versões anteriores à versão estável atual não substituem os downloads.

A automação usa somente o token temporário do próprio GitHub Actions. O repositório contém os instaladores e os scripts de distribuição. Atualizações dos programas já instalados são feitas executando o novo instalador; a extensão instalada manualmente precisa ser substituída/recarregada.
