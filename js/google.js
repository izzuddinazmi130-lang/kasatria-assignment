// Google sign-in (Google Identity Services) and Google Sheets API calls.

const SHEETS_SCOPE = 'https://www.googleapis.com/auth/spreadsheets.readonly';

// Opens the "Choose an account" popup and resolves with an access token.
export function signIn(clientId) {
  return new Promise((resolve, reject) => {
    if (!window.google?.accounts?.oauth2) {
      reject(new Error('Google sign-in has not loaded yet. Check your connection and try again.'));
      return;
    }
    const client = google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: `openid email profile ${SHEETS_SCOPE}`,
      prompt: 'select_account',
      callback: (response) => {
        if (response.error) return reject(new Error(`Sign-in failed: ${response.error}`));
        // Users can untick individual permissions, so check we really got this one.
        if (!google.accounts.oauth2.hasGrantedAllScopes(response, SHEETS_SCOPE)) {
          return reject(new Error('Please sign in again and allow access to Google Sheets.'));
        }
        resolve(response.access_token);
      },
      error_callback: () => reject(new Error('The sign-in window was closed or blocked.')),
    });
    client.requestAccessToken();
  });
}

export async function fetchSheetRows(token, sheetId, range) {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(sheetId)}/values/${encodeURIComponent(range)}`;
  const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (response.status === 403) throw new Error('This account cannot read the sheet. Sign in with an account the sheet is shared with.');
  if (response.status === 404) throw new Error('Sheet not found. Check SHEET_ID in js/config.js.');
  if (!response.ok) throw new Error(`Could not read the sheet (error ${response.status}).`);
  return (await response.json()).values ?? [];
}

export function signOut(token) {
  window.google?.accounts?.oauth2?.revoke(token);
}
