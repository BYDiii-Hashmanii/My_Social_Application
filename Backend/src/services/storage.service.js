const config = require("../../config/config");

const ImageKit = require("imagekit");

const imagekit = new ImageKit({ 
    privateKey: config.IMAGEKIT_PRIVATE_KEY,
    publicKey: config.IMAGEKIT_PUBLIC_KEY,
    urlEndpoint: config.IMAGEKIT_URL_ENDPOINT
});


async function uploadFile(buffer){

console.log("Buffer received for upload:", buffer);

const result = await imagekit.upload({
    file: buffer,
    fileName: "uploaded_image.jpg",
})
return result;

}

module.exports = uploadFile;