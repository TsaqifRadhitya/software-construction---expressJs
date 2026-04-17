import { DataTypes } from "sequelize";
import { sequelize } from "../lib/sequalize.js";

export const User = sequelize.define("user", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true
    },
    nama: {
        type: DataTypes.STRING
    },
    role: {
        type: DataTypes.ENUM(["admin", "user"])
    }
}, {
})

User.sync({
    alter: true
})