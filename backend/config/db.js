import mongoose from "mongoose";

export const connectDB = async () => {
    await mongoose.connect(`mongodb+srv://ujjwalgupta1268_db_user:iObyQExZyE5LPoeA@cluster0.syd82ft.mongodb.net/NestGen`).then(() => {
        console.log("MongoDB connected successfully");
    })
}

