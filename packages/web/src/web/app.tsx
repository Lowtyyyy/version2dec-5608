import { Route, Switch, Link, useLocation } from "wouter";
import { useEffect } from "react";
import { Provider } from "./components/provider";
import { Header, Footer } from "./components/shared";
import { AgentFeedback, RunableBadge } from "@runablehq/website-runtime";
import Landing from "./pages/landing";
import OpeningOptions from "./pages/opening-options";
import TransitionOptions from "./pages/transition-options";
import Creativity from "./pages/creativity";
import Explore from "./pages/explore";
import Creation from "./pages/creation";
import Creator from "./pages/creator";
import Join from "./pages/join";
import SelfPage, { SelfPreview } from "./pages/self";
import Create from "./pages/create";
import Messages from "./pages/messages";
import About from "./pages/about";
function Pages() {
  const [location] = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = "Mesh — Your creativity, in the AI age.";
  }, [location]);
  return (
    <>
      {!["/", "/creativity", "/opening-options", "/transition-options", "/self", "/self-preview"].includes(location) && (
        <Header />
      )}
      <Switch>
        <Route path="/" component={Landing} />
        <Route path="/opening-options" component={OpeningOptions} />
        <Route path="/transition-options" component={TransitionOptions} />
        <Route path="/creativity" component={Creativity} />
        <Route path="/explore" component={Explore} />
        <Route path="/creation/:id" component={Creation} />
        <Route path="/creator/:id" component={Creator} />
        <Route path="/join" component={Join} />
        <Route path="/self" component={SelfPage} />
        <Route path="/self-preview" component={SelfPreview} />
        <Route path="/create" component={Create} />
        <Route path="/messages" component={Messages} />
        <Route path="/about" component={About} />
        <Route>
          <div className="gate">
            <h1>A different path.</h1>
            <Link to="/">Back to Mesh</Link>
          </div>
        </Route>
      </Switch>
      {!["/", "/creativity", "/opening-options", "/transition-options", "/self", "/self-preview"].includes(location) && (
        <Footer />
      )}
    </>
  );
}
export default function App() {
  return (
    <Provider>
      <Pages />
      {import.meta.env.DEV && <AgentFeedback />}
      <RunableBadge />
    </Provider>
  );
}
