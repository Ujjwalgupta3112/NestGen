import cloudinary from "./cloudinary";
import streamifier from "streamifier";

export const uploadToCloudinary = (buffer, folder = "general") => {
    return new Promise((resolve, reject) => {
        const Stream = cloudinary.uploader.upload_stream(
            {folder },
            (error, result) => {
                if (result) resolve(result);
                else reject(error);
            }
        );
        streamifier.createReadStream(buffer).pipe(Stream);
    });
};