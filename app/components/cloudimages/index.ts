import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";

cloudinary.config({
  cloud_name: process.env.CloudName,
  api_key: process.env.APIkey,
  api_secret: process.env.APISecret,
});

//  Strictly for Images
export const imageStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "WorkoutApp/Images",
    resource_type: "image",
    allowed_formats: ["jpeg", "png", "jpg"],
    transformation: [{ width: 500, height: 500, crop: "limit" }],
  } as any,
});

//  Strictly for  Videos
export const videoStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "WorkoutApp/Videos",
    resource_type: "video",
    allowed_formats: ["mp4", "mov"],
  } as any,
});

export { cloudinary };
