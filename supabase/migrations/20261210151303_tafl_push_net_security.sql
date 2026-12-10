-- pg_net is used only by the privileged scheduled dispatcher. Prevent access to request headers.
revoke all on schema net from public,anon,authenticated;
revoke all on all tables in schema net from public,anon,authenticated;
revoke execute on all functions in schema net from public,anon,authenticated;
update tafl_private.push_worker_secret set secret=encode(extensions.gen_random_bytes(32),'hex');
