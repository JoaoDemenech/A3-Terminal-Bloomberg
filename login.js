/* // Valida o formulário de entrada do ambiente acadêmico. */
document.getElementById('loginForm').addEventListener('submit', e => {
  e.preventDefault();

  if (
    document.getElementById('username').value.trim() === 'admin' &&
    document.getElementById('password').value === '1234'
  ) {
    sessionStorage.setItem('blt_authenticated', 'true');
    location.href = 'index.html';
  } else {
    document.getElementById('loginError').textContent = 'ACESSO NEGADO — confira usuário e senha.';
  }
});