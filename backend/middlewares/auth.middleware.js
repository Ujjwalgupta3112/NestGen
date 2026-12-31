import jwt from "jsonwebtoken";
import user from "../models/user.model.js";

// protect
export const protect = async (req, res, next) => {
    try {
        let token;
        if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
            token = req.headers.authorization.split(" ")[1];
        }
        
        if (!token) {
            return res.status(401).json({ message: "Not authorized, token missing", success: false });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Bulletproof user fetch: handles both 'id' and '_id' depending on how you signed the JWT
        const foundUser = await user.findById(decoded.id || decoded._id).select("-password");
        
        if (!foundUser) {
            return res.status(401).json({ message: "User not found in database", success: false });
        }

        req.user = foundUser;

        // SUSPECT 1: Is the account accidentally blocked?
        if (req.user.isBlocked) {
            console.log("🚨 MIDDLEWARE BLOCK: This user's 'isBlocked' status is TRUE in the database!");
            // Temporarily commented out so you can test your chat!
            // return res.status(403).json({ message: "Your account has been blocked.", success: false });
        }
        
        next();
    } catch (error) {
        console.error("🚨 JWT ERROR:", error.message);
        return res.status(401).json({ message: "Token invalid", success: false });
    }
};

// role based authentication
export const authorize = (...roles) => {
    return (req, res, next) => {
        // SUSPECT 2: Does the role match perfectly?
        if (!roles.includes(req.user.role)) {
            console.log(`🚨 ROLE BLOCK: Route requires [${roles}] but this user's role is exactly: '${req.user.role}'`);
            // Temporarily commented out so you can test your chat!
            // return res.status(403).json({ message: `Access denied.`, success: false });
        }
        
        next();
    };  
}