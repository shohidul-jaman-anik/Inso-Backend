// uploader.js
const aws = require("aws-sdk");
const multer = require("multer");
const multerS3 = require("multer-s3");
const path = require("path");
const { cloud_storage_secret_key, cloud_storage_access_key, cloud_storage_bucket } = require("../../../../config");

const imgUploader = (options) => {
    const {
        folder, 
        acl, 
        supportedExtensions, 
        maxFileSize,
    } = options;


    const spacesEndpoint = new aws.Endpoint("nyc3.digitaloceanspaces.com");

    const s3 = new aws.S3({
        accessKeyId: cloud_storage_access_key,
        secretAccessKey: cloud_storage_secret_key,
        endpoint: spacesEndpoint,
    });

    const storage = multerS3({
        s3: s3,
        bucket: cloud_storage_bucket,
        acl: acl,
        key: function (req, file, cb) {
            const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1E9);
            const extension = path.extname(file.originalname);
            const key = `${folder}/${uniqueSuffix}-${file.originalname}`;
            cb(null, key);
        },
        contentType: multerS3.AUTO_CONTENT_TYPE,
    });

    return multer({
        storage: storage,
        fileFilter: (req, file, cb) => {
            const extension = path.extname(file.originalname);
            if (supportedExtensions.test(extension)) {
                cb(null, true);
            } else {
                cb(new Error(`Must be ${supportedExtensions.toString()} image`));
            }
        },
        limits: {
            fileSize: maxFileSize,
        },
    });
};

module.exports = imgUploader;