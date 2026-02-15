import { Contact } from "../db/models.js";

async function listContacts() {
  try {
    const contacts = await Contact.findAll();
    return contacts;
  } catch (error) {
    console.error("Error reading contacts:", error.message);
    return [];
  }
}

async function getContactById(contactId) {
  try {
    const contact = await Contact.findByPk(contactId);
    return contact || null;
  } catch (error) {
    console.error("Error getting contact by ID:", error.message);
    return null;
  }
}

async function removeContact(contactId) {
  try {
    const contact = await Contact.findByPk(contactId);
    
    if (!contact) {
      return null;
    }
    
    await contact.destroy();
    return contact;
  } catch (error) {
    console.error("Error removing contact:", error.message);
    return null;
  }
}

async function addContact(name, email, phone) {
  try {
    const newContact = await Contact.create({
      name,
      email,
      phone,
    });
    
    return newContact;
  } catch (error) {
    console.error("Error adding contact:", error.message);
    return null;
  }
}

async function updateContact(contactId, data) {
  try {
    const contact = await Contact.findByPk(contactId);
    
    if (!contact) {
      return null;
    }
    
    // Update only the fields that are provided
    await contact.update(data);
    return contact;
  } catch (error) {
    console.error("Error updating contact:", error.message);
    return null;
  }
}

async function updateStatusContact(contactId, body) {
  try {
    const contact = await Contact.findByPk(contactId);
    
    if (!contact) {
      return null;
    }
    
    // Update only the favorite field
    if (body.favorite !== undefined) {
      await contact.update({ favorite: body.favorite });
    }
    
    return contact;
  } catch (error) {
    console.error("Error updating contact status:", error.message);
    return null;
  }
}

export default {
  listContacts,
  getContactById,
  removeContact,
  addContact,
  updateContact,
  updateStatusContact,
};
