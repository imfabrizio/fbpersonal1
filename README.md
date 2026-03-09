# 🚀 Fabrizio Blog — Guida al Deploy su GitHub + Azure

## Architettura (costo: €0/mese)

```
GitHub Repository
      ↓ (push automatico)
GitHub Actions
      ↓ (CI/CD)
Azure Static Web Apps (FREE tier)
      ├── index.html        → sito pubblico
      ├── admin.html        → pannello admin (protetto)
      ├── staticwebapp.config.json → auth + routing
      └── api/articles      → Azure Function (inclusa nel free tier)
                                    ↓
                             Azure Blob Storage
                             (articles.json — ~€0.01/mese)
```

**Cosa è incluso nel Free Tier di Azure Static Web Apps:**
- ✅ Hosting illimitato
- ✅ SSL/HTTPS automatico
- ✅ CDN globale
- ✅ GitHub Actions CI/CD
- ✅ Autenticazione Microsoft (Entra ID)
- ✅ Azure Functions (100.000 esecuzioni/mese gratuite)
- ✅ Dominio personalizzato

**Unico costo reale:** Azure Blob Storage per salvare gli articoli → circa **€0.01–0.02 al mese**.

---

## STEP 1 — Crea il repository GitHub

1. Vai su [github.com](https://github.com) e accedi
2. Clicca **"New repository"** (pulsante verde in alto a destra)
3. Configura:
   - **Repository name:** `fabrizio-blog` (o quello che preferisci)
   - **Visibility:** `Public` ✅ (necessario per il free tier di SWA)
   - Non spuntare nessuna opzione aggiuntiva
4. Clicca **"Create repository"**

### Carica i file su GitHub

Sul tuo computer:
1. Crea una cartella chiamata `fabrizio-blog`
2. Copia dentro tutti i file scaricati:
   ```
   fabrizio-blog/
   ├── index.html
   ├── admin.html
   ├── 403.html
   ├── staticwebapp.config.json
   ├── data/
   │   └── articles.json
   ├── api/
   │   ├── package.json
   │   └── articles/
   │       ├── index.js
   │       └── function.json
   └── .github/
       └── workflows/
           └── azure-static-web-apps.yml
```

3. Vai sulla pagina GitHub del tuo repository appena creato
4. Clicca **"uploading an existing file"**
5. Trascina tutti i file (attenzione: mantieni la struttura delle cartelle)
6. Clicca **"Commit changes"**

> 💡 **Alternativa con Git** (se lo conosci):
> ```bash
> cd fabrizio-blog
> git init
> git add .
> git commit -m "Initial commit"
> git branch -M main
> git remote add origin https://github.com/TUO-USERNAME/fabrizio-blog.git
> git push -u origin main
> ```

---

## STEP 2 — Crea Azure Static Web App

1. Vai su [portal.azure.com](https://portal.azure.com) e accedi con il tuo account Microsoft
2. Cerca **"Static Web Apps"** nella barra di ricerca in alto
3. Clicca **"Create"**
4. Compila il form:
   - **Subscription:** la tua subscription Azure
   - **Resource Group:** crea nuovo → `rg-fabrizio-blog`
   - **Name:** `fabrizio-blog`
   - **Plan type:** `Free`
   - **Region:** `West Europe`
   - **Source:** `GitHub`
5. Clicca **"Sign in with GitHub"** e autorizza Azure
6. Seleziona:
   - **Organization:** il tuo username GitHub
   - **Repository:** `fabrizio-blog`
   - **Branch:** `main`
7. **Build Details:**
   - **Build Presets:** `Custom`
   - **App location:** `/`
   - **Api location:** `api`
   - **Output location:** lascia vuoto
8. Clicca **"Review + create"** → **"Create"**

Azure creerà automaticamente il file `.github/workflows/azure-static-web-apps.yml` e inizierà il primo deploy.

---

## STEP 3 — Configura Azure Blob Storage (per salvare gli articoli)

### 3a. Crea lo Storage Account

1. Nel portale Azure, cerca **"Storage accounts"**
2. Clicca **"Create"**
3. Compila:
   - **Resource Group:** `rg-fabrizio-blog` (stesso di prima)
   - **Storage account name:** `fabrizioblogstorage` (tutto minuscolo, no spazi)
   - **Region:** `West Europe`
   - **Performance:** `Standard`
   - **Redundancy:** `Locally-redundant storage (LRS)` (il più economico)
4. Clicca **"Review + create"** → **"Create"**

### 3b. Copia la Connection String

1. Apri lo storage account appena creato
2. Nel menu a sinistra, vai su **"Access keys"**
3. Clicca **"Show"** accanto a `key1`
4. Copia il valore di **"Connection string"** (inizia con `DefaultEndpointsProtocol=https;...`)

### 3c. Aggiungi la Connection String a Static Web App

1. Torna alla tua **Static Web App** nel portale Azure
2. Nel menu a sinistra, vai su **"Configuration"**
3. Clicca **"Add"** nella sezione Application settings
4. Aggiungi:
   - **Name:** `AZURE_STORAGE_CONNECTION_STRING`
   - **Value:** [incolla la connection string copiata al punto precedente]
5. Clicca **"OK"** → **"Save"**

---

## STEP 4 — Configura l'autenticazione admin

L'admin panel è protetto automaticamente da Microsoft Entra ID (il tuo account Microsoft). Devi solo indicare ad Azure chi può accedere.

### 4a. Ottieni il tuo User ID Microsoft

1. Vai sulla tua Static Web App nel portale Azure
2. Nel menu a sinistra, clicca **"Role management"**
3. Clicca **"Invite"**
4. Inserisci il tuo **indirizzo email Microsoft** (quello con cui hai creato Azure)
5. In **"Role"** scrivi: `admin`
6. Clicca **"Generate"** e copia l'URL che appare
7. Apri quell'URL nel browser per confermare il tuo accesso
8. Clicca **"Accept"**

Da questo momento, solo tu potrai accedere ad `/admin.html`.

---

## STEP 5 — Verifica il deploy

1. Torna alla tua Static Web App nel portale Azure
2. Nella panoramica, trovi l'URL del sito (es: `https://gentle-wave-xxx.azurestaticapps.net`)
3. Apri quell'URL → dovresti vedere il sito pubblico
4. Vai su `[tuo-url]/admin.html` → ti chiederà di fare login con Microsoft
5. Accedi con il tuo account → sei nell'admin panel

---

## STEP 6 — Collega un dominio personalizzato (opzionale)

Se vuoi usare un dominio come `www.fabrizio.it`:

1. Nella tua Static Web App, clicca **"Custom domains"**
2. Clicca **"Add"**
3. Inserisci il tuo dominio
4. Segui le istruzioni per aggiungere i record DNS dal tuo registrar
5. Azure configurerà automaticamente il certificato SSL

---

## Come usare l'admin panel

### Creare un articolo
1. Vai su `[tuo-url]/admin.html`
2. Clicca **"+ Nuovo Articolo"**
3. Compila titolo, categoria, data, estratto e contenuto
4. Attiva/disattiva "Pubblicato" e "In evidenza"
5. Clicca **"Salva Articolo"**
6. Clicca **"☁ Salva su Azure"** per rendere le modifiche visibili sul sito

> ⚠️ **Importante:** "Salva Articolo" salva solo in locale (nella sessione). Devi sempre cliccare **"Salva su Azure"** per pubblicare le modifiche sul sito pubblico.

### Scrivere il contenuto degli articoli
Il campo "Contenuto completo" accetta HTML semplice:

```html
<h3>Titolo sezione</h3>
<p>Paragrafo normale.</p>
<p>Testo con <strong>grassetto</strong> e <em>corsivo</em>.</p>
<code>codice inline</code>

<pre><code>
Blocco di codice
config system ha
  mode active-passive
end
</code></pre>
```

---

## Aggiornare il sito (workflow normale)

Ogni volta che fai modifiche ai file HTML e le carichi su GitHub:
1. GitHub Actions rileva automaticamente il push
2. Entro 1-2 minuti il sito viene aggiornato

Per aggiornare gli articoli:
1. Accedi all'admin panel
2. Modifica, aggiungi o elimina articoli
3. Clicca **"Salva su Azure"** → il sito si aggiorna in tempo reale

---

## Personalizzazioni da fare prima del lancio

Cerca queste stringhe nei file HTML e sostituiscile:

| Cerca | Sostituisci con |
|-------|----------------|
| `TUO-PROFILO` | Il tuo username LinkedIn |
| `TUO-HANDLE` | Il tuo handle Twitter/X |
| `TUO-UTENTE` | Il tuo username GitHub |
| `tua@email.com` | La tua email |
| `Spezia` | Il tuo cognome (in index.html) |
| `AZ-104` | Le tue certificazioni reali |

---

## Costi stimati

| Servizio | Costo mensile |
|----------|---------------|
| Azure Static Web Apps (Free) | €0 |
| GitHub | €0 |
| Azure Blob Storage (pochi KB di JSON) | ~€0.01 |
| **Totale** | **~€0.01/mese** |

---

## Supporto

Per qualsiasi problema con il deploy, cerca su:
- [Microsoft Learn — Static Web Apps](https://learn.microsoft.com/azure/static-web-apps/)
- [Documentazione GitHub Actions](https://docs.github.com/actions)
