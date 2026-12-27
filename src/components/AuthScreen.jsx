import { useState } from "react";
import { apiRequest } from "../services/api";

export default function AuthScreen({ onLoginSuccess, onDemoLogin, showToast }) {
  const [tab, setTab] = useState("login");
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const [loginId, setLoginId] = useState("");
  const [loginPass, setLoginPass] = useState("");

  const [regForm, setRegForm] = useState({
    name: "",
    mat: "",
    base: "",
    email: "",
    pass: "",
  });

  function switchTab(nextTab) {
    setTab(nextTab);
    setShowPass(false);
    setLoginId("");
    setLoginPass("");
    setRegForm({ name: "", mat: "", base: "", email: "", pass: "" });
  }

  async function handleLogin(e) {
    e.preventDefault();
    if (!loginId.trim() || !loginPass) {
      showToast("Informe seu usuário e sua senha.");
      return;
    }

    setLoading(true);
    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({ id: loginId.trim(), pass: loginPass }),
      });

      onLoginSuccess({
        mode: "user",
        token: data.token,
        user: data.user,
      });
      showToast(`Login efetuado: ${data.user.name}`);
    } catch (error) {
      showToast("❌ " + error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          name: regForm.name.trim(),
          mat: regForm.mat.trim(),
          base: regForm.base.trim(),
          email: regForm.email.trim().toLowerCase(),
          pass: regForm.pass,
        }),
      });

      onLoginSuccess({
        mode: "user",
        token: data.token,
        user: data.user,
      });
      showToast(`Bem-vindo, ${data.user.name}! Acesso técnico liberado.`);
    } catch (error) {
      showToast("❌ " + error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="auth-page-bg">
      <div className="auth-split-card">
        {/* Lado esquerdo (desktop) */}
        <div className="auth-side-visual">
          <img
            src="/img/modal.jpeg"
            alt="CPFL Paulista - Juntos por uma energia mais segura e um futuro ainda melhor"
            className="auth-side-img"
          />
        </div>

        {/* Painel do formulário */}
        <div className="auth-form-panel">
          {/* Ícone circular de usuários no topo */}
          <div className="auth-top-badge" aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
              <circle cx="9.5" cy="8.5" r="3.2" fill="#38bdf8" />
              <path
                d="M4.2 17.5c0-2.6 2.3-4.6 5.3-4.6s5.3 2 5.3 4.6v.5H4.2v-.5Z"
                fill="#00aeef"
              />
              <circle cx="15.8" cy="9.5" r="2.5" fill="#7dd3fc" />
              <path
                d="M15.4 13.4c2.4 0 4.4 1.6 4.4 3.8v.8h-3.6v-.5c0-1.6-.6-3-1.6-4 .3-.1.5-.1.8-.1Z"
                fill="#38bdf8"
              />
            </svg>
          </div>

          <h1 className="auth-panel-title">Acesse o Sistema</h1>
          <p className="auth-panel-subtitle">
            {tab === "login"
              ? "Faça login ou cadastre-se para continuar"
              : "Preencha seus dados para liberar o acesso"}
          </p>

          <div className="auth-split-tabs">
            <button
              type="button"
              className={`auth-split-tab ${tab === "login" ? "active" : ""}`}
              onClick={() => switchTab("login")}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5Zm0 2c-4.42 0-8 2.24-8 5v1h16v-1c0-2.76-3.58-5-8-5Z" />
              </svg>
              <span>Entrar</span>
            </button>

            <button
              type="button"
              className={`auth-split-tab ${tab === "register" ? "active" : ""}`}
              onClick={() => switchTab("register")}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                aria-hidden="true"
              >
                <path
                  d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>Cadastrar Técnico</span>
            </button>
          </div>

          {tab === "login" ? (
            <form
              onSubmit={handleLogin}
              autoComplete="off"
              className="auth-split-form"
            >
              <div className="auth-field">
                <div className="auth-input-row">
                  <span className="auth-input-icon" aria-hidden="true">
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <rect x="3" y="5" width="18" height="14" rx="2" />
                      <path
                        d="m3 7 9 6 9-6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <input
                    type="text"
                    id="login-id"
                    className="form-control"
                    placeholder="Matrícula ou E-mail Corporativo"
                    value={loginId}
                    onChange={(e) => setLoginId(e.target.value)}
                    autoComplete="off"
                    required
                  />
                </div>
              </div>

              <div className="auth-field">
                <div className="auth-input-row">
                  <span className="auth-input-icon" aria-hidden="true">
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <rect x="5" y="11" width="14" height="10" rx="2" />
                      <path d="M8 11V7a4 4 0 0 1 8 0v4" strokeLinecap="round" />
                    </svg>
                  </span>
                  <div className="auth-password-wrap">
                    <input
                      type={showPass ? "text" : "password"}
                      id="login-pass"
                      className="form-control"
                      placeholder="Senha"
                      value={loginPass}
                      onChange={(e) => setLoginPass(e.target.value)}
                      autoComplete="new-password"
                      required
                    />
                    <button
                      type="button"
                      className="auth-eye-btn"
                      onClick={() => setShowPass((prev) => !prev)}
                      aria-label={showPass ? "Ocultar senha" : "Mostrar senha"}
                    >
                      {showPass ? (
                        <svg
                          width="19"
                          height="19"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      ) : (
                        <svg
                          width="19"
                          height="19"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path
                            d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-6.5 0-10-7-10-7a18.5 18.5 0 0 1 5.06-5.94M9.9 4.24A10.94 10.94 0 0 1 12 4c6.5 0 10 7 10 7a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <path d="m1 1 22 22" strokeLinecap="round" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="auth-submit-btn"
                disabled={loading}
              >
                <svg
                  width="19"
                  height="19"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.3"
                  aria-hidden="true"
                >
                  <path
                    d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>{loading ? "Entrando..." : "Acessar Sistema"}</span>
              </button>

              <div className="auth-or-divider">
                <span>ou</span>
              </div>

              <button
                type="button"
                className="auth-demo-btn"
                onClick={onDemoLogin}
              >
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
                </svg>
                <span className="auth-demo-text">
                  <strong>Acesso Rápido</strong>
                  <small> (Somente Visualização)</small>
                </span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="auth-split-form">
              {/* Nome Completo */}
              <div className="auth-field">
                <div className="auth-input-row">
                  <span className="auth-input-icon" aria-hidden="true">
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <circle cx="12" cy="8" r="4" />
                      <path
                        d="M4 20c0-4 3.6-6 8-6s8 2 8 6"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                  <input
                    type="text"
                    id="reg-name"
                    className="form-control"
                    placeholder="Nome completo"
                    value={regForm.name}
                    onChange={(e) =>
                      setRegForm({ ...regForm, name: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              {/* Matrícula e Base lado a lado */}
              <div className="form-grid-2">
                <div className="auth-field">
                  <div className="auth-input-row">
                    <span className="auth-input-icon" aria-hidden="true">
                      <svg
                        width="17"
                        height="17"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <rect x="3" y="5" width="18" height="14" rx="2" />
                        <circle cx="9" cy="11" r="2" />
                        <path
                          d="M6 16c.8-1.5 2-2 3-2s2.2.5 3 2M14 10h4M14 14h3"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                    <input
                      type="text"
                      id="reg-mat"
                      className="form-control"
                      placeholder="Matrícula"
                      value={regForm.mat}
                      onChange={(e) =>
                        setRegForm({ ...regForm, mat: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>

                <div className="auth-field">
                  <div className="auth-input-row">
                    <span className="auth-input-icon" aria-hidden="true">
                      <svg
                        width="17"
                        height="17"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path
                          d="M12 21s-6-5.33-6-10a6 6 0 1 1 12 0c0 4.67-6 10-6 10Z"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <circle cx="12" cy="11" r="2.2" />
                      </svg>
                    </span>
                    <input
                      type="text"
                      id="reg-base"
                      className="form-control"
                      placeholder="Base / Regional"
                      value={regForm.base}
                      onChange={(e) =>
                        setRegForm({ ...regForm, base: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>
              </div>

              {/* E-mail Corporativo */}
              <div className="auth-field">
                <div className="auth-input-row">
                  <span className="auth-input-icon" aria-hidden="true">
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <rect x="3" y="5" width="18" height="14" rx="2" />
                      <path
                        d="m3 7 9 6 9-6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <input
                    type="email"
                    id="reg-email"
                    className="form-control"
                    placeholder="E-mail Corporativo (nome@cpfl.com.br)"
                    value={regForm.email}
                    onChange={(e) =>
                      setRegForm({ ...regForm, email: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              {/* Criar Senha */}
              <div className="auth-field">
                <div className="auth-input-row">
                  <span className="auth-input-icon" aria-hidden="true">
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <rect x="5" y="11" width="14" height="10" rx="2" />
                      <path d="M8 11V7a4 4 0 0 1 8 0v4" strokeLinecap="round" />
                    </svg>
                  </span>
                  <input
                    type="password"
                    id="reg-pass"
                    className="form-control"
                    placeholder="Criar Senha (mínimo 4 caracteres)"
                    minLength={4}
                    value={regForm.pass}
                    onChange={(e) =>
                      setRegForm({ ...regForm, pass: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="auth-submit-btn"
                disabled={loading}
              >
                {loading ? "Criando conta..." : "Criar Conta e Entrar"}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
