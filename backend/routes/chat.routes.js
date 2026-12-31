import express from "express";
import Chat from "../models/chat.model.js";
import { protect } from "../middlewares/auth.middleware.js";

const chatRouter = express.Router();

chatRouter.use(protect); // Apply authentication middleware to all chat routes

// to create or get a chat
chatRouter.post("/start", async (req, res) => {
  try {
    const { propertyId, sellerId, buyerId: providedBuyerId } = req.body;
    let buyerId, finalSellerId;

    if (req.user.role === "seller") {
      buyerId = providedBuyerId;
      finalSellerId = req.user._id;
    } else {
      buyerId = req.user._id;
      finalSellerId = sellerId;
    }

    if (!buyerId || !finalSellerId) {
      return res.status(400).json({
        message: "Missing buyer or seller ID",
      });
    }

    // check for an existing chat between this buyer and seller
    let chat = await Chat.findOne({
      buyer: buyerId,
      seller: finalSellerId,
    });

    if (!chat) {
      chat = await Chat.create({
        property: propertyId,
        buyer: buyerId,
        seller: finalSellerId,
        messages: [],
      });
    }

    // Populate users before returning
    chat = await Chat.findById(chat._id)
      .populate("buyer", "name email profilePic")
      .populate("seller", "name email profilePic")
      .populate("property", "title price images");

    res.json(chat);
  } catch (err) {
    res.status(500).json({
      message: "Error creating or getting chat",
      error: err.message,
    });
  }
});

// to send message
chatRouter.post("/send", async (req, res) => {
  try {
    const { chatId, text, image } = req.body;
    const userId = req.user._id.toString();

    const chat = await Chat.findById(chatId);
    if (!chat) {
      return res.status(404).json({ message: "Chat not found" });
    }

    // Bulletproof extraction: safely gets the ID whether Mongoose populated the object or not
    const chatBuyerId = chat.buyer?._id ? chat.buyer._id.toString() : chat.buyer?.toString();
    const chatSellerId = chat.seller?._id ? chat.seller._id.toString() : chat.seller?.toString();

    // ensure sender is part of the chat
    if (chatBuyerId !== userId && chatSellerId !== userId) {
      return res.status(403).json({ message: "Not authorized to send message in this chat" });
    }

    const newMessage = {
      sender: userId,
      text,
      image,
      createdAt: new Date(), // FIXED: Typo corrected here!
    };

    chat.messages.push(newMessage);
    await chat.save();

    const savedMessage = chat.messages[chat.messages.length - 1];

    res.json({ chat, newMessage: savedMessage });
  } catch (err) {
    res.status(500).json({ message: "Error sending message", error: err.message });
  }
});

// to get chats for a user
chatRouter.get("/user", async (req, res) => {
  try {
    const userId = req.user._id;

    const chats = await Chat.find({
      $or: [{ buyer: userId }, { seller: userId }],
    })
      .populate("buyer", "name email profilePic")
      .populate("seller", "name email profilePic")
      .populate("property", "title price images")
      .sort({ updatedAt: -1 });

    res.json(chats);
  } catch (err) {
    res.status(500).json({ message: "Error fetching chats", error: err.message });
  }
});

// to get messages for a chat
chatRouter.get("/:chatId", async (req, res) => {
  try {
    const chat = await Chat.findById(req.params.chatId).populate(
      "messages.sender",
      "name email profilePic"
    );

    if (!chat) {
      return res.status(404).json({ message: "Chat not found" });
    }

    const userId = req.user._id.toString();
    const chatBuyerId = chat.buyer?._id ? chat.buyer._id.toString() : chat.buyer?.toString();
    const chatSellerId = chat.seller?._id ? chat.seller._id.toString() : chat.seller?.toString();

    // ensure user is part of the chat
    if (chatBuyerId !== userId && chatSellerId !== userId) {
      return res.status(403).json({ message: "You are not authorized" });
    }

    res.json(chat);
  } catch (err) {
    res.status(500).json({ message: "Error fetching chat messages", error: err.message });
  }
});

// to delete a chat
chatRouter.delete("/:chatId", async (req, res) => {
  try {
    const userId = req.user._id.toString();

    const chat = await Chat.findById(req.params.chatId);
    if (!chat) {
      return res.status(404).json({ message: "Chat not found" });
    }

    const chatBuyerId = chat.buyer?._id ? chat.buyer._id.toString() : chat.buyer?.toString();
    const chatSellerId = chat.seller?._id ? chat.seller._id.toString() : chat.seller?.toString();

    // ensure user is part of the chat
    if (chatBuyerId !== userId && chatSellerId !== userId) {
      return res.status(403).json({ message: "Not authorized" });
    }

    await Chat.findByIdAndDelete(req.params.chatId); // FIXED: Must use uppercase Chat model!
    res.json({ message: "Chat deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting chat", error: err.message });
  }
});

// to delete a message
chatRouter.delete("/:chatId/message/:messageId", async (req, res) => {
  try {
    const userId = req.user._id.toString();

    const chat = await Chat.findById(req.params.chatId);
    if (!chat) {
      return res.status(404).json({ message: "Chat not found" });
    }

    const message = chat.messages.id(req.params.messageId);
    if (!message) {
      return res.status(404).json({ message: "Message not found" });
    }

    const messageSenderId = message.sender?._id ? message.sender._id.toString() : message.sender?.toString();

    // ensure user is the sender of the message
    if (messageSenderId !== userId) {
      return res.status(403).json({ message: "Not authorized to delete this message" });
    }

    chat.messages.pull(req.params.messageId);
    await chat.save();

    res.json({ message: "Message deleted successfully", chat });
  } catch (err) {
    res.status(500).json({ message: "Error deleting message", error: err.message });
  }
});

export default chatRouter;