/* Utilidades puras para la copia de progreso en Supabase. */

export function syncableState(state) {
  if (!state || typeof state !== 'object') return {};
  const { chat, feedback, ...rest } = state;
  return JSON.parse(JSON.stringify(rest));
}

export function hasProgress(state) {
  if (!state) return false;
  return Boolean(
    (state.answers?.length || 0)
    || (state.attempts?.length || 0)
    || (state.customCards?.length || 0)
    || (state.reviews || 0)
    || (state.study?.totalMinutes || 0)
    || (state.achievements?.length || 0)
    || (state.plan?.done?.length || 0)
  );
}

export function canAutoSync(local, remote) {
  const localHas = hasProgress(local);
  const remoteHas = hasProgress(remote);
  return {
    localHas,
    remoteHas,
    conflict: localHas && remoteHas
  };
}
