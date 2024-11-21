import { TabPanel } from "primereact/tabview";
import SignInForm from "./SignInForm";
import SignUpForm from "./SignUpForm";
import AuthTabsClient from "./AuthTabsClient";

export default function AuthTabs() {
  return (
    <AuthTabsClient>
      <TabPanel header="Sou cliente" className="transition-all duration-300">
        <SignInForm />
      </TabPanel>
      <TabPanel
        header="Quero ser cliente"
        className="transition-all duration-300"
      >
        <SignUpForm />
      </TabPanel>
    </AuthTabsClient>
  );
}
