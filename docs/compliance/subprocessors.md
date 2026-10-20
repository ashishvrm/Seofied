# Sub-processors

Third parties that process customer data on Seofied's behalf. Keep this list current before adding
a vendor; customers on a DPA are notified of changes.

| Sub-processor            | Purpose                                                          | Data                                                                  | When                          |
| ------------------------ | ---------------------------------------------------------------- | --------------------------------------------------------------------- | ----------------------------- |
| Supabase                 | Database, authentication, file storage                           | All workspace data, accounts, uploaded server logs (until analysed)   | Always                        |
| Vercel                   | Web application hosting and scheduled jobs                       | Requests and responses in transit; application logs                   | Always                        |
| Google Cloud (Cloud Run) | Background worker (site audits, reports, log analysis, mentions) | Data needed for each job, in transit and in memory                    | When the worker is deployed   |
| Google (Gemini API)      | Built-in AI features (Seofied AI)                                | Prompts containing the client data the feature uses                   | When AI features are used     |
| Resend                   | Scheduled report emails                                          | Recipient addresses, report emails and PDFs                           | When report schedules are on  |
| Stripe                   | Subscriptions and payments                                       | Billing contact, payment details (held by Stripe), subscription state | When self-serve billing is on |

Customer-chosen services (not sub-processors of Seofied; the customer has its own agreement with
them): Google Analytics, Search Console, Business Profile and Ads accounts the customer connects;
AI providers configured with the customer's own keys (OpenAI, Anthropic, Azure OpenAI, AWS
Bedrock).

Public data sources queried with the customer's watched terms (no customer personal data is sent):
the GDELT Project, Hacker News (Algolia search), Bluesky.

Planned: WorkOS (single sign-on and directory sync) — to be added before SSO is offered.
