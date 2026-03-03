import { Contact } from "../db/models.js";

async function listContacts(userId, favorite = null, page = 1, limit = 20) {
  try {
    const offset = (page - 1) * limit;
    const where = { owner: userId };
    
    if (favorite !== null) {
      where.favorite = favorite === 'true' || favorite === true;
    }
    
    const contacts = await Contact.findAll({
      where,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']],
    });
    return contacts;
  } catch (error) {
    console.error("Error reading contacts:", error.message);
    return [];
  }
}

async function getContactById(contactId, userId) {
  try {
    const contact = await Contact.findByPk(contactId);
    
    if (!contact || contact.owner !== userId) {
      return null;
    }
    
    return contact;
  } catch (error) {
    console.error("Error getting contact by ID:", error.message);
    return null;
  }
}

async function removeContact(contactId, userId) {
  try {
    const contact = await Contact.findByPk(contactId);
    
    if (!contact || contact.owner !== userId) {
      return null;
    }
    
    await contact.destroy();
    return contact;
  } catch (error) {
    console.error("Error removing contact:", error.message);
    return null;
  }
}

async function addContact(name, email, phone, userId, favorite = false) {
  try {
    const newContact = await Contact.create({
      name,
      email,
      phone,
      favorite,
      owner: userId,
    });
    
    return newContact;
  } catch (error) {
    console.error("Error adding contact:", error.message);
    return null;
  }
}

async function updateContact(contactId, data, userId) {
  try {
    const contact = await Contact.findByPk(contactId);
    
    if (!contact || contact.owner !== userId) {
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

async function updateStatusContact(contactId, body, userId) {
  try {
    const contact = await Contact.findByPk(contactId);
    
    if (!contact || contact.owner !== userId) {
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
