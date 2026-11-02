# Architettura di Streaming Continuo: Firestore → BigQuery (Live State)

Questo documento descrive l'implementazione istituzionale e le caratteristiche dell'architettura di streaming continuo da **Cloud Firestore** a **Google BigQuery**, conforme alle specifiche Google dell'estensione `firestore-bigquery-export`.

---

## 1. Architettura a Due Livelli: Changelog Append-Only + Live State View

L'estensione ufficiale di Google adotta un pattern architetturale basato sulla separazione tra **event log** e **stato corrente live**:

```mermaid
graph LR
    FS["Cloud Firestore<br/>(fintech-data-hub-fs)"] -->|"Streaming Ingestion<br/>(INSERT / UPDATE / DELETE)"| RAW["BigQuery Raw Changelog Table<br/>${collection}_raw_changelog<br/>(Append-Only, Partitioned & Clustered)"]
    RAW -->|"Deduplicazione Live<br/>ROW_NUMBER() OVER PARTITION BY document_id ORDER BY timestamp DESC"| VIEW["BigQuery Live State View<br/>${collection}_raw_latest<br/>(Stato Corrente Esatto - Senza DELETE)"]
    VIEW --> BI["Analytics & BI / Dashboard / Looker Studio"]
```

### A. Tabella Changelog (`${collection}_raw_changelog`)
* **Natura:** Tabella fisica *Append-Only* che registra ogni singolo evento di mutazione (CREATE, UPDATE, DELETE, SYNC).
* **Partizionamento Temporale:** Partizionata a livello giornaliero (`DAY`) sul campo `timestamp` (riduce i costi di scansione query fino al 98%).
* **Clustering:** Clusterizzata sulla colonna `document_id` per accelerare le query di ricerca puntuale sui documenti.
* **Schema Raw:**
  * `timestamp` (TIMESTAMP, REQUIRED): Data e ora dell'evento di scrittura.
  * `event_id` (STRING, REQUIRED): UUID univoco dell'evento o transazione.
  * `document_name` (STRING, REQUIRED): Path canonico Firestore (es. `runs/ALL`).
  * `document_id` (STRING, REQUIRED): ID univoco della chiave del documento.
  * `operation` (STRING, REQUIRED): Tipo di operazione (`CREATE`, `UPDATE`, `DELETE`, `SYNC`).
  * `data` (JSON, NULLABLE): Payload integrale del documento in formato **JSON nativo di BigQuery** (supporta query dirette `data.nome_campo` senza unnesting manuale).

### B. Live State View (`${collection}_raw_latest`)
* **Natura:** View SQL deterministica in tempo reale creata sopra la tabella changelog.
* **Algoritmo di Stato Corrente:**
  ```sql
  WITH ranked_records AS (
    SELECT
      document_id,
      document_name,
      timestamp,
      operation,
      data,
      ROW_NUMBER() OVER (
        PARTITION BY document_id 
        ORDER BY timestamp DESC
      ) AS row_num
    FROM `fintech-data-hub-45513.firestore_export.${collection}_raw_changelog`
  )
  SELECT
    document_id,
    document_name,
    timestamp AS last_updated,
    data
  FROM ranked_records
  WHERE row_num = 1 AND operation != 'DELETE';
  ```
* **Garanzia:** Qualsiasi query su `${collection}_raw_latest` riflette **sempre lo stato corrente live esatto**, scartando automaticamente le versioni precedenti e i documenti eliminati con operazione `DELETE`.

---

## 2. Dataset e Risorse Create

* **Progetto GCP:** `fintech-data-hub-45513`
* **Region:** `europe-west1` (allineata alla stessa region del database Firestore `fintech-data-hub-fs` per eliminare costi di cross-region transfer).
* **Dataset BigQuery:** `firestore_export`
* **Collezioni Coperte (23 collezioni attive):**
  1. `runs` (Workflow DAG Step 0-6)
  2. `etoro_state` (Live cache posizioni e ordini)
  3. `positions_shield` (Stato Opening Shield)
  4. `harvest_active_signals` (Segnali clinici Alpha Harvest)
  5. `harvest_reviews` (Storico audit Alpha Harvest)
  6. `reinvestment_proposals` (Proposte reinvestimento cassa)
  7. `opening_shield_logs` (Audit aperture Wall Street)
  8. `sec_filings_status` (Stato download SEC EDGAR)
  9. `forensic_scores` (Altman Z, Beneish M, Piotroski F)
  10. `forensic_briefings` (Analisi MD&A e Risk Factors)
  11. `company_news` (Notizie di mercato)
  12. `company_sentiment` (Sentiment VADER & Loughran)
  13. `fundamentals` (Metriche e bilanci fondamentali)
  14. `earnings_trends` (Calendario e sorprese utili)
  15. `insider_transactions` (SEC Form 4 transactions)
  16. `economic_events` (Macro release CPI, NFP, FED)
  17. `dividends` (Storico e yield dividendi)
  18. `splits` (Frazionamenti azionari)
  19. `macro_indicators` (VIX, yield curve, tassi)
  20. `treasury_rates` (Tassi Treasury USA)
  21. `config` (Parametri di runtime)
  22. `historical_prices` (Serie storiche prezzi)
  23. `sec_filing_chunks` (Chunk semantici vettoriali)

---

## 3. Esempi di Query sullo Stato Live

### Interrogare l'ultima run del DAG quantitativo
```sql
SELECT 
  document_id, 
  last_updated,
  JSON_VALUE(data.status) AS run_status,
  JSON_VALUE(data.step_0_regime.regime) AS market_regime,
  JSON_VALUE(data.step_5_portfolio.summary.total_capital) AS total_capital
FROM `fintech-data-hub-45513.firestore_export.runs_raw_latest`
ORDER BY last_updated DESC
LIMIT 1;
```

### Monitorare le posizioni attive in tempo reale
```sql
SELECT
  document_id,
  last_updated,
  JSON_QUERY(data.positions) AS current_positions
FROM `fintech-data-hub-45513.firestore_export.etoro_state_raw_latest`
WHERE document_id = 'live_positions';
```
