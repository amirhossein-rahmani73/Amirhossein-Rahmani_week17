import { useState } from "react";
import { useContacts } from "./context/ContactContext";
import styles from "./ContactApp.module.css";

const ContactApp = () => {
  const {
    state,
    addContact,
    updateContact,
    deleteContact,
    deleteMultipleContacts,
  } = useContacts();
  const { contacts } = state;

  const [searchTerm, setSearchTerm] = useState("");
  const [isSelectMode, setIsSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [modalType, setModalType] = useState(null);
  const [currentContact, setCurrentContact] = useState({
    name: "",
    email: "",
    job: "",
    phone: "",
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    let tempErrors = {};
    if (!currentContact.name) tempErrors.name = "نام الزامی است";
    if (!currentContact.email.includes("@"))
      tempErrors.email = "ایمیل نامعتبر است";
    if (currentContact.phone.length < 11)
      tempErrors.phone = "شماره تماس باید ۱۱ رقم باشد";
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    if (modalType === "add") {
      await addContact({ ...currentContact, id: Date.now().toString() });
    } else if (modalType === "edit") {
      await updateContact(currentContact);
    }
    setModalType("success");
  };

  const deleteProcess = async () => {
    if (modalType === "confirmDelete") {
      await deleteContact(currentContact.id);
    } else if (modalType === "allDelete") {
      await deleteMultipleContacts(selectedIds);
      setSelectedIds([]);
      setIsSelectMode(false);
    }
    setModalType("success");
  };

  const filteredContacts = contacts.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.email.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <button
          className={styles.iconBtn}
          onClick={() => {
            setModalType("add");
            setCurrentContact({ name: "", email: "", job: "", phone: "" });
            setErrors({});
          }}
          title="افزودن"
        >
          {" "}
          +{" "}
        </button>
        <button
          className={styles.iconBtn}
          onClick={() => {
            setIsSelectMode(!isSelectMode);
            setSelectedIds([]);
          }}
          title="انتخاب گروهی"
        >
          {" "}
          ✓{" "}
        </button>
        <input
          className={styles.searchBar}
          placeholder="جستجوی نام یا ایمیل..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {isSelectMode && selectedIds.length > 0 && (
        <button
          className={`${styles.btn} ${styles.btnAllDelete}`}
          onClick={() => setModalType("allDelete")}
        >
          حذف نهایی {selectedIds.length} مخاطب انتخاب شده
        </button>
      )}

      <div className={styles.tableWrapper}>
        <table className={styles.contactTable}>
          <thead>
            <tr>
              <th style={{ width: "100px" }}>وضعیت</th>
              <th>نام و نام خانوادگی</th>
              <th>ایمیل</th>
              {!isSelectMode && <th>عملیات</th>}
            </tr>
          </thead>
          <tbody>
            {filteredContacts.map((contact) => (
              <tr key={contact.id} className={styles.row}>
                <td className={styles.cell}>
                  {isSelectMode ? (
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(contact.id)}
                      onChange={(e) => {
                        if (e.target.checked)
                          setSelectedIds([...selectedIds, contact.id]);
                        else
                          setSelectedIds(
                            selectedIds.filter((id) => id !== contact.id),
                          );
                      }}
                    />
                  ) : (
                    "•••"
                  )}
                </td>
                <td className={styles.cell}>
                  <strong>{contact.name}</strong>
                </td>
                <td className={styles.cell}>{contact.email}</td>
                {!isSelectMode && (
                  <td className={styles.cell}>
                    <button
                      className={`${styles.btn} ${styles.btnEdit}`}
                      onClick={() => {
                        setCurrentContact(contact);
                        setModalType("edit");
                        setErrors({});
                      }}
                    >
                      {" "}
                      ویرایش{" "}
                    </button>
                    <button
                      className={`${styles.btn} ${styles.btnDelete}`}
                      onClick={() => {
                        setCurrentContact(contact);
                        setModalType("confirmDelete");
                      }}
                    >
                      {" "}
                      حذف{" "}
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalType && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            {(modalType === "add" || modalType === "edit") && (
              <>
                <h3>
                  {modalType === "add" ? "✨ مخاطب جدید" : "📝 ویرایش مخاطب"}
                </h3>
                <input
                  className={styles.formInput}
                  placeholder="نام"
                  value={currentContact.name}
                  onChange={(e) =>
                    setCurrentContact({
                      ...currentContact,
                      name: e.target.value,
                    })
                  }
                />
                {errors.name && (
                  <span className={styles.errorText}>{errors.name}</span>
                )}
                <input
                  className={styles.formInput}
                  placeholder="ایمیل"
                  value={currentContact.email}
                  onChange={(e) =>
                    setCurrentContact({
                      ...currentContact,
                      email: e.target.value,
                    })
                  }
                />
                {errors.email && (
                  <span className={styles.errorText}>{errors.email}</span>
                )}
                <input
                  className={styles.formInput}
                  placeholder="شغل"
                  value={currentContact.job}
                  onChange={(e) =>
                    setCurrentContact({
                      ...currentContact,
                      job: e.target.value,
                    })
                  }
                />
                <input
                  className={styles.formInput}
                  placeholder="تلفن"
                  value={currentContact.phone}
                  onChange={(e) =>
                    setCurrentContact({
                      ...currentContact,
                      phone: e.target.value,
                    })
                  }
                />
                {errors.phone && (
                  <span className={styles.errorText}>{errors.phone}</span>
                )}
                <button
                  className={`${styles.btn} ${styles.btnPrimary}`}
                  onClick={handleSave}
                >
                  تایید
                </button>
                <button
                  className={styles.btn}
                  style={{ width: "100%", marginTop: "5px" }}
                  onClick={() => setModalType(null)}
                >
                  انصراف
                </button>
              </>
            )}

            {(modalType === "confirmDelete" || modalType === "allDelete") && (
              <div style={{ textAlign: "center" }}>
                <h3 style={{ color: "#fa5252" }}>⚠️ تایید حذف</h3>
                <p style={{ marginBottom: 15 }}>آیا از حذف مطمئن هستید؟</p>
                <button
                  className={`${styles.btn} ${styles.btnAllDelete}`}
                  onClick={deleteProcess}
                >
                  بله، حذف کن
                </button>
                <button
                  className={styles.btn}
                  style={{ width: "100%" }}
                  onClick={() => setModalType(null)}
                >
                  انصراف
                </button>
              </div>
            )}

            {modalType === "success" && (
              <div style={{ textAlign: "center" }}>
                <h3 style={{ color: "#40c057" }}>✅ موفق</h3>
                <p>عملیات با موفقیت انجام شد.</p>
                <button
                  className={`${styles.btn} ${styles.btnPrimary}`}
                  onClick={() => setModalType(null)}
                >
                  بستن
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ContactApp;
