# Incident response

1. **Detect** — alerts from logs and monitoring, a customer report, or a report to
   `security@seofied.com`. Note the time, who reported it and what was seen.
2. **Triage** within 4 hours: severity (data exposed? service down? how many workspaces?) and an
   incident lead.
3. **Contain** — rotate exposed secrets (`CRON_SECRET` and its hash in `private.job_secrets`,
   `SECRETS_ENCRYPTION_KEY` with re-sealing, Supabase and Stripe keys), revoke sessions or API keys,
   disable the affected feature or route.
4. **Investigate** — application logs (request ids tie a request across services), the audit trail,
   Supabase logs. Preserve evidence before cleaning up.
5. **Notify** — affected customers without undue delay, and within 72 hours of awareness where
   personal data is involved (GDPR Art. 33/34 obligations sit with the customer as controller; we
   give them what they need).
6. **Recover and learn** — fix the cause, add a regression test (the pgTAP and unit suites exist for
   exactly this), write a short post-incident review within 5 working days.
