create policy "Creators can view their own newly created team"
  on teams for select
  using (auth.uid() = created_by);