# Como publicar o **Exercício com atividade** na Google Play Store pelo GitHub

Este projeto já está configurado com **Capacitor** e um workflow automático do **GitHub Actions** (`.github/workflows/deploy-playstore.yml`) que gera o app Android (`.aab`), assina e envia direto para o **Google Play Console**.

---

## 1. Crie sua conta e o app no Google Play Console
1. Acesse <https://play.google.com/console/> e crie sua conta de desenvolvedor (taxa única de US$ 25).
2. Clique em **Criar app**, dê o nome **Exercício com atividade**, idioma **Português (Brasil)**, tipo **App** (Gratuito).
3. Anote o **nome do pacote** configurado no projeto: `com.exerciciocomatividade.app`
   - Se quiser mudar, edite `appId` em `capacitor.config.ts` e `packageName` em `.github/workflows/deploy-playstore.yml`.

## 2. Crie sua chave de assinatura Android (apenas 1 vez)
No terminal (ou GitHub Codespaces, sem instalar nada no seu PC):

```bash
keytool -genkey -v -keystore release.keystore -alias minha-chave -keyalg RSA -keysize 2048 -validity 10000
base64 -w 0 release.keystore > keystore_base64.txt
```

Guarde `release.keystore` e suas senhas em local seguro. **Nunca apague nem perca essa chave**, pois ela é exigida em todas as atualizações do app.

## 3. Crie a Service Account JSON no Google Cloud (para envio automático)
1. No Google Play Console, abra **Configuração → Acesso à API**.
2. Crie (ou vincule) um projeto no Google Cloud e clique em **Criar nova conta de serviço**.
3. No Google Cloud, crie uma chave **JSON** para essa conta de serviço e baixe o arquivo.
4. De volta ao Play Console, conceda permissão de **Gerenciar versões de teste e produção** para essa conta de serviço.

## 4. Cadastre os Secrets no GitHub
No seu repositório no GitHub, vá em **Settings → Secrets and variables → Actions → New repository secret** e crie:

| Nome do Secret | Valor |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | Conteúdo de `keystore_base64.txt` |
| `ANDROID_KEY_ALIAS` | O alias usado no comando (ex.: `minha-chave`) |
| `ANDROID_KEYSTORE_PASSWORD` | A senha do keystore |
| `ANDROID_KEY_PASSWORD` | A senha da chave |
| `GOOGLE_PLAY_SERVICE_ACCOUNT_JSON` | Todo o texto do arquivo JSON da conta de serviço |

## 5. Rode o envio direto pelo GitHub!
1. No GitHub, abra a aba **Actions**.
2. Clique em **Publicar na Google Play Store**.
3. Clique em **Run workflow → Run workflow**.
4. O GitHub vai compilar o `.aab`, assinar e enviar automaticamente para a faixa **Teste interno** da Play Store!
   - *(Obs.: no **primeiro** envio de um app novo, o Google exige que você suba manualmente 1 vez a cópia salva em `app-release-aab` na tela de Teste Interno. Depois disso, todos os próximos envios acontecem 100% automáticos!)*
5. Depois de testar, preencha ficha da loja (ícone, capturas de tela, descrição, política de privacidade) e promova para **Produção**.
