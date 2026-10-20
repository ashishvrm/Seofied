# Data retention and deletion

| Data                             | Kept                                               | How it's removed                                                                            |
| -------------------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Workspace and client data        | For the life of the workspace                      | Deleting a client cascades to everything under it; deleting the workspace removes all of it |
| Uploaded server logs (raw files) | Until analysed (minutes)                           | An editor's session deletes the file after analysis; the analysis keeps aggregates only     |
| Server log analyses (aggregates) | Until deleted                                      | Delete in Site health → Server logs                                                         |
| Mentions                         | Until the query or mention is deleted              | Deleting a query deletes its mentions                                                       |
| Report share links               | 30 days for emailed links; as set for manual links | Expire automatically; revocable                                                             |
| Background job records           | Until cleaned up                                   | Hold ids and small progress payloads only                                                   |
| Application logs                 | 14 days by default (`LOG_RETENTION_DAYS`)          | Rotated daily                                                                               |
| Audit trail                      | For the life of the workspace                      | Export from Settings → Audit log; retention settings planned (M11)                          |
| Billing records                  | As Stripe and tax law require                      | Held by Stripe; Seofied keeps subscription state only                                       |

Data subject requests (access, correction, deletion) are handled by the workspace admin through
the app, or by Seofied support on request. A self-serve account export and deletion flow is planned
before EU sales (M11 §13.3).
