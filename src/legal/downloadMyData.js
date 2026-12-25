// Scarica il file con tutti i dati dell'utente (diritto di accesso e portabilità).
export async function downloadMyData(api, path) {
  const res = await api.get(path, { responseType: 'blob' });
  const disposition = res.headers?.['content-disposition'] || '';
  const name = disposition.match(/filename="?([^";]+)"?/)?.[1] || `i-miei-dati-${new Date().toISOString().slice(0, 10)}.json`;
  const url = URL.createObjectURL(res.data);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
