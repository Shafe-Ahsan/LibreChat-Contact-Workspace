const Contact = require("../../models/Contact");

async function searchContacts(query) {
  if (!query) {
    return [];
  }

  const contacts = await Contact.find({
    $or: [
      {
        name: {
          $regex: query,
          $options: "i",
        },
      },
      {
        company: {
          $regex: query,
          $options: "i",
        },
      },
      {
        role: {
          $regex: query,
          $options: "i",
        },
      },
      {
        email: {
          $regex: query,
          $options: "i",
        },
      },
      {
        notes: {
          $regex: query,
          $options: "i",
        },
      },
    ],
  }).limit(10);

  return contacts;
}

module.exports = searchContacts;