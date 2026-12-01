const multer = require('multer');
const AWS = require('aws-sdk');
const crypto = require('crypto');
const path = require('path');
require("dotenv").config();

// Configure multer to use memory storage
const upload = multer({
    storage: multer.memoryStorage(),
});




// Configure AWS S3
const s3 = new AWS.S3({
    accessKeyId: process.env.S3_ID_KEY, // Your S3 Access Key
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY, // Your S3 Secret Key
    region: process.env.S3_REGION || 'ap-south-1', // Your S3 bucket region
    logger : console
});

// Function to upload image to S3
const uploadImageToS3 = (file) => {
    console.log("filee", file)
    return new Promise((resolve, reject) => {
        const fileName = crypto.randomBytes(16).toString('hex') + '-' + file.originalname;
        const params = {
            Bucket: process.env.S3_BUCKET_NAME, // Your S3 bucket name
            Key: fileName, // Unique file name
            Body: file.buffer, // File buffer
            ContentType: file.mimetype, // File MIME type
            ACL: 'public-read', // Make the file publicly accessible
        };

        s3.upload(params, (err, data) => {
            if (err) {
                return reject(err);
            }
            resolve(data.Location); // S3 URL of the uploaded file
        });
    });
};

// On Vercel, use Vercel Blob storage when it is connected to the project
// (BLOB_READ_WRITE_TOKEN is set automatically); otherwise fall back to S3.
const uploadImage = async (file) => {
    if (process.env.BLOB_READ_WRITE_TOKEN) {
        const { put } = require('@vercel/blob');
        const blob = await put(file.originalname, file.buffer, {
            access: 'public',
            contentType: file.mimetype,
            addRandomSuffix: true,
        });
        return blob.url;
    }
    return uploadImageToS3(file);
};

module.exports = { upload, uploadImageToS3: uploadImage };
