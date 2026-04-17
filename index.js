import express, { json, Router } from "express";

let users = [{
    id: 1,
    nama: "hikam"
}]

const app = express()
app.use(json())

app.get("/", (req, res) => {
    return res.status(500).json({
        status: 500,
        message: "Internal Server Error"
    })
})

const userRouter = Router()

userRouter.get("/", (_, res) => {
    return res.json({
        status: 200,
        message: "Ok",
        data: users
    })
})

userRouter.get("/:id", (req, res) => {
    const { id } = req.params
    try {
        const user = users.find((u) => u.id === parseInt(id))
        if (user === undefined) {
            return res.status(404).json({
                status: 404,
                message: "Not Found"
            })
        }
        return res.json({
            status: 200,
            message: "Ok",
            data: user
        })
    } catch {
        return res.status(404).json({
            status: 404,
            message: "Not Found"
        })
    }
})

userRouter.post("/create", (req, res) => {
    const { nama } = req.body
    if (nama === undefined) {
        return res.status(400).json({
            status: 400,
            message: "Validation Exception",
            error: {
                name: "name is required"
            }
        })
    }

    const newData = {
        id: users[users.length - 1].id + 1,
        nama: nama
    }
    users.push(newData)
    return res.status(201).json({
        status: 201,
        message: "Created",
        data: newData
    })
})

userRouter.put("/:id/update", (req, res) => {
    const { id } = req.params
    try {
        const user = users.find((u) => u.id === parseInt(id))
        if (user === undefined) {
            return res.status(404).json({
                status: 404,
                message: "Not Found"
            })
        }

        const { nama } = req.body
        if (nama === undefined) {
            return res.status(400).json({
                status: 400,
                message: "Validation Exception",
                error: {
                    name: "name is required"
                }
            })
        }
        users = users.map((u) => u.id === parseInt(id) ? ({ ...u, nama }) : u)
        return res.json({
            status: 200,
            message: "Ok",
            data: { ...user, nama }
        })
    } catch {
        return res.status(404).json({
            status: 404,
            message: "Not Found"
        })
    }
})

userRouter.delete("/:id/delete", (req, res) => {
    const { id } = req.params

    try {
        const user = users.find((u) => u.id === parseInt(id))
        if (user === undefined) {
            return res.status(404).json({
                status: 404,
                message: "Not Found"
            })
        }
        users = users.filter((u) => u.id != parseInt(id))
        return res.status(200).json({
            status: 200,
            message: "No Content",
        })
    } catch {
        return res.status(404).json({
            status: 404,
            message: "Not Found"
        })
    }
})

app.use("/users", userRouter)

app.listen(3000, () => {
    console.log("Listen On Port 3000")
})