// MIDDLEWARE, AUTH JWT, ORM (PRISMA)

import express, { json, Router } from "express";
import jwt from "jsonwebtoken"
import { response } from "./src/utils/response.js";
import { authMiddleware } from "./src/middleware/auth-midleware.js";
import { configDotenv } from "dotenv";
import { users } from "./src/repository/user-repository.js"
import { roleMiddleware } from "./src/middleware/role-middleware.js";
import { checkConnection } from "./src/lib/sequalize.js";
import { User } from "./src/repository/user-sequalize-repository.js";
configDotenv({
    path: ".env"
})

const app = express()
app.use(json());

app.post("/login", (req, res) => {
    if (req.body === {} || req.body === undefined) {
        return res.status(400).json(response(undefined, {
            name: "required"
        }, "Validation Exception"))
    }
    const { nama } = req.body
    if (!nama) res.status(400).json(response(undefined, {
        name: "required"
    }, "Validation Exception"))
    const user = users.find((u) => u.nama === nama)
    if (!user) res.status(400).json({ error: "nama not found" })
    const secret = process.env.SECRET;
    const token = jwt.sign({ id: user.id }, secret, { expiresIn: '1h' })
    res.json(response({
        token: token
    }))
})

app.get("/", (req, res) => {
    return res.json(response())
})

app.get("/me", authMiddleware, (req, res) => {
    const user = req.user
    return res.status(200).json(response(user))
})

const userRouter = Router()

userRouter.get("/", authMiddleware, async (req, res) => {
    const usersSequalize = await User.findAll()
    return res.json(response(usersSequalize))
})

userRouter.get("/:id", authMiddleware, (req, res) => {
    const { id } = req.params
    try {
        const user = users.find((u) => u.id === parseInt(id))
        if (user === undefined) {
            return res.status(404).json(response(undefined, undefined, "Not Found", 404))
        }
        return res.json(response(user))
    } catch {
        return res.status(404).json(response(undefined, undefined, "Not Found", 404))
    }
})

userRouter.post("/create", authMiddleware, roleMiddleware("admin"), (req, res) => {
    const { nama } = req.body
    if (nama === undefined) {
        return res.status(400).json(response(undefined, {
            name: "name is required"
        }, "Validation Exception", 400))
    }

    const newData = {
        id: users[users.length - 1].id + 1,
        nama: nama
    }
    users.push(newData)
    return res.status(201).json(response(newData, undefined, "Created", 201))
})

userRouter.put("/:id/update", authMiddleware, roleMiddleware("admin"), (req, res) => {
    const { id } = req.params
    try {
        const user = users.find((u) => u.id === parseInt(id))
        if (user === undefined) {
            return res.status(404).json(response(undefined, undefined, "Not Found", 404))
        }

        const { nama } = req.body
        if (nama === undefined) {
            return res.status(400).json(response(undefined, {
                name: "name is required"
            }, "Validation Exception", 400))
        }
        users = users.map((u) => u.id === parseInt(id) ? ({ ...u, nama }) : u)
        return res.json(response({ ...user, nama }))
    } catch {
        return res.status(404).json(response(undefined, undefined, "Not Found", 404))
    }
})

userRouter.delete("/:id/delete", authMiddleware, roleMiddleware("admin"), (req, res) => {
    const { id } = req.params

    try {
        const user = users.find((u) => u.id === parseInt(id))
        if (user === undefined) {
            return res.status(404).json(response(undefined, undefined, "Not Found", 404))
        }
        users = users.filter((u) => u.id != parseInt(id))
        return res.status(200).json(response(undefined, undefined, "No Content", 204))
    } catch {
        return res.status(404).json(response(undefined, undefined, "Not Found", 404))
    }
})

app.use("/users", userRouter)

app.listen(3000, async () => {
    await checkConnection()
    console.log("Listen On Port 3000")
})