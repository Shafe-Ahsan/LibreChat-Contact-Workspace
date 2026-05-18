const Contact = require("~/models/Contact");

async function buildContactContext(userQuery) {
  try {
    const query = userQuery.toLowerCase();

    const contacts = await Contact.find({
      $or: [
        { name: { $regex: query, $options: "i" } },
        { company: { $regex: query, $options: "i" } },
        { role: { $regex: query, $options: "i" } },
        { notes: { $regex: query, $options: "i" } },
      ],
    }).limit(20);

    if (!contacts.length) {
      return "";
    }

    return contacts
      .map((c) => {
        return `
Name: ${c.name}
Company: ${c.company}
Role: ${c.role}
Email: ${c.email}
Notes: ${c.notes}
Attributes: ${JSON.stringify(c.attributes)}
`;
      })
      .join("\n-----------------\n");
  } catch (err) {
    console.error("Contact context error:", err);
    return "";
  }
}

module.exports = buildContactContext;