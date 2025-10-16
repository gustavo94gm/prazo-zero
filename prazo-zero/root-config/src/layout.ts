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
    </div>
  </single-spa-router>
`;
