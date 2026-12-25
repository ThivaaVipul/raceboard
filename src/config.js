// The Firebase project that carries friend rooms. These values are public by design: what people may
// read and write is decided by database.rules.json. While this is null, the "Race friends" button is hidden.
const live = {
  apiKey: 'AIzaSyB6I87STY4WSxR-aXRlFBxMlA1jPz6HUcs',
  authDomain: 'poised-climate-384510.firebaseapp.com',
  databaseURL: 'https://poised-climate-384510-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'poised-climate-384510',
  appId: '1:896917539147:web:0e0ec8f9eaf5e7ee56c0ce',
};

// On your own computer, rooms use the Firebase emulator instead (see the README).
export const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
export const config = LOCAL ? { apiKey: 'demo', projectId: 'demo-raceboard', databaseURL: 'http://127.0.0.1:9000?ns=demo-raceboard-default-rtdb' } : live;
