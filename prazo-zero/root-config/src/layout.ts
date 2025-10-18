export const singleSpaLayout = `
  <single-spa-router>
    <div class="main-container">
      <application name="sidebar"></application>
      <route default>
        <div id="content-area">
          <application name="home"></application>
        </div>
      </route>
      <route path="/" exact>
        <div id="content-area">
          <application name="home"></application>
        </div>
      </route>
      <route path="/home" exact>
        <div id="content-area">
          <application name="home"></application>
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
    </div>
  </single-spa-router>
`;
