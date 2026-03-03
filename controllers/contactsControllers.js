import contactsService from "../services/contactsServices.js";
import HttpError from "../helpers/HttpError.js";
import { createContactSchema, updateContactSchema, updateStatusContactSchema } from "../schemas/contactsSchemas.js";

export const getAllContacts = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { favorite, page = 1, limit = 20 } = req.query;
    const contacts = await contactsService.listContacts(userId, favorite, page, limit);
    res.status(200).json(contacts);
  } catch (error) {
    next(error);
  }
};

export const getOneContact = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const contact = await contactsService.getContactById(id, userId);
    
    if (!contact) {
      throw HttpError(404, "Not found");
    }
    
    res.status(200).json(contact);
  } catch (error) {
    next(error);
  }
};

export const deleteContact = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const contact = await contactsService.removeContact(id, userId);
    
    if (!contact) {
      throw HttpError(404, "Not found");
    }
    
    res.status(200).json(contact);
  } catch (error) {
    next(error);
  }
};

export const createContact = async (req, res, next) => {
  try {
    const { error } = createContactSchema.validate(req.body);
    
    if (error) {
      throw HttpError(400, error.message);
    }
    
    const { name, email, phone, favorite } = req.body;
    const userId = req.user.id;
    const newContact = await contactsService.addContact(name, email, phone, userId, favorite);
    
    res.status(201).json(newContact);
  } catch (error) {
    next(error);
  }
};

export const updateContact = async (req, res, next) => {
  try {
    // Check if body has at least one field
    if (Object.keys(req.body).length === 0) {
      throw HttpError(400, "Body must have at least one field");
    }
    
    const { error } = updateContactSchema.validate(req.body);
    
    if (error) {
      throw HttpError(400, error.message);
    }
    
    const { id } = req.params;
    const userId = req.user.id;
    const updatedContact = await contactsService.updateContact(id, req.body, userId);
    
    if (!updatedContact) {
      throw HttpError(404, "Not found");
    }
    
    res.status(200).json(updatedContact);
  } catch (error) {
    next(error);
  }
};

export const updateStatusContact = async (req, res, next) => {
  try {
    const { error } = updateStatusContactSchema.validate(req.body);
    
    if (error) {
      throw HttpError(400, error.message);
    }
    
    const { contactId } = req.params;
    const userId = req.user.id;
    const updatedContact = await contactsService.updateStatusContact(contactId, req.body, userId);
    
    if (!updatedContact) {
      throw HttpError(404, "Not found");
    }
    
    res.status(200).json(updatedContact);
  } catch (error) {
    next(error);
  }
};

