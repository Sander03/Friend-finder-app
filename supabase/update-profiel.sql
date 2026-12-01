create or replace function public.update_display_name(p_name text)
returns void language plpgsql security definer set search_path = public as $$
declare
  clean text := left(trim(p_name), 30);
begin
  if auth.uid() is null then
    raise exception 'Niet aangemeld';
  end if;
  if char_length(clean) = 0 then
    raise exception 'Je naam mag niet leeg zijn';
  end if;

  update profiles set display_name = clean where id = auth.uid();
  update group_members set display_name = clean where user_id = auth.uid();
end;
$$;

revoke execute on function public.update_display_name(text) from public, anon;
grant execute on function public.update_display_name(text) to authenticated;
