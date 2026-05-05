export function createAuthState(saved = {}) {
  const auth = {
    isLoggedIn: !!saved.isLoggedIn,
    name: saved.name || '',
    email: saved.email || '',
    login(user) {
      auth.isLoggedIn = true;
      auth.name = user.name || 'Student';
      auth.email = user.email || '';
    },
    logout() {
      auth.isLoggedIn = false;
      auth.name = '';
      auth.email = '';
    },
    serialize() {
      return {
        isLoggedIn: auth.isLoggedIn,
        name: auth.name,
        email: auth.email
      };
    }
  };

  return auth;
}
