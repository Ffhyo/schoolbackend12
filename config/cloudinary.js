import {v2 as cloudinary} from 'cloudinary';
import {CloudinaryStorage} from 'multer-storage-cloudinary';
 
 

cloudinary.config();
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'hero_images',
    allowed_formats: ['jpg', 'jpeg', 'png', 'gif'],
    transformation: [{ width: 1920, height: 1080, crop: 'limit' }]
  }
});
export {cloudinary, storage};
