import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function Contacts() {
  const [contacts, setContacts] = useState([]);

  const [form, setForm] = useState({
    name: '',
    company: '',
    role: '',
    email: '',
    notes: '',
  });

  const fetchContacts = async () => {
    try {
      const res = await axios.get('http://localhost:3080/api/contacts');
      setContacts(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  const createContact = async () => {
    try {
      await axios.post('http://localhost:3080/api/contacts', {
        ...form,
        attributes: {
          Industry: 'AI Infrastructure',
          Location: 'San Francisco',
        },
      });

      setForm({
        name: '',
        company: '',
        role: '',
        email: '',
        notes: '',
      });

      fetchContacts();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h1>Contacts Workspace</h1>

      <div
        style={{
          border: '1px solid #ccc',
          padding: '20px',
          marginBottom: '20px',
        }}
      >
        <h2>Create Contact</h2>

        <input
          placeholder="Name"
          value={form.name}
          onChange={(e) =>
            setForm({ ...form, name: e.target.value })
          }
        />

        <br />
        <br />

        <input
          placeholder="Company"
          value={form.company}
          onChange={(e) =>
            setForm({ ...form, company: e.target.value })
          }
        />

        <br />
        <br />

        <input
          placeholder="Role"
          value={form.role}
          onChange={(e) =>
            setForm({ ...form, role: e.target.value })
          }
        />

        <br />
        <br />

        <input
          placeholder="Email"
          value={form.email}
          onChange={(e) =>
            setForm({ ...form, email: e.target.value })
          }
        />

        <br />
        <br />

        <textarea
          placeholder="Notes"
          value={form.notes}
          onChange={(e) =>
            setForm({ ...form, notes: e.target.value })
          }
        />

        <br />
        <br />

        <button onClick={createContact}>
          Add Contact
        </button>
      </div>

      <div>
        <h2>All Contacts</h2>

        {contacts.map((contact) => (
          <div
            key={contact._id}
            style={{
              border: '1px solid gray',
              padding: '15px',
              marginBottom: '10px',
            }}
          >
            <h3>{contact.name}</h3>

            <p>
              <strong>Company:</strong> {contact.company}
            </p>

            <p>
              <strong>Role:</strong> {contact.role}
            </p>

            <p>
              <strong>Email:</strong> {contact.email}
            </p>

            <p>
              <strong>Notes:</strong> {contact.notes}
            </p>

            <h4>Attributes</h4>

            {contact.attributes &&
              Object.entries(contact.attributes).map(
                ([key, value]) => (
                  <p key={key}>
                    <strong>{key}:</strong> {value}
                  </p>
                )
              )}
          </div>
        ))}
      </div>
    </div>
  );
}