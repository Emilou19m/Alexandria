'use strict';

(() => {
  const accountNotice = byId('statut-sync');
  if (!globalThis.supabase) {
    accountNotice.textContent = 'Synchronisation indisponible. Le mode local reste utilisable.';
    return;
  }

  const client = globalThis.supabase.createClient(
    'https://zkzgpwkjdcpdqrwlnyxs.supabase.co',
    'sb_publishable_NUo1RV_uGJih22QmKXddew_3bOixY2M'
  );
  let owner = null;
  let workspace = null;
  let pending = new Map();
  let activeSync = null;
  let guestState = state;
  let guestReadable = storageReadable;

  function status(message, error = false) {
    accountNotice.textContent = message;
    accountNotice.classList.toggle('erreur', error);
  }

  function storeAccount(nextState, queued) {
    localStorage.setItem(workspace, JSON.stringify({state:nextState, pending:[...queued.values()]}));
  }

  function save(before, after) {
    const next = new Map(pending);
    for (const record of changedRecords(before, after)) next.set(recordKey(record), record);
    storeAccount(after, next);
    pending = next;
    if (pending.size) {
      status('Modifications enregistrées sur cet appareil.');
      setTimeout(synchronize, 0);
    }
  }

  async function fetchRecords(user) {
    const records = new Map();
    const pageSize = 500;
    for (let offset = 0; ; offset += pageSize) {
      const {data, error} = await client.from('alexandria_records')
        .select('kind,record_id,payload').eq('owner_id', user)
        .order('kind').order('record_id').range(offset, offset + pageSize - 1);
      if (error) throw error;
      for (const record of data) records.set(recordKey(record), record);
      if (data.length < pageSize) return records;
    }
  }

  async function synchronize() {
    if (!owner || !storageReadable || activeSync) return;
    const run = {};
    const user = owner;
    const batch = [...pending.entries()];
    activeSync = run;
    status('Synchronisation en cours…');
    try {
      if (batch.length) {
        const {error} = await client.from('alexandria_records')
          .upsert(batch.map(([, record]) => ({...record, owner_id:user})), {onConflict:'owner_id,kind,record_id'});
        if (error) throw error;
      }
      const remote = await fetchRecords(user);
      if (activeSync !== run) return;
      const remaining = new Map(pending);
      for (const [key, record] of batch) {
        if (remaining.get(key) === record) remaining.delete(key);
      }
      for (const [key, record] of remaining) remote.set(key, record);
      const nextState = stateFromRecords(remote, state.active);
      const changed = changedRecords(state, nextState).length !== 0 ||
        recordsOf(state).size !== recordsOf(nextState).size;
      storeAccount(nextState, remaining);
      pending = remaining;
      state = nextState;
      if (changed) render();
      status(pending.size ? 'En attente de synchronisation.' : 'Synchronisé avec ton compte.');
    } catch (error) {
      if (activeSync !== run) return;
      const missing = error.code === 'PGRST205' || error.code === '42P01';
      status(missing ? 'La base Alexandria doit être initialisée dans Supabase.' :
        'Synchronisation indisponible. Les modifications restent sur cet appareil.', true);
      return;
    } finally {
      if (activeSync === run) activeSync = null;
    }
    if (pending.size) setTimeout(synchronize, 0);
  }

  function switchAccount(session) {
    const nextOwner = session?.user.id ?? null;
    if (nextOwner === owner) return;
    activeSync = null;
    if (!owner) {
      guestState = state;
      guestReadable = storageReadable;
    }
    for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();

    owner = nextOwner;
    pending = new Map();
    byId('connexion').hidden = Boolean(owner);
    byId('session').hidden = !owner;
    byId('migrer').hidden = !recordsOf(guestState).size;

    if (!owner) {
      workspace = null;
      state = guestState;
      storageReadable = guestReadable;
      saveAccountState = null;
      status('Mode local');
      render();
      return;
    }

    workspace = storageKey + '.compte.' + owner;
    storageReadable = true;
    saveAccountState = save;
    try {
      const raw = localStorage.getItem(workspace);
      const cached = raw ? JSON.parse(raw) : null;
      state = cached ? prepareState(cached.state) : emptyState();
      if (cached) pending = new Map(cached.pending.map(record => [recordKey(record), record]));
      state.courses.forEach(validateCourse);
    } catch {
      storageReadable = false;
      state = emptyState();
      status('Impossible de lire la copie locale de ce compte.', true);
    }
    render();
    synchronize();
  }

  client.auth.onAuthStateChange((_event, session) => {
    setTimeout(() => switchAccount(session), 0);
  });

  byId('connexion').onsubmit = async event => {
    event.preventDefault();
    const submit = event.currentTarget.querySelector('button');
    submit.disabled = true;
    status('Connexion en cours…');
    try {
      const email = byId('adresse').value.trim();
      const password = byId('mot-de-passe').value;
      const {error} = await client.auth.signInWithPassword({email, password});
      if (error) throw error;
      byId('mot-de-passe').value = '';
    } catch {
      status('Connexion impossible. Vérifie ton adresse, ton mot de passe et ta connexion.', true);
    } finally {
      submit.disabled = false;
    }
  };

  byId('deconnexion').onclick = async () => {
    if (pending.size && !confirm('Des modifications restent sur cet appareil. Veux-tu te déconnecter ?')) return;
    try {
      const {error} = await client.auth.signOut({scope:'local'});
      if (error) throw error;
    } catch {
      status('Impossible de se déconnecter pour le moment.', true);
    }
  };

  byId('migrer').onclick = () => run(() => {
    if (activeSync) throw new Error('Attends la fin de la synchronisation pour copier les données locales.');
    const joined = recordsOf(state);
    for (const [key, record] of recordsOf(guestState)) {
      if (!joined.has(key)) joined.set(key, record);
    }
    commit(stateFromRecords(joined, state.active));
    render();
    notify('Données locales copiées dans ce compte. Les éléments déjà présents ont été conservés.');
  });

  byId('synchroniser').onclick = synchronize;
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') synchronize();
  });
  window.addEventListener('online', synchronize);
})();
