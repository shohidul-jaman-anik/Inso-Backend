const Contact = require("./contact.model");

module.exports.addContactServices = async data => {

  const result = await Contact.create(data);
  return result;
};

module.exports.getContactServices = async () => {
  
  const result = await Contact.find({}).populate({
    path: 'userId',
    select: 'email profile', 
  })

  return result;
};

module.exports.getContactByIdServices = async (id) => {
  const result = await Contact.findOne({ _id: id });

  return result;
};

module.exports.deleteContactServices = async (id) => {
  const result = await Contact.deleteOne({ _id: id }).populate({
    path: 'userId',
    select: 'email profile', 
  });
  return result;
};
