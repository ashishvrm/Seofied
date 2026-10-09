-- Row level security on client_google_properties calls this helper as the signed-in person.
grant execute on function private.same_workspace_connection(uuid, uuid) to authenticated;
