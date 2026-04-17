import jwt from "jsonwebtoken"
import { configDotenv } from "dotenv"
import { response } from "../utils/response.js"
import { users } from "../repository/user-repository.js"
configDotenv({
    path: ".env"
})

export const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization
    const secret = process.env.SECRET;
    if (authHeader === undefined) {
        res.status(401).json(response(undefined, undefined, "Unauthenticated", 401))
    }
    const token = authHeader.split(" ")[1]
    try {
        const decoded = jwt.verify(token, secret)
        const user = users.find((u) => u.id === decoded.id)
        req.user = user
    } catch (e) {
        return res.status(401).json(response(undefined, undefined, "Unauthenticated", 401))
    }
    next()
}
