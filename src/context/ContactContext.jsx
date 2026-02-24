import { createContext, useReducer, useContext, useEffect } from "react";

const ContactContext = createContext();

const initialState = {
  contacts: [],
  loading: false,
};

const contactReducer = (state, action) => {
  switch (action.type) {
    case "SET_CONTACTS":
      return { ...state, contacts: action.payload, loading: false };
    case "ADD_CONTACT":
      return { ...state, contacts: [...state.contacts, action.payload] };
    case "UPDATE_CONTACT":
      return {
        ...state,
        contacts: state.contacts.map((c) =>
          c.id === action.payload.id ? action.payload : c,
        ),
      };
    case "DELETE_CONTACT":
      return {
        ...state,
        contacts: state.contacts.filter((c) => c.id !== action.payload),
      };
    default:
      return state;
  }
};

export const ContactProvider = ({ children }) => {
  const [state, dispatch] = useReducer(contactReducer, initialState);
  const API_URL = "http://localhost:3000/contacts";

  const fetchContacts = async () => {
    const res = await fetch(API_URL);
    const data = await res.json();
    dispatch({ type: "SET_CONTACTS", payload: data });
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  const addContact = async (contact) => {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(contact),
    });
    const data = await res.json();
    dispatch({ type: "ADD_CONTACT", payload: data });
  };

  const updateContact = async (contact) => {
    const res = await fetch(`${API_URL}/${contact.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(contact),
    });
    const data = await res.json();
    dispatch({ type: "UPDATE_CONTACT", payload: data });
  };

  const deleteContact = async (id) => {
    await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    dispatch({ type: "DELETE_CONTACT", payload: id });
  };

  const deleteMultipleContacts = async (ids) => {
    await Promise.all(
      ids.map((id) => fetch(`${API_URL}/${id}`, { method: "DELETE" })),
    );
    ids.forEach((id) => dispatch({ type: "DELETE_CONTACT", payload: id }));
  };

  return (
    <ContactContext.Provider
      value={{
        state,
        addContact,
        updateContact,
        deleteContact,
        deleteMultipleContacts,
      }}
    >
      {children}
    </ContactContext.Provider>
  );
};

export const useContacts = () => useContext(ContactContext);
