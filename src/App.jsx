import ContactApp from "./ContactApp";
import { ContactProvider } from "./context/ContactContext";

function App() {
  return (
    <ContactProvider>
      <ContactApp />
    </ContactProvider>
  );
}

export default App;
