export const singleSpaLayout = `
  <single-spa-router>
    <div class="main-container">
      <route path="/" exact>
        <application name="sidebar"></application>
        <div id="content-area">
          <application name="home"></application>
        </div>
      </route>
      <route path="/home" exact>
        <application name="sidebar"></application>
        <div id="content-area">
          <application name="home"></application>
        </div>
      </route>
      <route path="/inventory-control" exact>
        <application name="sidebar"></application>
        <div id="content-area">
          <application name="inventory-control"></application>
        </div>
      </route>
      <route path="/team" exact>
        <application name="sidebar"></application>
          <div id="content-area">
            <application name="team"></application>
          </div>
      </route>
      <route path="/donations" exact>
        <application name="sidebar"></application>
          <div id="content-area">
            <application name="donations"></application>
          </div>
      </route>
      <route path="/sign-in" exact>
        <div id="content-area" class="fullscreen-content">
          <application name="authentication"></application>
        </div>
      </route>
      <route path="/sign-up">
        <div id="content-area" class="fullscreen-content">
          <application name="authentication"></application>
        </div>
      </route>
      <route path="/verify-magic-link">
        <div id="content-area" class="fullscreen-content">
          <application name="authentication"></application>
        </div>
      </route>
      <route path="/verify-otp">
        <div id="content-area" class="fullscreen-content">
          <application name="authentication"></application>
        </div>
      </route>
      <route path="/auth/callback">
        <div id="content-area" class="fullscreen-content">
          <application name="authentication"></application>
        </div>
      </route>
      <route default>
        <div id="content-area" class="fullscreen-content">
          <div class="error-page-container">
            <div class="error-content">
              <h1 class="error-code">404</h1>
              <h2 class="error-title">Página não encontrada</h2>
              <p class="error-message">Desculpe, não conseguimos encontrar a página que você está procurando.</p>
              <div class="error-actions">
                <button onclick="window.history.back()" class="error-btn error-btn-secondary">
                  ← Voltar
                </button>
                <button onclick="window.singleSpaNavigate ? window.singleSpaNavigate('/') : window.location.href = '/'" class="error-btn error-btn-primary">
                  Ir para início
                </button>
              </div>
            </div>
          </div>
        </div>
      </route>
    </div>
  </single-spa-router>
`;
