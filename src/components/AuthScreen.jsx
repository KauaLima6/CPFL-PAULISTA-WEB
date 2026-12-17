import { useState } from 'react';
import { apiRequest } from '../services/api';

export default function AuthScreen({ onLoginSuccess, onDemoLogin, showToast }) {
  const [tab, setTab] = useState('login');
  const [loading, setLoading] = useState(false);

  const [loginId, setLoginId] = useState('');
  const [loginPass, setLoginPass] = useState('');

  const [regForm, setRegForm] = useState({
    name: '',
    mat: '',
    base: '',
    email: '',
    pass: '',
  });

  function switchTab(nextTab) {
    setTab(nextTab);
    setLoginId('');
    setLoginPass('');
    setRegForm({ name: '', mat: '', base: '', email: '', pass: '' });
  }

  async function handleLogin(e) {
    e.preventDefault();
    if (!loginId.trim() || !loginPass) {
      showToast('Informe seu usuário e sua senha.');
      return;
    }

    setLoading(true);
    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ id: loginId.trim(), pass: loginPass }),
      });

      onLoginSuccess({
        mode: 'user',
        token: data.token,
        user: data.user,
      });
      showToast(`Login efetuado: ${data.user.name}`);
    } catch (error) {
      showToast('❌ ' + error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name: regForm.name.trim(),
          mat: regForm.mat.trim(),
          base: regForm.base.trim(),
          email: regForm.email.trim().toLowerCase(),
          pass: regForm.pass,
        }),
      });

      onLoginSuccess({
        mode: 'user',
        token: data.token,
        user: data.user,
      });
      showToast(`Bem-vindo, ${data.user.name}! Acesso técnico liberado.`);
    } catch (error) {
      showToast('❌ ' + error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-header">
          <img
            src="https://images.seeklogo.com/logo-png/22/1/cpfl-paulista-logo-png_seeklogo-225802.png"
            alt="CPFL Paulista - Grupo CPFL Energia"
            className="auth-logo"
          />
          <p className="auth-subtitle">Uma empresa do grupo CPFL Energia</p>
        </div>

        <div className="auth-body">
          <div className="divider-text">
            <span>Acesso Técnico (Edição e Cadastro)</span>
          </div>

          <div className="auth-tabs">
            <button
              type="button"
              className={`auth-tab ${tab === 'login' ? 'active' : ''}`}
              onClick={() => switchTab('login')}
            >
              Entrar
            </button>
            <button
              type="button"
              className={`auth-tab ${tab === 'register' ? 'active' : ''}`}
              onClick={() => switchTab('register')}
            >
              Cadastrar Técnico
            </button>
          </div>

          {tab === 'login' ? (
            <form onSubmit={handleLogin} autoComplete="off">
              <div className="form-group">
                <label htmlFor="login-id">Matrícula ou E-mail Corporativo</label>
                <input
                  type="text"
                  id="login-id"
                  className="form-control"
                  placeholder="Ex: 104892 ou nome@cpfl.com.br"
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  autoComplete="off"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="login-pass">Senha</label>
                <input
                  type="password"
                  id="login-pass"
                  className="form-control"
                  placeholder="Digite sua senha"
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  autoComplete="new-password"
                  required
                />
              </div>

              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'Entrando...' : 'Acessar Sistema Operacional'}
              </button>

              <button type="button" className="btn-demo" onClick={onDemoLogin}>
                ⚡ Acesso Rápido (Somente Visualização)
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister}>
              <div className="form-group">
                <label htmlFor="reg-name">Nome Completo</label>
                <input
                  type="text"
                  id="reg-name"
                  className="form-control"
                  placeholder="Ex: Carlos Eduardo Silva"
                  value={regForm.name}
                  onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label htmlFor="reg-mat">Matrícula CPFL</label>
                  <input
                    type="text"
                    id="reg-mat"
                    className="form-control"
                    placeholder="Ex: 109482"
                    value={regForm.mat}
                    onChange={(e) => setRegForm({ ...regForm, mat: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="reg-base">Base / Regional</label>
                  <input
                    type="text"
                    id="reg-base"
                    className="form-control"
                    placeholder="Ex: Ribeirão Preto"
                    value={regForm.base}
                    onChange={(e) => setRegForm({ ...regForm, base: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="reg-email">E-mail Corporativo</label>
                <input
                  type="email"
                  id="reg-email"
                  className="form-control"
                  placeholder="nome@cpfl.com.br"
                  value={regForm.email}
                  onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="reg-pass">Criar Senha</label>
                <input
                  type="password"
                  id="reg-pass"
                  className="form-control"
                  placeholder="Mínimo 4 caracteres"
                  minLength={4}
                  value={regForm.pass}
                  onChange={(e) => setRegForm({ ...regForm, pass: e.target.value })}
                  required
                />
              </div>

              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'Criando conta...' : 'Criar Conta e Entrar'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}