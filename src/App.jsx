import { BookingProvider } from './context/BookingContext.jsx';
import BookingWizard from './components/booking/BookingWizard.jsx';
import SiteHeader from './components/layout/SiteHeader.jsx';
import SiteFooter from './components/layout/SiteFooter.jsx';

export default function App() {
  return (
    <div className="shell">
      <SiteHeader />
      <main className="col">
        <BookingProvider>
          <BookingWizard />
        </BookingProvider>
      </main>
      <SiteFooter />
    </div>
  );
}
