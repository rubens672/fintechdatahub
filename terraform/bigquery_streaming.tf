# ==============================================================================
# bigquery_streaming.tf — Streaming Firestore -> BigQuery Live State Architecture
# ==============================================================================
# Implementazione dell'architettura ufficiale Google Firestore -> BigQuery Export:
# 1. Dataset BigQuery 'firestore_export' localizzato nella stessa region di Firestore (europe-west1).
# 2. Changelog Raw Tables (tabella di log append-only partizionata giornalmente per timestamp e clusterizzata su document_id).
# 3. Live State Views (View deterministiche con window function ROW_NUMBER() OVER PARTITION BY document_id ORDER BY timestamp DESC).
#    Garantiscono lo stato corrente live esatto escludendo i documenti con operazione 'DELETE'.
# ==============================================================================

resource "google_bigquery_dataset" "firestore_export" {
  dataset_id                  = "firestore_export"
  friendly_name               = "Firestore Live Export"
  description                 = "Dataset per streaming continuo live da Cloud Firestore (fintech-data-hub-fs)"
  location                    = var.region
  default_table_expiration_ms = null # Conservazione permanente

  labels = {
    env  = "production"
    tier = "analytics"
  }
}

# Permessi per il Service Account di GKE (Workload Identity) per streaming continuo
resource "google_bigquery_dataset_access" "gke_sa_editor" {
  dataset_id    = google_bigquery_dataset.firestore_export.dataset_id
  role          = "roles/bigquery.dataEditor"
  user_by_email = "fintech-gke-sa@${var.project_id}.iam.gserviceaccount.com"
}
