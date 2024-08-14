const express = require("express")
const messageRoute = require("./message.controller")
const imgUploader = require("../../middlewares/uploder/uploder")
const router = express.Router()


router.route('/').post(messageRoute.addMessage)
router.route('/:chatId').get(messageRoute.getMessages)
router.route('/:id').delete(messageRoute.deleteMessage)
router.route('/:id').put(messageRoute.EditMessage)


const uploader = imgUploader({
    folder: "Rental-Home/Messages",
    acl: "public-read",
    supportedExtensions: /png|jpeg|jpg|svg/,
    maxFileSize: 1000000,
});

router.post('/file-upload', uploader.array("images", 5), messageRoute.fileUpload);

module.exports = router;