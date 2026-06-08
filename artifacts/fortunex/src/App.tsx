import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound    from "@/pages/not-found";
import Home        from "@/pages/home";
import Register    from "@/pages/register";
import Admin       from "@/pages/admin";
import Login       from "@/pages/login";
import ComingSoon  from "@/pages/coming-soon";
import PaymentPending from "@/pages/payment-pending";
import Dashboard   from "@/pages/dashboard";
import PaymentCallback from "@/pages/payment-callback";
import ThankYou from "@/pages/thank-you";
import Coupons   from "@/pages/coupons";
import MyKeys    from "@/pages/my-keys";
import Packages   from "@/pages/packages";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/"               component={Home}          />
      <Route path="/register"       component={Register}      />
      <Route path="/login"          component={Login}         />
      <Route path="/coming-soon"    component={ComingSoon}    />
      <Route path="/payment-pending" component={PaymentPending} />
      <Route path="/payment-callback" component={PaymentCallback} />
      <Route path="/thank-you"        component={ThankYou}         />
      <Route path="/dashboard"      component={Dashboard}     />
      <Route path="/coupons"        component={Coupons}       />
      <Route path="/my-keys"         component={MyKeys}        />
      <Route path="/packages"      component={Packages}      />
      <Route path="/admin"          component={Admin}         />
      <Route                        component={NotFound}      />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
